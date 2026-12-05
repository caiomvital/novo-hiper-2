import type { Migration } from './types';
/** Mini cadastro de pessoas da loja. Independente de customers/orders: não mexe no jogo. */
export const migration009People: Migration = {
  version: 9,
  name: 'people',
  sql: `CREATE TABLE IF NOT EXISTS people (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    cpf TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );`,
};
