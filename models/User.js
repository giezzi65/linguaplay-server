import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fullName: {
    type: DataTypes.STRING
  },
  role: {
    type: DataTypes.STRING, // 'admin', 'teacher'
    defaultValue: 'teacher'
  }
});

export default User;