const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const session = require('express-session');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.use(
  session({
    secret: 'secretKey123',
    resave: false,
    saveUninitialized: true,
  })
);

// Admin credentials
const ADMIN = { username: 'Admin', password: 'jubu69x' };

// Helper functions
function loadStories() {
  if (!fs.existsSync('stories.json')) return [];
  return JSON.parse(fs.readFileSync('stories.json'));
}

function saveStories(stories) {
  fs.writeFileSync('stories.json', JSON.stringify(stories, null, 2));
}

// Routes
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.get('/admin', (req, res) => {
  if (req.session.admin)
    return res.sendFile(path.join(__dirname, 'upload.html'));
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN.username && password === ADMIN.password) {
    req.session.admin = true;
    return res.redirect('/admin');
  }
  res.send('<p>Invalid login. <a href="/admin">Try again</a></p>');
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin');
});
app.post('/upload', (req, res) => {
  if (!req.session.admin) return res.status(403).send('Not authorized');

  const { title, content, tags } = req.body; // include tags
  if (!title || !content) return res.send('Title and content required');

  const stories = loadStories();

  // Convert tags to an array if provided
  const tagArray = tags ? tags.split(',').map(t => t.trim().toLowerCase()) : [];

  stories.push({
    title,
    content,
    tags: tagArray,
    date: new Date().toLocaleString(),
  });

  saveStories(stories);
  res.redirect('/admin');
});

app.get('/stories', (req, res) => res.json(loadStories()));

// Start server
app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
