var express = require('express')
var session = require('express-session')
var path = require('path')
var { MongoClient, ObjectId } = require('mongodb')
const crypto = require('crypto')
var app = express()
app.use(session({ secret: 'change-this', resave: false, saveUninitialized: false }))

var users, games, reviews

async function start() {
    try {
        var client = new MongoClient('mongodb://localhost:27017')
        await client.connect()
        var db = client.db('not_steamDB')
        users = db.collection('users')
        games = db.collection('games')
        reviews = db.collection('reviews')
        await users.createIndex({ username: 1 }, { unique: true })
        await games.createIndex({ title: 1 }, { unique: true })
        await reviews.createIndex({ gameId: 1 })
        var sampleAccounts = [
            { username: 'admin', password: 'admin', usertype: 'admin' },
            { username: 'not ubisoft',  password: 'dev',   usertype: 'developer' },
            { username: 'alice', password: 'alice123', usertype: 'user' }
        ]
        for (var user of sampleAccounts) {
            var hashedPass = crypto.createHash('sha256').update(user.password).digest('hex')
            await users.updateOne(
                { username: user.username },
                { $setOnInsert: { username: user.username, password: hashedPass, usertype: user.usertype, library: [], games: [] } },
                { upsert: true }
            )
        }
        var sampleGames = [
            { title: 'Not Minecraft',  genre: 'Adventure', description: 'Mine of the craft.', price: 9.99, developer: 'not ubisoft' },
            { title: 'Not Call of Duty', genre: 'RPG',      description: 'What went wrong?',  price: 14.99, developer: 'not ubisoft' }
        ]
        for (var game of sampleGames) {
            await games.updateOne({ title: game.title }, { $setOnInsert: game }, { upsert: true })
        }
        console.log('Startup complete. Admin login: admin / admin, Developer login: not ubisoft / dev, User login: alice / alice123...')
        app.listen(8080, () => console.log('Server started...'))
    } catch (err) {
        console.error(err)
        res.status(500).send('Server error')
    }
}
start().catch(function (err) { console.error(err); process.exit(1) })


function escapeHtml(text) {
    if (text == null) {
        text = ''
    }
    text = String(text)
    text = text.replace(/&/g, '&amp;')
    text = text.replace(/</g, '&lt;')
    text = text.replace(/>/g, '&gt;')
    text = text.replace(/"/g, '&quot;')
    text = text.replace(/'/g, '&#39;')
    return text
}

app.get('/', (req, res) => {
    return res.redirect('/home')
})

app.get('/style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'style.css'))
})

app.get('/home', requireLogin, (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'))
})