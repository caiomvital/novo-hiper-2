/** Mini cadastro (brincadeira de loja): funções disponíveis e máscaras. Dados puros, usados por frontend e backend. */
export const PERSON_ROLES = ['Cliente', 'Gerente', 'Vendedor(a)', 'Caixa', 'Jardineiro(a)', 'Entregador(a)', 'Zelador(a)', 'Outro'] as const;
export type PersonRole = (typeof PERSON_ROLES)[number];

export const PERSON_LIMITS = { name: 80, address: 200, notes: 500 } as const;

const digits = (value: string, max: number) => value.replace(/\D/g, '').slice(0, max);

/** 000.000.000-00 (só formata; por ser brincadeira, não confere dígito verificador). */
export function maskCpf(value: string): string {
  const d = digits(value, 11);
  return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

/** (81) 99999-9999 ou (81) 3333-4444. */
export function maskPhone(value: string): string {
  const d = digits(value, 11);
  if (d.length <= 2) return d;
  const rest = d.slice(2);
  const cut = rest.length > 8 ? 5 : 4;
  return `(${d.slice(0, 2)}) ${rest.length > cut ? `${rest.slice(0, cut)}-${rest.slice(cut)}` : rest}`;
}

export interface Person {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  address: string;
  role: PersonRole;
  notes: string;
  createdAt: number;
}
export type PersonInput = Omit<Person, 'id' | 'createdAt'>;
