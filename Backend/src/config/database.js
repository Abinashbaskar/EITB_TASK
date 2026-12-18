import 'dotenv/config'
import { Sequelize } from 'sequelize'

const requiredEnv = [
  'PGHOST',
  'PGUSER',
  'PGPASSWORD',
  'PGDATABASE',
]

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
}

export const sequelize = new Sequelize(
  process.env.PGDATABASE,
  process.env.PGUSER,
  process.env.PGPASSWORD,
  {
    host: process.env.PGHOST,
    port: Number(process.env.PGPORT || 5432),
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  }
)


// import 'dotenv/config'
// import { Sequelize } from 'sequelize'

// const requiredEnv = [
//   'PGHOST',
//   'PGUSER',
//   'PGPASSWORD',
//   'PGDATABASE',
// ]

// for (const key of requiredEnv) {
//   if (!process.env[key]) {
//     throw new Error(`Missing required environment variable: ${key}`)
//   }
// }

// const isProduction = process.env.NODE_ENV === 'production'

// export const sequelize = new Sequelize(
//   process.env.PGDATABASE,
//   process.env.PGUSER,
//   process.env.PGPASSWORD,
//   {
//     host: process.env.PGHOST,
//     port: Number(process.env.PGPORT || 5432),
//     dialect: 'postgres',
//     logging: false,

//     dialectOptions: isProduction
//       ? {
//         ssl: {
//           require: true,
//           rejectUnauthorized: false,
//         },
//       }
//       : {},
//   }
// )
