exports.shorthands = undefined;

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.up = async (pgm) => {
  // Enable UUID generation.
  pgm.sql(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(120) NOT NULL,
      email varchar(255) NOT NULL UNIQUE,
      password_hash text NOT NULL,
      role varchar(10) NOT NULL CHECK (role IN ('admin','user')),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS companies (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(255) NOT NULL,
      industry varchar(120),
      website varchar(255),
      phone varchar(60),
      address text,
      owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS contacts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      first_name varchar(120) NOT NULL,
      last_name varchar(120) NOT NULL,
      email varchar(255),
      phone varchar(60),
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS leads (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(255) NOT NULL,
      email varchar(255),
      phone varchar(60),
      source varchar(120),
      status varchar(20) NOT NULL CHECK (status IN ('new','contacted','qualified','lost')) DEFAULT 'new',
      owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS deals (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title varchar(255) NOT NULL,
      value numeric NOT NULL DEFAULT 0,
      stage varchar(20) NOT NULL CHECK (stage IN ('new','contacted','proposal','won','lost')) DEFAULT 'new',
      close_date date,
      company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
      contact_id uuid NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
      owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  pgm.sql(`
    CREATE TABLE IF NOT EXISTS tasks (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title varchar(255) NOT NULL,
      description text,
      due_date date,
      status varchar(20) NOT NULL CHECK (status IN ('pending','completed')) DEFAULT 'pending',
      related_to_type varchar(20) NOT NULL CHECK (related_to_type IN ('lead','contact','deal')),
      related_to_id uuid NOT NULL,
      owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
  `);

  // updated_at trigger helper
  pgm.sql(`
    CREATE OR REPLACE FUNCTION set_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  const tables = ["users", "companies", "contacts", "leads", "deals", "tasks"];
  for (const table of tables) {
    pgm.sql(`
      DROP TRIGGER IF EXISTS ${table}_set_updated_at ON ${table};
      CREATE TRIGGER ${table}_set_updated_at
      BEFORE UPDATE ON ${table}
      FOR EACH ROW EXECUTE PROCEDURE set_updated_at();
    `);
  }

  // Handy indexes for owner-scoped list queries.
  pgm.sql(`CREATE INDEX IF NOT EXISTS idx_companies_owner_id ON companies(owner_id);`);
  pgm.sql(`CREATE INDEX IF NOT EXISTS idx_contacts_owner_id ON contacts(owner_id);`);
  pgm.sql(`CREATE INDEX IF NOT EXISTS idx_leads_owner_id ON leads(owner_id);`);
  pgm.sql(`CREATE INDEX IF NOT EXISTS idx_deals_owner_id ON deals(owner_id);`);
  pgm.sql(`CREATE INDEX IF NOT EXISTS idx_tasks_owner_id ON tasks(owner_id);`);
};

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.down = async (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS tasks;`);
  pgm.sql(`DROP TABLE IF EXISTS deals;`);
  pgm.sql(`DROP TABLE IF EXISTS leads;`);
  pgm.sql(`DROP TABLE IF EXISTS contacts;`);
  pgm.sql(`DROP TABLE IF EXISTS companies;`);
  pgm.sql(`DROP TABLE IF EXISTS users;`);
  pgm.sql(`DROP FUNCTION IF EXISTS set_updated_at();`);
};

