// comando /clear
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Elimina un número específico de mensajes en el canal.')
        .addIntegerOption(option =>
            option.setName('cantidad')
                .setDescription('Número de mensajes a eliminar (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
    async execute(interaction) {
        const cantidad = interaction.options.getInteger('cantidad');

        try {
            const mensajesEliminados = await interaction.channel.bulkDelete(cantidad, true);
            const embed = new EmbedBuilder()
                .setTitle('Mensajes Eliminados')
                .setDescription(`Se han eliminado ${mensajesEliminados.size} mensaje(s) en este canal.`)
                .setColor(0xFF0000)
                .setTimestamp();
            await interaction.reply({ embeds: [embed], ephemeral: true });
        }
        catch (error) {
            console.error('Error al eliminar mensajes:', error);
            await interaction.reply({ content: 'Hubo un error al intentar eliminar los mensajes. Asegúrate de que los mensajes no tengan más de 14 días de antigüedad.', ephemeral: true });
        }
    }
}