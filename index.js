const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");

const TOKEN = process.env.TOKEN;
const FIREBASE = "https://dddd-1e5f1-default-rtdb.asia-southeast1.firebasedatabase.app/lux.json";
const FIREBASE = "https://dddd-1e5f1-default-rtdb.asia-southeast1.firebasedatabase.app/mode.json";
const FIREBASE = "https://dddd-1e5f1-default-rtdb.asia-southeast1.firebasedatabase.app/relay.json";
const FIREBASE = "https://dddd-1e5f1-default-rtdb.asia-southeast1.firebasedatabase.app/alert.json";
const CHANNEL_ID = "1440872562656808980";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.on("ready", () => {
  console.log(`Bot logged in as ${client.user.tag}`);
  autoLoop();
  alertLoop();
});

// =======================
// LỆNH USER
// =======================

// đổi mode AUTO
client.on("messageCreate", async (msg) => {
  if (msg.author.bot) return;

  if (msg.content === "!auto") {
    await axios.put(`${FIREBASE}/mode.json`, "auto");
    msg.reply("🌿 Đã bật chế độ AUTO (điều khiển theo lux).");
  }

  if (msg.content === "!on") {
    await axios.put(`${FIREBASE}/mode.json`, "on");
    await axios.put(`${FIREBASE}/relay.json`, "on");
    msg.reply("💡 Đèn đã bật (chế độ ON cưỡng bức).");
  }

  if (msg.content === "!off") {
    await axios.put(`${FIREBASE}/mode.json`, "off");
    await axios.put(`${FIREBASE}/relay.json`, "off");
    msg.reply("💤 Đèn đã tắt (chế độ OFF cưỡng bức).");
  }

  if (msg.content === "!lux") {
    const res = await axios.get(`${FIREBASE}/lux.json`);
    msg.reply(`🔆 Lux hiện tại: **${res.data}**`);
  }
});


// =======================
// AUTO MODE LOOP
// =======================
async function autoLoop() {
  setInterval(async () => {
    try {
      const mode = (await axios.get(`${FIREBASE}/mode.json`)).data;
      if (mode !== "auto") return;

      const lux = (await axios.get(`${FIREBASE}/lux.json`)).data;

      if (lux < 130) {
        await axios.put(`${FIREBASE}/relay.json`, "on");
      } else {
        await axios.put(`${FIREBASE}/relay.json`, "off");
      }

    } catch (e) {
      console.log("Auto loop error:", e);
    }
  }, 5000); // 5 giây kiểm tra 1 lần
}


// =======================
// ALERT LOOP
// =======================
async function alertLoop() {
  setInterval(async () => {
    try {
      const lux = (await axios.get(`${FIREBASE}/lux.json`)).data;
      const sent = (await axios.get(`${FIREBASE}/alert_sent.json`)).data;

      if (lux < 100 && sent !== true) {
        const channel = await client.channels.fetch(CHANNEL_ID);
        channel.send(`⚠️ **Cảnh báo:** Lux chỉ còn **${lux}**! Cây đang thiếu sáng nặng!`);
        
        await axios.put(`${FIREBASE}/alert_sent.json`, true); // tránh gửi nhiều
      }

      if (lux >= 100 && sent === true) {
        // reset để có thể gửi lại khi xuống thấp lần nữa
        await axios.put(`${FIREBASE}/alert_sent.json`, false);
      }

    } catch (e) {
      console.log("Alert loop error:", e);
    }
  }, 5000);  // 5 giây 1 lần
}

client.login(TOKEN);
