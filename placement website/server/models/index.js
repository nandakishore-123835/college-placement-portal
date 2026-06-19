import sequelize from '../config/database.js';
import User from './User.js';
import Job from './Job.js';
import Application from './Application.js';

// Associations
Job.belongsTo(User, { foreignKey: 'postedBy' });
User.hasMany(Job, { foreignKey: 'postedBy' });

Application.belongsTo(Job, { foreignKey: 'jobId' });
Job.hasMany(Application, { foreignKey: 'jobId' });

Application.belongsTo(User, { foreignKey: 'studentId', as: 'User' });
User.hasMany(Application, { foreignKey: 'studentId' });

export { sequelize, User, Job, Application };
