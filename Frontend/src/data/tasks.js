export const DEMO_ACCOUNTS = [
  {
    name: 'Admin',
    email: 'admin@eitb.com',
    password: 'Password@123',
    role: 'Admin',
  },
  {
    name: 'Abinash',
    email: 'abinash@eitb.com',
    password: 'Password@123',
    role: 'Team Member',
  },
  {
    name: 'Test User 1',
    email: 'testuser1@eitb.com',
    password: 'Password@123',
    role: 'Team Member',
  },
  {
    name: 'Test User 2',
    email: 'testuser2@eitb.com',
    password: 'Password@123',
    role: 'Team Member',
  },
  {
    name: 'Test User 3',
    email: 'testuser3@eitb.com',
    password: 'Password@123',
    role: 'Team Member',
  },
]

export const STATUSES = ['Pending', 'In Progress', 'Completed']
export const PRIORITIES = ['High', 'Medium', 'Low']

export function formatDueDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
