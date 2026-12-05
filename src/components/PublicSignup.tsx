import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { api } from '../services/api';
import { sounds } from '../services/sound';
import { PersonInput } from '../shared/people';
import { EMPTY_PERSON, PersonFields } from './PersonFields';

/** Cadastro para quem está fora da loja: só envia; ver e editar exigem login. */
export const PublicSignup: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<PersonInput>(EMPTY_PERSON);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await api.signupPerson(form);
      sounds.playSavePlant();
      setForm(EMPTY_PERSON);
      setOpen(false);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível cadastrar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4">
      {done && <p role="status" className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold rounded-xl p-3 text-center">Cadastro feito! 🌱</p>}
      <button id="btn-open-signup" type="button" aria-expanded={open} onClick={() => { setOpen(!open); setDone(false); }} className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-900 font-display font-bold text-sm py-3.5 cursor-pointer">
        <UserPlus className="w-4 h-4" />
        {open ? 'Fechar cadastro' : 'Fazer cadastro'}
      </button>
      {open && (
        <form onSubmit={submit} className="mt-3 bg-white rounded-3xl p-5 border border-stone-200/90 shadow-sm space-y-3 select-text">
          <p className="text-xs text-stone-600">É uma brincadeira de loja: pode inventar o CPF, o telefone e o endereço. Não use dados reais.</p>
          {error && <p role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 text-sm rounded-xl p-3">{error}</p>}
          <PersonFields value={form} onChange={(field, value) => setForm((f) => ({ ...f, [field]: value }))} />
          <button id="btn-submit-signup" type="submit" disabled={saving} className="w-full rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-display font-bold text-sm py-3 cursor-pointer disabled:opacity-70">
            {saving ? 'Enviando…' : 'Cadastrar'}
          </button>
        </form>
      )}
    </div>
  );
};
