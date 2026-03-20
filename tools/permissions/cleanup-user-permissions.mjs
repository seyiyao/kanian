import chalk from 'chalk'
import pg from 'pg'
import 'dotenv/config'

const { Pool } = pg

const pool = new Pool({
connectionString: process.env.TENANT_DB_DEMO
})

async function run(){

const client = await pool.connect()

try{

console.log(chalk.blue('🧹 Bereinige user_permissions'))

const result =
await client.query(`
DELETE FROM user_permissions up
WHERE NOT EXISTS(
SELECT 1
FROM permissions p
WHERE p.id = up.permission_id
AND p.deleted_at IS NULL
)
`)

console.log(
chalk.green(`✅ Entfernt: ${result.rowCount}`)
)

}
finally{

client.release()
process.exit()

}

}

run()