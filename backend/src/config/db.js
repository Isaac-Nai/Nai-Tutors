import pg from "pg"
import dotenv from "dotenv"

dotenv.config();

const { Pool } = pg; // same as const Pool = pg.Pool;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

export default pool;