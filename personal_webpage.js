var express = require('express')
var session = require('express-session')
var path = require('path')
var { MongoClient, ObjectId } = require('mongodb')
const crypto = require('crypto')
var app = express()
app.use(session({ secret: 'change-this', resave: false, saveUninitialized: false }))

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

app.get('/home', (req, res) => {
    res.sendFile(path.join(__dirname, 'home.html'))
})

app.listen(8080, () => console.log('Server started...'))