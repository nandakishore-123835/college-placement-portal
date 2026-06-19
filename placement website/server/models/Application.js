import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Application = sequelize.define('Application', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'jobs', key: 'id' },
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  status: {
    type: DataTypes.ENUM('applied', 'shortlisted', 'rejected', 'selected'),
    defaultValue: 'applied',
  },
  interviewDate: {
    type: DataTypes.DATE,
  },
  feedback: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'applications',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['jobId', 'studentId'] },
  ],
});

export default Application;
