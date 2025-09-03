const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, 'data');
const usersFile = path.join(dataDir, 'users.json');
const productsFile = path.join(dataDir, 'products.json');

function load(file, fallback) {
  if (!fs.existsSync(file)) {
    return fallback;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

let users = load(usersFile, []);
let products = load(productsFile, []);
const sessions = {};

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ error: 'User exists' });
  }
  const hash = await bcrypt.hash(password, 10);
  users.push({ username, password: hash });
  save(usersFile, users);
  res.json({ status: 'ok' });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = Math.random().toString(36).slice(2);
  sessions[token] = username;
  res.json({ token });
});

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ error: 'No token' });
  }
  const token = header.split(' ')[1];
  if (!sessions[token]) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  req.user = sessions[token];
  next();
}

app.get('/product/:barcode', auth, (req, res) => {
  const product = products.find(
    p => p.barcode === req.params.barcode && p.approved,
  );
  if (!product) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json(product);
});

app.post('/product', auth, (req, res) => {
  const { barcode, name, price, photo, store } = req.body;
  if (!barcode || !price || !store) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const product = {
    barcode,
    name: name || '',
    price,
    photo: photo || '',
    store,
    approved: false,
    submittedBy: req.user,
  };
  products.push(product);
  save(productsFile, products);
  res.json({ status: 'pending' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
