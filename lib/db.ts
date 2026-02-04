import { Pool } from 'pg';

declare global {
  var postgresPool: Pool | undefined;
}

if(!process.env.DB_PASSWORD){
    throw new Error("La variable de dbpass no esta definida en el .env");
}

const config = {
  user: process.env.DB_USER || 'app',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.POSTGRES_DB || 'library_db',
};

let pool: Pool;


if (process.env.NODE_ENV === 'production') {
  pool = new Pool(config);
} else {
  if (!global.postgresPool) {
    global.postgresPool = new Pool(config);
  }
  pool = global.postgresPool;
}

export const query = async (text: string, params?: any[]) => {
  try {
    const res = await pool.query(text, params);
    return res;
  } catch (error) {
    console.error('Error ejecutando query en BD:', error);
    throw error;
  }
};