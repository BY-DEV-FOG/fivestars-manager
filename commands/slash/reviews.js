const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { getReviews } = require('../../database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reviews')
        .setDescription('Ver todas las reseñas de la base de datos (Solo Admins)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        // Verificar si el usuario es admin
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            await interaction.reply({
                content: '❌ Solo los administradores pueden usar este comando.',
                ephemeral: true,
            });
            return;
        }

        await interaction.deferReply();

        try {
            // Obtener todas las reseñas
            const reviews = await getReviews();

            if (reviews.length === 0) {
                const noReviewsEmbed = new EmbedBuilder()
                    .setColor(0xFF6B6B)
                    .setTitle('📭 No hay reseñas')
                    .setDescription('No hay reseñas registradas en la base de datos.')
                    .setFooter({ text: '© 2025 Five Stars' });

                return await interaction.editReply({
                    embeds: [noReviewsEmbed],
                });
            }

            // Crear embed principal
            const mainEmbed = new EmbedBuilder()
                .setColor(0x00FF88)
                .setTitle('⭐ Reseñas Registradas')
                .setDescription(`Total de reseñas: **${reviews.length}**`)
                .setFooter({ text: '© 2025 Five Stars' })
                .setTimestamp();

            // Estructura de campos por página (máximo 25 campos)
            const fieldsPerPage = 5;
            const pages = Math.ceil(reviews.length / fieldsPerPage);

            // Crear embeds para cada página
            const embeds = [];

            for (let page = 0; page < pages; page++) {
                const pageEmbed = new EmbedBuilder()
                    .setColor(0x00FF88)
                    .setTitle(`⭐ Reseñas (Página ${page + 1}/${pages})`)
                    .setFooter({ text: '© 2025 Five Stars' });

                const startIdx = page * fieldsPerPage;
                const endIdx = Math.min((page + 1) * fieldsPerPage, reviews.length);

                for (let i = startIdx; i < endIdx; i++) {
                    const review = reviews[i];
                    const status = review.isAssigned ? `✅ Asignada a <@${review.assignedTo}>` : '❌ Disponible';

                    const fieldValue = `**ID:** \`${review._id}\`\n**Autor:** ${review.username}\n**URL:** ${review.url}\n**Comentario:** ${review.comment.substring(0, 100)}${review.comment.length > 100 ? '...' : ''}\n**Estado:** ${status}`;

                    pageEmbed.addFields({
                        name: `Reseña ${i + 1}`,
                        value: fieldValue,
                        inline: false,
                    });
                }

                embeds.push(pageEmbed);
            }

            // Enviar primer embed
            await interaction.editReply({
                embeds: [embeds[0]],
            });

            // Si hay más páginas, enviar las demás
            if (embeds.length > 1) {
                for (let i = 1; i < embeds.length; i++) {
                    await interaction.followUp({
                        embeds: [embeds[i]],
                    });
                }
            }

        } catch (error) {
            console.error('Error obteniendo reseñas:', error);
            await interaction.editReply({
                content: '❌ Hubo un error al obtener las reseñas.',
            });
        }
    },
};
