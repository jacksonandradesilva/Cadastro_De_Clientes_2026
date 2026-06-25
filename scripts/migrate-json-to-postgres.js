require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const jsonPath = path.join(__dirname, '..', 'data', 'db.json');

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'cadastro_clientes',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    };

const pool = new Pool(poolConfig);

async function run() {
  if (!fs.existsSync(jsonPath)) {
    console.log('Arquivo data/db.json nao encontrado. Nada para migrar.');
    return;
  }

  const content = fs.readFileSync(jsonPath, 'utf-8').trim();
  const customers = content ? JSON.parse(content) : [];

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id SERIAL PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      address VARCHAR(255) NOT NULL,
      phone VARCHAR(100) NOT NULL,
      email VARCHAR(200) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);

  for (const customer of customers) {
    await pool.query(
      `
        INSERT INTO customers (id, name, address, phone, email)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          address = EXCLUDED.address,
          phone = EXCLUDED.phone,
          email = EXCLUDED.email,
          updated_at = NOW()
      `,
      [customer.id, customer.name, customer.address, customer.phone, customer.email]
    );
  }

  await pool.query(`
    SELECT setval(
      pg_get_serial_sequence('customers', 'id'),
      COALESCE((SELECT MAX(id) FROM customers), 1),
      true
    )
  `);

  console.log(`Migracao concluida. ${customers.length} cliente(s) processado(s).`);
}

run()
  .catch((error) => {
    console.error('Erro na migracao:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
