require('dotenv').config();
const express = require('express');
const path = require('path');
const basicAuth = require('basic-auth');
const checkStreamStatus = require('./utils/streamChecker');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration
let STREAM_URL = process.env.STREAM_URL || 'http://stream.zeno.fm/f3wvbbqmdg8uv';
// Default stream (placeholder) or env variable

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Admin Authentication Middleware
const auth = (req, res, next) => {
    const user = basicAuth(req);
    const adminUser = process.env.ADMIN_USER || 'admin';
    const adminPass = process.env.ADMIN_PASS || 'password';

    if (!user || user.name !== adminUser || user.pass !== adminPass) {
        res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
        return res.status(401).send('Authentication required.');
    }
    next();
};

// Routes

// 1. Home Page (Radio Player)
app.get('/', async (req, res) => {
    const isLive = await checkStreamStatus(STREAM_URL);
    res.render('index', {
        title: 'Radio Live',
        streamUrl: STREAM_URL,
        isLive: isLive
    });
});

// 2. Stream Status Endpoint (API)
app.get('/stream-status', async (req, res) => {
    const isLive = await checkStreamStatus(STREAM_URL);
    if (isLive) {
        res.json({ status: 'online', url: STREAM_URL });
    } else {
        // Return local playlist if stream is down
        const playlist = [
            { title: 'Track 1', src: '/audio/track1.mp3' },
            { title: 'Track 2', src: '/audio/track2.mp3' }
        ];
        res.json({ status: 'offline', playlist: playlist });
    }
});

// 3. Prayer Times Page
app.get('/priere', (req, res) => {
    res.render('priere', { title: 'Heures de Prières' });
});

// 4. Admin Page
app.get('/admin', auth, (req, res) => {
    res.render('admin', { title: 'Administration', streamUrl: STREAM_URL });
});

app.post('/admin/update-stream', auth, (req, res) => {
    const { url } = req.body;
    if (url) {
        STREAM_URL = url;
    }
    res.redirect('/admin');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
