import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Quiz = sequelize.define('Quiz', {
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  level: {
    type: DataTypes.STRING, // 'A1', 'A2', 'B1', etc.
    allowNull: true
  },
  topic: {
    type: DataTypes.STRING,
    allowNull: true
  },
  questions: {
    type: DataTypes.JSON, // Stores the array of questions
    allowNull: false
  }
});

export default Quiz;