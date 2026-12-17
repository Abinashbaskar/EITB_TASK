import 'dotenv/config'
import { DataTypes, Sequelize } from 'sequelize'
import { sequelize } from '../config/database.js'
import * as initialSchema from './migrations/001_initial_schema.js'

const MIGRATIONS = [initialSchema]

async function runMigrations() {
  const queryInterface = sequelize.getQueryInterface()

  await queryInterface.createTable('schema_migrations', {
    name: {
      type: DataTypes.STRING(255),
      primaryKey: true,
      allowNull: false,
    },
    applied_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  })

  const [appliedRows] = await sequelize.query('SELECT name FROM schema_migrations')
  const applied = new Set(appliedRows.map((row) => row.name))

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.name)) {
      console.log(`Migration "${migration.name}" already applied.`)
      continue
    }
    await sequelize.transaction(async (transaction) => {
      await migration.up(queryInterface, transaction)
      await sequelize.query(
        'INSERT INTO schema_migrations (name, applied_at) VALUES (:name, CURRENT_TIMESTAMP)',
        {
          replacements: { name: migration.name },
          transaction,
        }
      )
    })
    console.log(`Applied migration "${migration.name}".`)
  }
}

runMigrations()
  .catch((err) => {
    console.error('Migration failed:', err.message)
    process.exit(1)
  })
  .finally(async () => {
    await sequelize.close()
  })
