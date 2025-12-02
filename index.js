const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = 3000;

const { User, LoginHistory } = require('./models');

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
    session({
        secret: 'secret-key',
        resave: false,
        saveUninitialized: false,
    })
);

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
}

app.get('/', (req, res) => {
    if (req.session.user) {
        res.redirect('/logs');
    } else {
        res.redirect('/login');
    }
});

app.get('/register', (req, res) => {
    if (req.session.user) {
        res.redirect('/logs');
    } else {
        res.sendFile(path.join(__dirname, 'views', 'register.html'));
    }
});

app.get('/login', (req, res) => {
    if (req.session.user) {
        res.redirect('/logs');
    } else {
        res.sendFile(path.join(__dirname, 'views', 'login.html'));
    }
});

app.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.send(`
                <script>
                    alert('Пользователь с таким именем уже существует');
                    window.location.href = '/register';
                </script>
            `);
        }

        await User.create({ username, password });

        res.redirect('/login');
    } catch (error) {
        console.error('Ошибка при регистрации:', error);
        res.status(500).send('Ошибка при регистрации');
    }
});

app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ where: { username, password } });

        if (user) {
            const timestamp = new Date().toLocaleString('ru-RU');
            await LoginHistory.create({
                user_id: user.id,
                username: user.username,
                timestamp
            });

            req.session.user = {
                id: user.id,
                username: user.username
            };

            res.redirect('/logs');
        } else {
            res.send(`
                <script>
                    alert('Неверное имя пользователя или пароль');
                    window.location.href = '/login';
                </script>
            `);
        }
    } catch (error) {
        console.error('Ошибка при входе:', error);
        res.status(500).send('Ошибка базы данных');
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

app.get('/logs', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'logs.html'));
});

app.get('/profile', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});

app.get('/api/user', isAuthenticated, (req, res) => {
    res.json(req.session.user);
});

app.get('/api/login-history', isAuthenticated, async (req, res) => {
    try {
        const history = await LoginHistory.findAll({
            order: [['timestamp', 'DESC']]
        });

        res.json(history);
    } catch (error) {
        console.error('Ошибка получения истории:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/update-profile', isAuthenticated, async (req, res) => {
    try {
        const { username, password } = req.body;
        const currentUser = req.session.user;

        const existingUser = await User.findOne({
            where: {
                username,
                id: { $ne: currentUser.id }
            }
        });

        if (existingUser) {
            return res.send(`
                <script>
                    alert('Пользователь с таким именем уже существует');
                    window.location.href = '/profile';
                </script>
            `);
        }

        const updateData = { username };
        if (password && password.trim() !== '') {
            updateData.password = password;
        }

        await User.update(updateData, {
            where: { id: currentUser.id }
        });

        req.session.user.username = username;

        res.redirect('/profile');
    } catch (error) {
        console.error('Ошибка обновления профиля:', error);
        res.status(500).send('Ошибка обновления профиля');
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});

process.on('SIGINT', async () => {
    try {
        console.log('Сервер завершает работу...');
        process.exit(0);
    } catch (error) {
        console.error('Ошибка при завершении:', error);
        process.exit(1);
    }
});