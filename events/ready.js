// evento ready.js
const { ActivityType, REST, Routes } = require('discord.js');

module.exports = {
    name: 'clientReady',
    once: true,
    async execute(client) {
        console.log(`Bot ${client.user.tag} está online!`);

        const totalMiembros = client.guilds.cache.reduce(
            (total, guild) => total + guild.memberCount,
            0
        );

        client.user.setPresence({
            activities: [{ name: `${totalMiembros} users`, type: ActivityType.Listening }],
            status: 'online',
        });

        // Registrar slash commands en cada servidor
        if (client.slashCommandsData && client.slashCommandsData.length > 0) {
            const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

            try {
                for (const guild of client.guilds.cache.values()) {
                    console.log(`Registrando ${client.slashCommandsData.length} comando(s) en ${guild.name}...`);

                    await rest.put(
                        Routes.applicationGuildCommands(client.application.id, guild.id),
                        { body: client.slashCommandsData }
                    );

                    console.log(`✓ Comandos registrados en ${guild.name}`);
                }
            } catch (error) {
                console.error('Error registrando comandos por servidor:', error);
            }
        }
    }
}