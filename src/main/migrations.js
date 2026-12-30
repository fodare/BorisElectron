export const migrations = [
  `
    CREATE TABLE vault (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      salt BLOB NOT NULL,
      wrapped_key BLOB NOT NULL
    );
    CREATE TABLE transactions (id TEXT PRIMARY KEY, payload BLOB NOT NULL);
    CREATE TABLE wallets (id TEXT PRIMARY KEY, payload BLOB NOT NULL);
    CREATE TABLE passwords (id TEXT PRIMARY KEY, payload BLOB NOT NULL);
    CREATE TABLE notes (id TEXT PRIMARY KEY, payload BLOB NOT NULL);
  `,
];
