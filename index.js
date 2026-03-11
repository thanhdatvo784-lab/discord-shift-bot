require("dotenv").config();
const { Client, GatewayIntentBits, Events } = require("discord.js");
const mongoose = require("mongoose");
const fs = require("fs");

process.on("unhandledRejection", console.error);
process.on("uncaughtException", console.error);

const createShift = require("./createShift");
const shiftReminder = require("./events/shiftReminder");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers
    ]
});

// LOAD COMMANDS
client.commands = new Map();

const commandFiles = fs.readdirSync("./commands").filter(file => file.endsWith(".js"));

console.log(`Đang load ${commandFiles.length} commands...`);

for (const file of commandFiles) {

    const command = require(`./commands/${file}`);

    client.commands.set(command.data.name, command);

}

// CONNECT DATABASE
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB đã kết nối");
    })
    .catch(err => {
        console.error("MongoDB lỗi:", err);
    });

// LOAD EVENTS
const eventFiles = fs.readdirSync("./events").filter(file => file.endsWith(".js"));

console.log(`Đang load ${eventFiles.length} events...`);

for (const file of eventFiles) {

    const event = require(`./events/${file}`);

    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }

}

// BOT READY
client.once(Events.ClientReady, () => {

    console.log(`Bot đã online: ${client.user.tag}`);
    console.log(client.commands);
    createShift(client);

    shiftReminder(client);

});

client.login(process.env.TOKEN).catch(console.error);