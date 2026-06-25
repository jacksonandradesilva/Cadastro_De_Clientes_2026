const { Pool } = require('pg');
// Configuração do pool de conexões com o banco de dados PostgreSQL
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

let initPromise;

function initDatabase() {
    if (!initPromise) {
        initPromise = pool.query(`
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
    }

    return initPromise;
}

async function addCustomer(name, address, phone, email) {
    await initDatabase();

    const result = await pool.query(
        `
            INSERT INTO customers (name, address, phone, email)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `,
        [name, address, phone, email]
    );

    return result.rows[0].id;
}

async function updateCustomer(id, newData) {
    await initDatabase();

    const result = await pool.query(
        `
            UPDATE customers
            SET name = $1,
                    address = $2,
                    phone = $3,
                    email = $4,
                    updated_at = NOW()
            WHERE id = $5
        `,
        [newData.name, newData.address, newData.phone, newData.email, Number(id)]
    );

    return result.rowCount > 0;
}

async function deleteCustomer(id) {
    await initDatabase();

    const result = await pool.query('DELETE FROM customers WHERE id = $1', [Number(id)]);

    return result.rowCount > 0;
}

async function getCustomers({ search = '', page = 1, pageSize = 8 } = {}) {
    await initDatabase();

    const normalizedSearch = search.trim().toLowerCase();
    const hasSearch = normalizedSearch.length > 0;
    const searchParam = `%${normalizedSearch}%`;

    const totalResult = await pool.query('SELECT COUNT(*)::int AS total FROM customers');
    const totalCustomers = totalResult.rows[0].total;

    let filteredCount = totalCustomers;
    if (hasSearch) {
        const filteredResult = await pool.query(
            `
                SELECT COUNT(*)::int AS total
                FROM customers
                WHERE LOWER(name) LIKE $1
                     OR LOWER(email) LIKE $1
                     OR LOWER(phone) LIKE $1
            `,
            [searchParam]
        );
        filteredCount = filteredResult.rows[0].total;
    }

    const totalPages = Math.max(Math.ceil(filteredCount / pageSize), 1);
    const safePage = Math.min(Math.max(Number(page) || 1, 1), totalPages);
    const offset = (safePage - 1) * pageSize;

    const query = hasSearch
        ? `
                SELECT id, name, address, phone, email
                FROM customers
                WHERE LOWER(name) LIKE $1
                     OR LOWER(email) LIKE $1
                     OR LOWER(phone) LIKE $1
                ORDER BY id ASC
                LIMIT $2 OFFSET $3
            `
        : `
                SELECT id, name, address, phone, email
                FROM customers
                ORDER BY id ASC
                LIMIT $1 OFFSET $2
            `;

    const params = hasSearch ? [searchParam, pageSize, offset] : [pageSize, offset];
    const rowsResult = await pool.query(query, params);

    return {
        data: rowsResult.rows,
        summary: {
            totalCustomers,
            filteredCount,
            page: safePage,
            totalPages,
            search,
        },
    };
}

async function getCustomer(id) {
    await initDatabase();

    const result = await pool.query(
        'SELECT id, name, address, phone, email FROM customers WHERE id = $1',
        [Number(id)]
    );

    return result.rows[0] || null;
}

module.exports = {
    initDatabase,
    addCustomer,
    updateCustomer,
    getCustomers,
    deleteCustomer,
    getCustomer,
};