import { afterEach, beforeEach, expect, it } from 'vitest';
import { startTestServer, type TestServer } from './helpers/testServer';
let s: TestServer;
beforeEach(async () => { s = await startTestServer(); });
afterEach(async () => { await s.close(); });

it('cadastro exige sessão', async () => {
  expect((await s.raw('GET', '/api/people', { cookie: false })).status).toBe(401);
});
it('cadastra, formata, edita e exclui sem criar clientes do jogo', async () => {
  const before = (await s.get('/api/customers')).body;
  const created = await s.post('/api/people', { name: ' Teste ', cpf: '12345678901', phone: '81999998888', role: 'Gerente' });
  expect(created.status).toBe(201);
  expect(created.body).toMatchObject({ name: 'Teste', cpf: '123.456.789-01', phone: '(81) 99999-8888', role: 'Gerente', address: '' });
  const edited = await s.raw('PUT', `/api/people/${created.body.id}`, { body: { name: 'Teste', role: 'Zelador(a)' } });
  expect(edited.status).toBe(200);
  expect((await s.get('/api/people')).body).toHaveLength(1);
  expect((await s.raw('DELETE', `/api/people/${created.body.id}`)).status).toBe(200);
  expect((await s.get('/api/people')).body).toEqual([]);
  expect((await s.get('/api/customers')).body).toEqual(before);
});
it('recusa dados inválidos', async () => {
  for (const body of [{ role: 'Cliente' }, { name: 'A', role: 'Rei' }, { name: 'A', role: 'Cliente', cpf: '123' }, { name: 'A', role: 'Cliente', phone: '999' }]) {
    expect((await s.post('/api/people', body)).status).toBe(400);
  }
});
it('visitante só consegue enviar: não lê, não edita, e há limite por IP', async () => {
  const body = { name: 'Visitante', role: 'Cliente' };
  const first = await s.raw('POST', '/api/people/signup', { body, cookie: false });
  expect(first.status).toBe(201);
  expect(first.body).toEqual({ success: true });
  expect((await s.raw('GET', '/api/people', { cookie: false })).status).toBe(401);
  expect((await s.raw('POST', '/api/people', { body, cookie: false })).status).toBe(401);
  const [saved] = (await s.get('/api/people')).body;
  expect((await s.raw('DELETE', `/api/people/${saved.id}`, { cookie: false })).status).toBe(401);
  let last = 201;
  for (let i = 0; i < 10; i++) last = (await s.raw('POST', '/api/people/signup', { body, cookie: false })).status;
  expect(last).toBe(429);
});
