import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  companyName: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  location: {
    type: DataTypes.STRING(255),
    defaultValue: 'Not specified',
  },
  minCgpa: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
  },
  requiredSkills: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  salary: {
    type: DataTypes.STRING(100),
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  interviewDate: {
    type: DataTypes.DATE,
  },
  deadline: {
    type: DataTypes.DATE,
  },
  postedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
}, {
  tableName: 'jobs',
  timestamps: true,
});

export default Job;
