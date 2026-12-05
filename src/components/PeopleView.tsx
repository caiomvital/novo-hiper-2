import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { api } from '../services/api';
import { sounds } from '../services/sound';
import { PERSON_LIMITS, PERSON_ROLES, Person, PersonInput, maskCpf, maskPhone } from '../shared/people';

const EMPTY: PersonInput = { name: '', cpf: '', phone: '', address: '', role: 'Cliente', notes: '' };
const FIELD = 'w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700';
const LABEL = 'block text-xs font-display font-bold text-stone-700 mb-1.5';
const message = (error: unknown) => (error instanceof Error ? error.message : 'Algo deu errado. Tente novamente.');

export const PeopleView: React.FC = () => {
  const [people, setPeople] = useState<Person[]>([]);
  const [form, setForm] = useState<PersonInput>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setPeople(await api.getPeople()); setError(null); }
    catch (e) { setError(message(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const set = (field: keyof PersonInput, value: string) => setForm((f) => ({ ...f, [field]: value }));
  const reset = () => { setForm(EMPTY); setEditingId(null); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await api.savePerson(form, editingId);
      sounds.playSavePlant();
      reset();
      await load();
    } catch (err) { setError(message(err)); }
    finally { setSaving(false); }
  };

  const edit = (p: Person) => {
    setEditingId(p.id);
    setForm({ name: p.name, cpf: p.cpf, phone: p.phone, address: p.address, role: p.role, notes: p.notes });
    document.getElementById('people-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const remove = async (id: string) => {
    try {
      await api.deletePerson(id);
      sounds.playDeleteConfirm();
      if (editingId === id) reset();
      setRemovingId(null);
      await load();
    } catch (err) { setError(message(err)); }
  };

  return (
    <div className="grid gap-5 md:grid-cols-2 items-start mb-8">
      <form id="people-form" onSubmit={submit} className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-sm space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-display font-bold text-stone-900">
          <UserPlus className="w-5 h-5 text-emerald-700" />
          {editingId ? 'Editar cadastro' : 'Novo cadastro'}
        </h3>
        {error && <p role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl p-3">{error}</p>}
        <div>
          <label htmlFor="person-name" className={LABEL}>Nome</label>
          <input id="person-name" required maxLength={PERSON_LIMITS.name} value={form.name} onChange={(e) => set('name', e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor="person-role" className={LABEL}>Função</label>
          <select id="person-role" value={form.role} onChange={(e) => set('role', e.target.value)} className={FIELD}>
            {PERSON_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="person-cpf" className={LABEL}>CPF</label>
            <input id="person-cpf" inputMode="numeric" placeholder="000.000.000-00" value={form.cpf} onChange={(e) => set('cpf', maskCpf(e.target.value))} className={FIELD} />
          </div>
          <div>
            <label htmlFor="person-phone" className={LABEL}>Telefone com DDD</label>
            <input id="person-phone" inputMode="tel" placeholder="(81) 99999-9999" value={form.phone} onChange={(e) => set('phone', maskPhone(e.target.value))} className={FIELD} />
          </div>
        </div>
        <div>
          <label htmlFor="person-address" className={LABEL}>Endereço</label>
          <input id="person-address" maxLength={PERSON_LIMITS.address} value={form.address} onChange={(e) => set('address', e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor="person-notes" className={LABEL}>Observações</label>
          <textarea id="person-notes" rows={3} maxLength={PERSON_LIMITS.notes} value={form.notes} onChange={(e) => set('notes', e.target.value)} className={FIELD} />
        </div>
        <div className="flex gap-2">
          <button id="btn-save-person" type="submit" disabled={saving} className="flex-1 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-display font-bold text-sm py-3 cursor-pointer disabled:opacity-70">
            {saving ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Cadastrar'}
          </button>
          {editingId && <button type="button" onClick={reset} className="rounded-xl border border-stone-200 px-4 text-sm font-bold text-stone-600 cursor-pointer">Cancelar</button>}
        </div>
      </form>

      <section aria-label="Pessoas cadastradas" className="space-y-3">
        <h3 className="text-lg font-display font-bold text-stone-900">Cadastrados ({people.length})</h3>
        {loading && <p className="text-sm text-stone-500">Carregando…</p>}
        {!loading && people.length === 0 && <p className="text-sm text-stone-500">Ninguém cadastrado ainda.</p>}
        {people.map((p) => (
          <article key={p.id} className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 break-words">
                <p className="font-display font-bold text-stone-900">{p.name}</p>
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100 text-emerald-900">{p.role}</span>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button type="button" onClick={() => edit(p)} aria-label={`Editar ${p.name}`} className="p-2 rounded-xl border border-stone-200 text-stone-600 cursor-pointer"><Pencil className="w-4 h-4" /></button>
                <button type="button" onClick={() => setRemovingId(p.id)} aria-label={`Excluir ${p.name}`} className="p-2 rounded-xl border border-stone-200 text-rose-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="mt-2 text-xs text-stone-600 space-y-0.5 break-words">
              {p.cpf && <p>CPF: {p.cpf}</p>}
              {p.phone && <p>Telefone: {p.phone}</p>}
              {p.address && <p>Endereço: {p.address}</p>}
              {p.notes && <p>Obs.: {p.notes}</p>}
            </div>
            {removingId === p.id && (
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="font-bold text-rose-800">Excluir mesmo?</span>
                <button type="button" onClick={() => remove(p.id)} className="rounded-lg bg-rose-700 text-white font-bold px-3 py-1.5 cursor-pointer">Sim, excluir</button>
                <button type="button" onClick={() => setRemovingId(null)} className="rounded-lg border border-stone-200 font-bold px-3 py-1.5 cursor-pointer">Não</button>
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
};
