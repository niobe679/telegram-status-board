// bot/bot.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const TelegramBot = require('node-telegram-bot-api');

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// START command
// bot.onText(/\/start/, (msg) => {
//   const chatId = msg.chat.id;

//   //const _url = `https://example.com/miniapp/index.html?initData=${encodeURIComponent(JSON.stringify(msg.from))}`;
//   const url = 'https://a4cd1fcf458a.ngrok-free.app/miniapp/index.html?initData=${encodeURIComponent(JSON.stringify(msg.from))}';
//   bot.sendMessage(chatId, '👋 Welcome! Use the button below to post your status.', {
//     reply_markup: {
//       inline_keyboard: [[
//         { text: "📝 Open Mini App", url }
//       ]]
//     }
//   });
// });
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  // Extract only the fields we need
  const userData = {
    id: msg.from.id,
    first_name: msg.from.first_name || '',
    username: msg.from.username || '',
    language_code: msg.from.language_code || ''
  };

  // Encode clean JSON
  const initData = encodeURIComponent(JSON.stringify(userData));

  const url = `https://3bf31a25e781.ngrok-free.app/miniapp/index.html?initData=${initData}`;

  bot.sendMessage(chatId, '👋 Welcome! Use the button below to post your status.', {
    reply_markup: {
      inline_keyboard: [[
        { text: "📝 Open Mini App", url }
      ]]
    }
  });
});

// LATEST command
bot.onText(/\/latest/, async (msg) => {
  const chatId = msg.chat.id;

  const res = await fetch(`http://localhost:${process.env.PORT}/latest`);
  const data = await res.json();

  if (data.length === 0) return bot.sendMessage(chatId, "No statuses yet.");

if (!Array.isArray(data)) {
    console.error("Unexpected response from /latest:", data);
    return bot.sendMessage(chatId, "⚠️ Could not fetch latest statuses. Please try again later.");
}

if (data.length === 0) {
    return bot.sendMessage(chatId, "No statuses yet.");
}

const messages = data.map(s => `💬 ${s.name}: ${s.status}`).join('\n\n');
bot.sendMessage(chatId, messages);

});

// MYSTATUS command (Bonus)
bot.onText(/\/mystatus/, async (msg) => {
  const chatId = msg.chat.id;

  const res = await fetch(`http://localhost:${process.env.PORT}/mystatus/${chatId}`);
  const data = await res.json();

  if (data.length === 0) return bot.sendMessage(chatId, "You haven't posted any statuses yet.");

  const messages = data.map(s => `🧍You: ${s.status}`).join('\n\n');
  bot.sendMessage(chatId, messages);
});

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const helpMessage = `
🤖 *Status Bot Instructions*

Here’s how to use me:

/start – Welcome message + button to open the mini app  
/latest – Show the last 3 public statuses from *any user*  
/mystatus – Show *your* last 3 statuses  

📱 *Mini App*:  
1. Click "Open Mini App" from /start.  
2. Type what's on your mind and press "Post Status".  
3. Use "My Statuses" to see your posts, or "Latest" to see everyone’s.

💡 All statuses posted are public unless you view them in "My Statuses".
  `;
  bot.sendMessage(chatId, helpMessage, { parse_mode: "Markdown" });
});

module.exports = { bot };
