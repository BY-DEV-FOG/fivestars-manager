const { Client, GatewayIntentBits, } = require('discord.js');
const eventHandler = require('./handlers/eventHandler');
const commandHandler = require('./handlers/commandHandler');
const { connectDatabase } = require('./database');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences,
    ],
});


eventHandler(client);
commandHandler(client);

connectDatabase().then(() => {
    client.login(process.env.TOKEN);
}).catch((error) => {
    console.error('No se pudo conectar a la base de datos:', error);
    process.exit(1);
});