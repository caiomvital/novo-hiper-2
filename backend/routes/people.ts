import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { getDb } from '../db';
import { PERSON_LIMITS, PERSON_ROLES, PersonInput, maskCpf, maskPhone } from '../../src/shared/people';

export const peopleRouter = Router();

const SELECT = 'SELECT id, name, cpf, phone, address, role, notes, created_at AS createdAt FROM people';

/** Valida e normaliza o corpo; devolve a mensagem de erro quando inválido. */
function parsePerson(body: any): PersonInput | string {
  const text: Record<string, string> = {};
  for (const field of ['name', 'cpf', 'phone', 'address', 'role', 'notes']) {
    const value = body?.[field] ?? '';
    if (typeof value !== 'string') return 'Os campos do cadastro devem ser textos.';
    text[field] = value.trim();
  }
  if (!text.name) return 'Nome é obrigatório.';
  for (const [field, max] of Object.entries(PERSON_LIMITS)) {
    if (text[field].length > max) return 'Texto longo demais em um dos campos.';
  }
  if (!(PERSON_ROLES as readonly string[]).includes(text.role)) return 'Escolha uma função da lista.';
  const cpf = maskCpf(text.cpf);
  if (text.cpf && cpf.length !== 14) return 'O CPF precisa ter 11 números.';
  const phone = maskPhone(text.phone);
  const phoneDigits = text.phone.replace(/\D/g, '').length;
  if (text.phone && (phoneDigits < 10 || phoneDigits > 11)) return 'O telefone precisa ter DDD e número.';
  return { name: text.name, cpf, phone, address: text.address, role: text.role as PersonInput['role'], notes: text.notes };
}

const fail = (res: Response, error: unknown) => {
  console.error('Erro no cadastro de pessoas:', error);
  res.status(500).json({ error: 'Não foi possível acessar o cadastro.' });
};

peopleRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    res.json(await db.all(`${SELECT} ORDER BY name COLLATE NOCASE, created_at`));
  } catch (error) { fail(res, error); }
});

async function insertPerson(person: PersonInput): Promise<string> {
  const db = await getDb();
  const id = `person_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const now = Date.now();
  await db.run('INSERT INTO people (id, name, cpf, phone, address, role, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, person.name, person.cpf, person.phone, person.address, person.role, person.notes, now, now]);
  return id;
}

// Cadastro de visitante (sem login): limite por IP e teto total para o formulário aberto não encher o banco.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 10;
export const MAX_PEOPLE = 500;
const signups = new Map<string, number[]>();

peopleRouter.post('/signup', async (req: Request, res: Response) => {
  try {
    const person = parsePerson(req.body);
    if (typeof person === 'string') { res.status(400).json({ error: person }); return; }
    const key = req.ip || 'desconhecido';
    const recent = (signups.get(key) ?? []).filter((at) => Date.now() - at < WINDOW_MS);
    if (recent.length >= MAX_PER_WINDOW) { res.status(429).json({ error: 'Muitos cadastros seguidos. Tente mais tarde.' }); return; }
    signups.set(key, [...recent, Date.now()]);
    const db = await getDb();
    if (Number((await db.get('SELECT COUNT(*) AS n FROM people'))?.n) >= MAX_PEOPLE) { res.status(409).json({ error: 'O cadastro está cheio no momento.' }); return; }
    await insertPerson(person);
    res.status(201).json({ success: true });
  } catch (error) { fail(res, error); }
});

peopleRouter.post('/', async (req: Request, res: Response) => {
  try {
    const person = parsePerson(req.body);
    if (typeof person === 'string') { res.status(400).json({ error: person }); return; }
    const id = await insertPerson(person);
    res.status(201).json(await (await getDb()).get(`${SELECT} WHERE id = ?`, id));
  } catch (error) { fail(res, error); }
});

peopleRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const person = parsePerson(req.body);
    if (typeof person === 'string') { res.status(400).json({ error: person }); return; }
    const db = await getDb();
    const changed = await db.run('UPDATE people SET name = ?, cpf = ?, phone = ?, address = ?, role = ?, notes = ?, updated_at = ? WHERE id = ?',
      [person.name, person.cpf, person.phone, person.address, person.role, person.notes, Date.now(), req.params.id]);
    if (!changed.changes) { res.status(404).json({ error: 'Cadastro não encontrado.' }); return; }
    res.json(await db.get(`${SELECT} WHERE id = ?`, req.params.id));
  } catch (error) { fail(res, error); }
});

peopleRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const changed = await db.run('DELETE FROM people WHERE id = ?', req.params.id);
    if (!changed.changes) { res.status(404).json({ error: 'Cadastro não encontrado.' }); return; }
    res.json({ success: true });
  } catch (error) { fail(res, error); }
});
