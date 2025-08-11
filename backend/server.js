// backend/server.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const { bot } = require('../bot/bot'); // We’ll create this next

const app = express();
const PORT = process.env.PORT || 3000;
const STATUS_FILE = 'statusStore.json';

app.use(cors());
const path = require('path');
app.use('/miniapp', express.static(path.join(__dirname, '../miniapp')));
app.use(bodyParser.json());
console.log("Bot token is:", process.env.TELEGRAM_BOT_TOKEN);

// Helper to load statuses
// function loadStatuses() {
//   if (!fs.existsSync(STATUS_FILE)) return [];
//   try {
//     const data = fs.readFileSync(STATUS_FILE, 'utf-8');
//     const parsed = JSON.parse(data);
//     return Array.isArray(parsed) ? parsed : [];
//   } catch (err) {
//     console.error("Error reading status file:", err);
//     return [];
//   }
// }
function loadStatuses() {
  if (!fs.existsSync(STATUS_FILE)) {
    fs.writeFileSync(STATUS_FILE, JSON.stringify([]));
    return [];
  }
  try {
    const data = fs.readFileSync(STATUS_FILE, 'utf-8').trim();
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Corrupted JSON detected, resetting status file.");
    fs.writeFileSync(STATUS_FILE, JSON.stringify([]));
    return [];
  }
}


// Helper to save status
function saveStatus(statusObj) {
  const statuses = loadStatuses();
  statuses.unshift(statusObj); // add to the front
  fs.writeFileSync(STATUS_FILE, JSON.stringify(statuses.slice(0, 100), null, 2)); // Keep latest 100
}

// POST /status
app.post('/status', (req, res) => {
  const { userId, name, status } = req.body;

  if (!status || status.trim() === '') {
    return res.status(400).json({ message: 'Empty status not allowed.' });
  }

  const newStatus = {
    userId,
    name,
    status,
    timestamp: new Date().toISOString()
  };

  saveStatus(newStatus);

  // Send confirmation via Telegram bot
  bot.sendMessage(userId, `✅ Status received: "${status}"`);

  res.json({ message: 'Status posted successfully.' });
});

// GET /latest
app.get('/latest', (req, res) => {
  const statuses = loadStatuses();
  res.json(statuses.slice(0, 3));
});

// GET /mystatus/:userId
app.get('/mystatus/:userId', (req, res) => {
  const userId = req.params.userId;
  const statuses = loadStatuses().filter(s => s.userId == userId);
  res.json(statuses.slice(0, 3));
});
app.get('/favicon.ico', (req, res) => res.status(204));

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
