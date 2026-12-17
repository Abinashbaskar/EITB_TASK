# EITB Task Management — Node.js + PostgreSQL Backend

Node.js + Express + Sequelize ORM backend connected to PostgreSQL.

## PostgreSQL Configuration
Configured in `.env`:
- Host: `localhost`
- Port: `5432`
- User: `postgres`
- Password: `admin@123`
- Database: `eitb_tasks`

## Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create the database, run migrations, and seed users:
   ```bash
   npm run db:setup
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
4. Verify PostgreSQL connection:
   `GET http://localhost:5000/api/health`

## Seeded Accounts
All accounts use password `Password@123` (tasks are created and assigned manually by Admin):
- **Admin** (`Admin`): `admin@eitb.com`
- **Abinash** (`Member`): `abinash@eitb.com`
- **Test User 1** (`Member`): `testuser1@eitb.com`
- **Test User 2** (`Member`): `testuser2@eitb.com`
- **Test User 3** (`Member`): `testuser3@eitb.com`
