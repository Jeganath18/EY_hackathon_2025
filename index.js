const TelegramBot = require("node-telegram-bot-api");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

// Initialize Gemini API
// Correct
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Initialize Telegram bot
const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, { polling: true });


// Create Gemini model instance
const model = genAI.getGenerativeModel({ model: "gemini-pro" });



bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const greeting = "👋 Hi! I'm Anjali, your personal AI assistant.\n\nAsk me anything, and I'll do my best to help you out!";
  
  bot.sendMessage(chatId, greeting);
});
// Handle incoming messages
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const userMessage = msg.text?.trim();

  // Ignore any message that is empty or starts with a "/"
  if (!userMessage || userMessage.startsWith('/')) return;

  try {
    // Call Gemini with only the current message (no history)
    const result = await model.generateContent(userMessage);

    // Extract the reply
    const reply = result.response.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      await bot.sendMessage(chatId, "⚠️ Gemini didn't return a response.");
      return;
    }

    // Send the reply to the user
    await bot.sendMessage(chatId, reply);
  } catch (err) {
    console.error("Gemini Error:", err?.response?.data || err.message);
    await bot.sendMessage(chatId, "⚠️ Gemini API error occurred. Please try again.");
  }
});

console.log("Anjali bot is running...");
