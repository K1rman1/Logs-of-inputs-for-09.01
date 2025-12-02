module.exports = (sequelize, DataTypes) => {
    const LoginHistory = sequelize.define('LoginHistory', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        username: {
            type: DataTypes.STRING,
            allowNull: false
        },
        timestamp: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        tableName: 'login_history',
        timestamps: false
    });

    return LoginHistory;
};