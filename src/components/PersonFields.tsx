import React from 'react';
import { PERSON_LIMITS, PERSON_ROLES, PersonInput, maskCpf, maskPhone } from '../shared/people';

export const EMPTY_PERSON: PersonInput = { name: '', cpf: '', phone: '', address: '', role: 'Cliente', notes: '' };
const FIELD = 'w-full px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700';
const LABEL = 'block text-xs font-display font-bold text-stone-700 mb-1.5';

/** Campos do mini cadastro, usados na tela de entrada (visitante) e na aba Cadastro. */
export const PersonFields: React.FC<{ value: PersonInput; onChange: (field: keyof PersonInput, value: string) => void }> = ({ value, onChange }) => (
  <>
    <div>
      <label htmlFor="person-name" className={LABEL}>Nome</label>
      <input id="person-name" required maxLength={PERSON_LIMITS.name} value={value.name} onChange={(e) => onChange('name', e.target.value)} className={FIELD} />
    </div>
    <div>
      <label htmlFor="person-role" className={LABEL}>Função</label>
      <select id="person-role" value={value.role} onChange={(e) => onChange('role', e.target.value)} className={FIELD}>
        {PERSON_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
      </select>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label htmlFor="person-cpf" className={LABEL}>CPF</label>
        <input id="person-cpf" inputMode="numeric" placeholder="000.000.000-00" value={value.cpf} onChange={(e) => onChange('cpf', maskCpf(e.target.value))} className={FIELD} />
      </div>
      <div>
        <label htmlFor="person-phone" className={LABEL}>Telefone com DDD</label>
        <input id="person-phone" inputMode="tel" placeholder="(81) 99999-9999" value={value.phone} onChange={(e) => onChange('phone', maskPhone(e.target.value))} className={FIELD} />
      </div>
    </div>
    <div>
      <label htmlFor="person-address" className={LABEL}>Endereço</label>
      <input id="person-address" maxLength={PERSON_LIMITS.address} value={value.address} onChange={(e) => onChange('address', e.target.value)} className={FIELD} />
    </div>
    <div>
      <label htmlFor="person-notes" className={LABEL}>Observações</label>
      <textarea id="person-notes" rows={3} maxLength={PERSON_LIMITS.notes} value={value.notes} onChange={(e) => onChange('notes', e.target.value)} className={FIELD} />
    </div>
  </>
);
