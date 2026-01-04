import User from './User.js';
import Quiz from './Quiz.js';
import sequelize from '../config/database.js';

// Relations
User.hasMany(Quiz, { foreignKey: 'teacherId' });
Quiz.belongsTo(User, { foreignKey: 'teacherId', as: 'creator' });

const syncDB = async () => {
    try {
        await sequelize.sync({ force: false }); // Set force: true to reset DB
        console.log('Database synced successfully');
    } catch (error) {
        console.error('Database sync failed:', error);
    }
};

export { User, Quiz, syncDB };