import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { sequelize, User } from '../models/index.js'

async function seed() {
  const hashedPassword = await bcrypt.hash('Password@123', 10)

  const usersData = [
    {
      name: 'Admin',
      email: 'admin@eitb.com',
      password: hashedPassword,
      role: 'Admin',
      jobTitle: 'Administrator',
    },
    {
      name: 'Abinash',
      email: 'abinash@eitb.com',
      password: hashedPassword,
      role: 'Member',
      jobTitle: 'Team Member',
    },
    {
      name: 'Test User 1',
      email: 'testuser1@eitb.com',
      password: hashedPassword,
      role: 'Member',
      jobTitle: 'Team Member',
    },
    {
      name: 'Test User 2',
      email: 'testuser2@eitb.com',
      password: hashedPassword,
      role: 'Member',
      jobTitle: 'Team Member',
    },
    {
      name: 'Test User 3',
      email: 'testuser3@eitb.com',
      password: hashedPassword,
      role: 'Member',
      jobTitle: 'Team Member',
    },
  ]

  for (const data of usersData) {
    const [user, created] = await User.findOrCreate({
      where: { email: data.email },
      defaults: data,
    })
    if (!created) {
      await user.update({
        name: data.name,
        role: data.role,
        jobTitle: data.jobTitle,
      })
    }
  }

  console.log('Seeded 1 Admin (Admin) and 4 users (Abinash, Test User 1, Test User 2, Test User 3). No preset tasks seeded — assign tasks manually.')
}

seed()
  .catch((err) => {
    console.error('Seed error:', err.message)
    process.exit(1)
  })
  .finally(async () => {
    await sequelize.close()
  })
