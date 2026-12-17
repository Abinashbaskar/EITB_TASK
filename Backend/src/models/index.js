import { sequelize } from '../config/database.js'
import { Task } from './Task.js'
import { User } from './User.js'

User.hasMany(Task, {
  foreignKey: 'assigned_to',
  as: 'tasks',
  onDelete: 'RESTRICT',
})

Task.belongsTo(User, {
  foreignKey: 'assigned_to',
  as: 'assignee',
})

export { sequelize, Task, User }
