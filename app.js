const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
const path = require('path');
const userModel = require('./models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser())

app.get('/', (req, res) => {
    res.render('index');
})

app.post('/create', (req, res) => {
    let { username, password, email, age } = req.body;
    bcrypt.genSalt(10, (err, salt) => {
        bcrypt.hash(password, salt, async (err, hash) => {
            if (err) throw err;
            let createdUser = await userModel.create({ username, password: hash, email, age });
            let token = jwt.sign({ email }, 'secretkey');
            res.cookie('token', token)
            res.send(createdUser)
        })
    })
})

app.post('/login', async (req, res) => {
    let { email, password } = req.body;
    let user = await userModel.findOne({ email });
    if (user) {
        bcrypt.compare(password, user.password, (err, result) => {
            if (result) {
                let token = jwt.sign({ email }, 'secretkey');
                res.cookie('token', token)
                res.send(user)
            } else {
                res.send('Invalid Credentials')
            }
        })
    } else {
        res.send('User not found')
    }
})

app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
})

app.get('/login', (req, res) => {
    res.render('login');
})

app.listen(3000)