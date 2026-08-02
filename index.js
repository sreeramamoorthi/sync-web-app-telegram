require("dotenv").config();

const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;

if (!BOT_TOKEN) {
    console.log("❌ BOT_TOKEN not found");
    process.exit(1);
}

const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

console.log("🚀 Starting Bot...");

// Check Bot
async function testBot() {
    try {
        const response = await axios.get(`${TELEGRAM_API}/getMe`);
        console.log("✅ Bot Connected");
        console.log(response.data.result);
    } catch (error) {
        console.log(error.response?.data || error.message);
    }
}

testBot();

app.get("/", (req, res) => {
    res.send("Telegram Bot Running updated");
});

// Send Message API
app.post("/send-message", async (req, res) => {
    try {
        const { chatId, message } = req.body;

        const response = await axios.post(`${TELEGRAM_API}/sendMessage`, {
            chat_id: chatId,
            text: message
        });

        res.json(response.data);

    } catch (err) {
        res.status(500).json(err.response?.data || err.message);
    }
});

// Get Updates API
app.get("/updates", async (req, res) => {
    try {
        const response = await axios.get(`${TELEGRAM_API}/getUpdates`);
        res.json(response.data);
    } catch (err) {
        res.status(500).json(err.response?.data || err.message);
    }
});

// ----------------------
// AUTO REPLY (Polling)
// ----------------------

let lastUpdateId = 0;

async function pollTelegram() {

    try {

        const response = await axios.get(
            `${TELEGRAM_API}/getUpdates?offset=${lastUpdateId + 1}`
        );

        const updates = response.data.result;

        for (const update of updates) {

            lastUpdateId = update.update_id;

            if (!update.message) continue;

            const chatId = update.message.chat.id;
            const text = update.message.text || "";
            const firstName = update.message.from.first_name || "there";

            console.log("Message:", text);

            let reply = "";

            switch (text.toLowerCase()) {

                case "/start":
                    reply = "👋 Welcome to Sync Web App Bot";
                    break;

                case "/help":
                    reply = "Commands:\n/start\n/help\n/about";
                    break;

                case "/about":
                    reply = "This bot is built with Node.js + Express + Axios";
                    break;

                case "hello":
                case "hi":
                    reply = `Hello ${firstName} 👋`;
                    break;

                default:
                    reply = `You said: ${text}`;
            }

            await axios.post(`${TELEGRAM_API}/sendMessage`, {
                chat_id: chatId,
                text: reply
            });

        }

    } catch (err) {
        console.log(err.response?.data || err.message);
    }
}

setInterval(pollTelegram, 2000);

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});