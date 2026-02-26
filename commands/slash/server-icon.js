const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server-icon')
        .setDescription('Muestra el ícono del servidor')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const serverIconUrl = interaction.guild.iconURL({ size: 1024, dynamic: true });

        if (serverIconUrl) {
            const embed = new EmbedBuilder()
                .setTitle(`Ícono del Servidor: ${interaction.guild.name}`)
                .setImage(serverIconUrl)
                .setColor(0x222222)
                .setFooter({ text: '© 2025 Five Stars · Todos los derechos reservados.' });
            await interaction.reply({ embeds: [embed] });
        } else {
            await interaction.reply({ content: 'Este servidor no tiene un ícono establecido.', ephemeral: true });
        }
    },
};