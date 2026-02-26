const { StringSelectMenuBuilder, ActionRowBuilder, ContainerBuilder, ChannelType, MessageFlags, ButtonBuilder, ButtonStyle, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { getUnassignedReview, assignReview, releaseReview } = require('../database');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        // Manejar el botón de solicitud de reseña
        if (interaction.isButton() && interaction.customId === 'request_review') {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const guild = interaction.guild;
            const user = interaction.user;

            try {
                // Crear nombre del canal
                const channelName = `review-${user.username.toLowerCase()}-${Date.now().toString().slice(-4)}`;

                // Crear canal privado para la solicitud
                const reviewChannel = await guild.channels.create({
                    name: channelName,
                    type: ChannelType.GuildText,
                    parent: process.env.TICKET_CATEGORY_ID,
                    permissionOverwrites: [
                        {
                            id: guild.id,
                            deny: ['ViewChannel'],
                        },
                        {
                            id: user.id,
                            allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
                        },
                    ],
                });

                // Crear botones para el mensaje de bienvenida
                const contactButton = new ButtonBuilder()
                    .setCustomId('review-request')
                    .setLabel('Solicitar Reseña')
                    .setStyle(ButtonStyle.Secondary);

                const closeButton = new ButtonBuilder()
                    .setCustomId('close_review')
                    .setLabel('Cancelar Solicitud')
                    .setStyle(ButtonStyle.Secondary);

                const buttonRow = new ActionRowBuilder().addComponents(closeButton, contactButton);

                // Crear container de bienvenida
                const welcomeContainer = new ContainerBuilder()
                    .setAccentColor(0x222222)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent('## ¡Bienvenido a tu solicitud de reseña!'),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent(
                            `**Hola, ${user.username}!**\n┆ Tu solicitud de reseña ha sido creada correctamente.\n\n**¿Qué hacer ahora?**\n┆ Presiona el botón "Solicitar Reseña" para obtener una reseña.\n┆ Una vez la hayas completado, manda el link de la reseña hecha.\n\nGracias por tu confianza.`
                        ),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) => textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'));

                await reviewChannel.send({
                    components: [welcomeContainer, buttonRow],
                    flags: MessageFlags.IsComponentsV2,
                });

                await interaction.editReply({
                    content: `✅ Tu solicitud ha sido creada en ${reviewChannel}`,
                    components: [],
                });
            } catch (error) {
                console.error('Error creating review channel:', error);
                await interaction.editReply({
                    content: '❌ Hubo un error al crear tu solicitud. Por favor intenta de nuevo.',
                    components: [],
                });
            }
        }

        // Manejar botón de contactar equipo
        if (interaction.isButton() && interaction.customId === 'contact_team') {
            await interaction.reply({
                content: '<@&1442494933326889031> ¡El usuario ha solicitado una reseña',
                ephemeral: true,
            });
        }

        // Manejar botón de solicitar reseña
        if (interaction.isButton() && interaction.customId === 'review-request') {
            try {
                // Obtener una reseña sin asignar
                const review = await getUnassignedReview();

                if (!review) {
                    // Si no hay reseñas disponibles
                    const noReviewsContainer = new ContainerBuilder()
                        .setAccentColor(0xFF6B6B)
                        .addTextDisplayComponents((textDisplay) =>
                            textDisplay.setContent('## 📭 No hay reseñas disponibles'),
                        )
                        .addSeparatorComponents((separator) => separator)
                        .addTextDisplayComponents((textDisplay) =>
                            textDisplay.setContent(
                                '**Lo sentimos**, no hay reseñas registradas en este momento.\n┆ Por favor intenta más tarde o contacta al equipo de soporte.'
                            ),
                        )
                        .addSeparatorComponents((separator) => separator)
                        .addTextDisplayComponents((textDisplay) => textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'));

                    await interaction.reply({
                        components: [noReviewsContainer],
                        flags: MessageFlags.IsComponentsV2,
                    });
                    return;
                }

                // Asignar la reseña al usuario actual
                const assignedReview = await assignReview(review._id, interaction.user.id);

                // Crear botón para liberar la reseña
                const releaseButton = new ButtonBuilder()
                    .setCustomId(`release_review_${assignedReview._id}`)
                    .setLabel('Liberar Reseña')
                    .setStyle(ButtonStyle.Secondary);

                const releaseRow = new ActionRowBuilder().addComponents(releaseButton);

                // Crear container con la reseña asignada
                const reviewContainer = new ContainerBuilder()
                    .setAccentColor(0x00FF88)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent(`## ⭐ Reseña asignada a ${assignedReview.username}`),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent(
                            `**ID:** \`${assignedReview._id}\`\n\n**URL:** ${assignedReview.url}\n\n**Comentario de la reseña:**\n${assignedReview.comment}\n\n${assignedReview.extra ? `**Informacion adicional:**\n${assignedReview.extra}` : ''}`
                        ),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) => textDisplay.setContent(`-# © 2025 Five Stars · Todos los derechos reservados.`));

                await interaction.reply({
                    components: [reviewContainer, releaseRow],
                    flags: MessageFlags.IsComponentsV2,
                });

            } catch (error) {
                console.error('Error fetching reviews:', error);
                await interaction.reply({
                    content: '❌ Hubo un error al obtener las reseñas.',
                    ephemeral: true,
                });
            }
        }

        // Manejar botón de liberar reseña
        if (interaction.isButton() && interaction.customId.startsWith('release_review_')) {
            await interaction.deferUpdate();

            try {
                const reviewId = interaction.customId.replace('release_review_', '');

                // Liberar la reseña
                await releaseReview(reviewId);

                const releaseContainer = new ContainerBuilder()
                    .setAccentColor(0xFFB347)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent('## 🔓 Reseña Liberada'),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent(
                            '**Esta reseña ha sido liberada.**\n┆ Otros usuarios podrán solicitar esta reseña ahora.\n\nGracias por tu tiempo.'
                        ),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) => textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'));

                await interaction.message.edit({
                    components: [releaseContainer],
                    flags: MessageFlags.IsComponentsV2,
                });
            } catch (error) {
                console.error('Error releasing review:', error);
                await interaction.reply({
                    content: '❌ Hubo un error al liberar la reseña.',
                    ephemeral: true,
                });
            }
        }

        // Manejar botón de cerrar solicitud
        if (interaction.isButton() && interaction.customId === 'close_review') {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const reviewChannel = interaction.channel;

            try {
                await interaction.editReply({
                    content: '🔒 La solicitud se cerrará en 2 segundos...',
                    components: [],
                });

                setTimeout(async () => {
                    await reviewChannel.delete().catch(error => {
                        console.error('Error deleting review channel:', error);
                    });
                }, 2000);
            } catch (error) {
                console.error('Error closing review:', error);
                await interaction.editReply({
                    content: '❌ Hubo un error al cerrar la solicitud.',
                    components: [],
                });
            }
        }
    },
};