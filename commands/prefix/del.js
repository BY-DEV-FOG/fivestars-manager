const { PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { deleteReview } = require('../../database');

module.exports = {
    name: 'del',
    aliases: ['delete', 'remove'],
    async execute(message, args) {
        // Verificar si el usuario es admin
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply({
                content: '❌ Solo los administradores pueden usar este comando.',
            });
        }

        // Verificar si se proporcionó un ID
        if (!args.length) {
            return message.reply({
                content: '❌ Debes proporcionar el ID de la reseña a eliminar.\n**Uso:** `!del <ID_DE_LA_RESEÑA>`',
            });
        }

        const reviewId = args[0];

        try {
            // Eliminar la reseña
            const deletedReview = await deleteReview(reviewId);

            // Crear embed de confirmación
            const confirmEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('✅ Reseña Eliminada')
                .setDescription('La reseña ha sido eliminada correctamente de la base de datos.')
                .addFields(
                    { name: 'ID eliminado', value: reviewId, inline: false },
                    { name: 'Autor original', value: deletedReview.username, inline: false },
                    { name: 'Eliminado por', value: message.author.username, inline: false }
                )
                .setFooter({ text: `© 2025 Five Stars` })
                .setTimestamp();

            await message.reply({
                embeds: [confirmEmbed],
            });

        } catch (error) {
            console.error('Error eliminando reseña:', error);

            if (error.message === 'Reseña no encontrada') {
                return message.reply({
                    content: `❌ No se encontró ninguna reseña con el ID: \`${reviewId}\``,
                });
            }

            await message.reply({
                content: '❌ Hubo un error al eliminar la reseña. Por favor intenta de nuevo.',
            });
        }
    },
};
