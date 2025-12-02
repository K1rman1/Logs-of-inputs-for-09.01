const { Sequelize } = require('sequelize');
const User = require('./User');
const LoginHistory = require('./loginHistory');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: false
});

const models = {
    User: User(sequelize, Sequelize.DataTypes),
    LoginHistory: LoginHistory(sequelize, Sequelize.DataTypes)
};

// Определение связей
models.User.hasMany(models.LoginHistory, { foreignKey: 'user_id' });
models.LoginHistory.belongsTo(models.User, { foreignKey: 'user_id' });

sequelize.sync({ force: false })
    .then(() => {
        console.log('База данных синхронизирована');
    })
    .catch(err => {
        console.error('Ошибка синхронизации базы данных:', err);
    });

module.exports = { sequelize, ...models };