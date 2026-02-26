const { StringSelectMenuBuilder, ActionRowBuilder, ContainerBuilder, ChannelType, MessageFlags, ButtonBuilder, ButtonStyle, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { saveRating } = require('../database');

const ticketCategories = {
    spanish: [
        { label: '🛠️ Soporte General', description: 'Asistencia y problemas generales', value: 'general_support_es' },
        { label: '❓ Dudas', description: 'Preguntas y consultas', value: 'questions_es' },
        { label: '📂 Otros', description: 'Otros asuntos', value: 'other_es' },
    ],
    english: [
        { label: '🛠️ General Support', description: 'General assistance and issues', value: 'general_support_en' },
        { label: '❓ Questions', description: 'Questions and inquiries', value: 'questions_en' },
        { label: '📂 Other', description: 'Other matters', value: 'other_en' },
    ],
};

const ticketTypes = {
    general_support_es: { emoji: '🛠️', name: 'Soporte General', category: 'Soporte' },
    questions_es: { emoji: '❓', name: 'Dudas', category: 'Dudas' },
    other_es: { emoji: '📂', name: 'Otros', category: 'Otros' },
    general_support_en: { emoji: '🛠️', name: 'General Support', category: 'Support' },
    questions_en: { emoji: '❓', name: 'Questions', category: 'Questions' },
    other_en: { emoji: '📂', name: 'Other', category: 'Other' },
};

// Función para generar transcript
async function generateTranscript(ticketChannel) {
    const messages = await ticketChannel.messages.fetch({ limit: 100 });
    const sortedMessages = messages.reverse();

    let transcript = `📋 TICKET TRANSCRIPT\n`;
    transcript += `Channel: ${ticketChannel.name}\n`;
    transcript += `Created: ${ticketChannel.createdAt.toLocaleString()}\n`;
    transcript += `═══════════════════════════════════════════════════════════════\n\n`;

    sortedMessages.forEach(msg => {
        transcript += `[${msg.createdAt.toLocaleString()}] ${msg.author.username}#${msg.author.discriminator}\n`;
        if (msg.content) {
            transcript += msg.content + '\n';
        }
        if (msg.attachments.size > 0) {
            transcript += `[Attachments: ${msg.attachments.size}]\n`;
        }
        transcript += '\n';
    });

    return transcript;
}

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        // Manejar selección de lenguaje
        if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_language') {
            const language = interaction.values[0];
            const isSpanish = language === 'spanish_support';

            const container = new ContainerBuilder()
                .setAccentColor(0x222222)
                .addTextDisplayComponents((textDisplay) =>
                    textDisplay.setContent(
                        isSpanish
                            ? '## Has seleccionado Español'
                            : '## You have selected English',
                    ),
                )
                .addSeparatorComponents((separator) => separator)
                .addTextDisplayComponents((textDisplay) =>
                    textDisplay.setContent(
                        isSpanish
                            ? '**Selecciona el tipo de ticket**\n┆ Elige la categoría que mejor se adapte a tu solicitud.\n\nNuestro equipo te atenderá lo antes posible.'
                            : '**Select the type of ticket**\n┆ Choose the category that best fits your request.\n\nOur team will assist you as soon as possible.',
                    ),
                )
                .addSeparatorComponents((separator) => separator)
                .addTextDisplayComponents((textDisplay) =>
                    textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'),
                );

            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId(isSpanish ? 'ticket_category_es' : 'ticket_category_en')
                .setPlaceholder(
                    isSpanish
                        ? 'Selecciona una categoría de ticket'
                        : 'Select a ticket category',
                )
                .addOptions(isSpanish ? ticketCategories.spanish : ticketCategories.english);

            const actionRow = new ActionRowBuilder().addComponents(selectMenu);

            await interaction.reply({
                components: [container, actionRow],
                flags: MessageFlags.IsComponentsV2,
                ephemeral: true,
            });
        }

        // Manejar selección de categoría de ticket
        if (interaction.isStringSelectMenu() && (interaction.customId === 'ticket_category_es' || interaction.customId === 'ticket_category_en')) {
            const ticketType = interaction.values[0];
            const ticketInfo = ticketTypes[ticketType];
            const isSpanish = interaction.customId === 'ticket_category_es';

            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const guild = interaction.guild;
            const user = interaction.user;

            // Crear nombre del canal
            const ticketName = `ticket-${user.username.toLowerCase()}-${Date.now().toString().slice(-4)}`;

            try {
                // Crear canal privado para el ticket
                const ticketChannel = await guild.channels.create({
                    name: ticketName,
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

                // Crear container de bienvenida del ticket
                const welcomeContainer = new ContainerBuilder()
                    .setAccentColor(0x222222)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent(
                            isSpanish
                                ? `## ¡Bienvenido a tu ticket!`
                                : `## Welcome to your ticket!`,
                        ),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) =>
                        textDisplay.setContent(
                            isSpanish
                                ? `**Hola, ${user.username}!**\n┆ Tu ticket de \`${ticketInfo.name}\` ha sido creado correctamente.\n\n**Por favor describe tu problema:**\n┆ Sé lo más específico posible para que nuestro equipo pueda ayudarte rápidamente.\n\n**Lenguaje:**\n┆ <@&1475974662327504978>\n\nNuestro equipo te atenderá lo antes posible.`
                                : `**Hello, ${user.username}!**\n┆ Your \`${ticketInfo.name}\` ticket has been created successfully.\n\n**Please describe your issue:**\n┆ Be as specific as possible so our team can help you quickly.\n\n**Language:**\n┆ <@&1475974634578116783>\n\nOur team will assist you as soon as possible.`,
                        ),
                    )
                    .addSeparatorComponents((separator) => separator)
                    .addTextDisplayComponents((textDisplay) => textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'));

                // Crear botón de cerrar ticket
                const closeButton = new ActionRowBuilder().addComponents(
                    {
                        type: 2,
                        customId: 'close_ticket',
                        label: isSpanish ? 'Cerrar Ticket' : 'Close Ticket',
                        style: ButtonStyle.Secondary,
                    },
                );

                const closeBtn = new ButtonBuilder()
                    .setCustomId('close_ticket')
                    .setLabel(isSpanish ? 'Cerrar Ticket' : 'Close Ticket')
                    .setStyle(ButtonStyle.Secondary)

                const btnRow = new ActionRowBuilder().addComponents(closeBtn);

                await ticketChannel.send({
                    components: [welcomeContainer, btnRow],
                    flags: MessageFlags.IsComponentsV2,
                });

                await interaction.editReply({
                    content: isSpanish
                        ? `✅ Tu ticket ha sido creado en ${ticketChannel}`
                        : `✅ Your ticket has been created in ${ticketChannel}`,
                    components: [],
                });
            } catch (error) {
                console.error('Error creating ticket:', error);
                await interaction.editReply({
                    content: isSpanish
                        ? '❌ Hubo un error al crear tu ticket. Por favor intenta de nuevo.'
                        : '❌ There was an error creating your ticket. Please try again.',
                    components: [],
                });
            }
        }

        // Manejar botón de cerrar ticket
        if (interaction.isButton() && interaction.customId === 'close_ticket') {
            const isSpanish = interaction.channel.name.includes('-') ? true : false;

            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const ticketChannel = interaction.channel;


            try {
                // Obtener el ID del usuario del nombre del canal
                const ticketAuthor = interaction.user; // El que cierra el ticket es el que lo creó

                // Generar transcript
                const transcript = await generateTranscript(ticketChannel);

                // Crear archivo de transcript
                const transcriptFile = new AttachmentBuilder(
                    Buffer.from(transcript),
                    { name: `transcript-${ticketChannel.name}.txt` }
                );

                // Enviar transcript al canal especificado en .env
                const transcriptChannel = await interaction.guild.channels.fetch(process.env.TRANSCRIPT_CHANNEL_ID);
                if (transcriptChannel) {
                    const transcriptEmbed = new EmbedBuilder()
                        .setColor(0x2e2e2e)
                        .setTitle(isSpanish ? `📋 Transcript - ${ticketChannel.name}` : `📋 Transcript - ${ticketChannel.name}`)
                        .setDescription(isSpanish
                            ? `**Ticket cerrado por:** ${ticketAuthor.username}\n**Tipo:** ${ticketChannel.name}\n**Fecha:** ${new Date().toLocaleString()}`
                            : `**Ticket closed by:** ${ticketAuthor.username}\n**Type:** ${ticketChannel.name}\n**Date:** ${new Date().toLocaleString()}`
                        );

                    await transcriptChannel.send({
                        embeds: [transcriptEmbed],
                        files: [transcriptFile],
                    });
                }

                // Enviar DM al usuario con transcript y opción de calificación
                const ratingEmbed = new EmbedBuilder()
                    .setColor(0x222222)
                    .setTitle(isSpanish ? '⭐ Califica tu experiencia' : '⭐ Rate your experience')
                    .setDescription(isSpanish
                        ? '**¿Cómo fue tu experiencia con nuestro servicio de soporte?**\n\nSelecciona una calificación del 1 al 5.'
                        : '**How was your experience with our support service?**\n\nSelect a rating from 1 to 5.'
                    );

                const stars1 = new ButtonBuilder()
                    .setCustomId('rating_1')
                    .setLabel('1')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⭐');

                const stars2 = new ButtonBuilder()
                    .setCustomId('rating_2')
                    .setLabel('2')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⭐');

                const stars3 = new ButtonBuilder()
                    .setCustomId('rating_3')
                    .setLabel('3')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⭐');

                const stars4 = new ButtonBuilder()
                    .setCustomId('rating_4')
                    .setLabel('4')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⭐');

                const stars5 = new ButtonBuilder()
                    .setCustomId('rating_5')
                    .setLabel('5')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⭐');

                const ratingRow = new ActionRowBuilder().addComponents(stars1, stars2, stars3, stars4, stars5);

                try {
                    await ticketAuthor.send({
                        files: [transcriptFile],
                        embeds: [ratingEmbed],
                        components: [ratingRow],
                    });
                } catch (error) {
                    console.error('Could not send DM:', error);
                }

                // Enviar confirmación al usuario
                await interaction.editReply({
                    content: isSpanish ? '🔒 El ticket se cerrará en 2 segundos...' : '🔒 The ticket will close in 2 seconds...',
                    components: [],
                    embeds: [],
                });

                // Esperar 2 segundos y luego eliminar el canal
                setTimeout(async () => {
                    await ticketChannel.delete().catch(error => {
                        console.error('Error deleting ticket channel:', error);
                    });
                }, 2000);
            } catch (error) {
                console.error('Error closing ticket:', error);
                await interaction.editReply({
                    content: isSpanish
                        ? '❌ Hubo un error al cerrar el ticket.'
                        : '❌ There was an error closing the ticket.',
                    components: [],
                });
            }
        }

        // Manejar calificaciones
        if (interaction.isButton() && interaction.customId.startsWith('rating_')) {
            const rating = parseInt(interaction.customId.split('_')[1]);
            const user = interaction.user;
            const isSpanish = true; // Asumimos español por defecto, esto puede mejorarse

            try {
                // Guardar la calificación en la base de datos
                await saveRating(
                    user.id,
                    user.username,
                    `${Date.now()}`, // ID único del ticket
                    'support', // Tipo de ticket por defecto
                    rating,
                    isSpanish ? 'spanish' : 'english'
                );

                const ratingResponseEmbed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle(isSpanish ? '✅ Gracias por tu calificación' : '✅ Thank you for your rating')
                    .setDescription(isSpanish
                        ? `Has calificado nuestro servicio con **${rating}⭐**\n\nAgradecemos tu retroalimentación y esperamos mejorar cada día.`
                        : `You rated our service with **${rating}⭐**\n\nWe appreciate your feedback and hope to improve every day.`
                    )
                    .setFooter({ text: '© 2025 Five Stars · Todos los derechos reservados.' });

                await interaction.update({
                    embeds: [ratingResponseEmbed],
                    components: [],
                });
            } catch (error) {
                console.error('Error guardando calificación:', error);
                await interaction.reply({
                    content: isSpanish
                        ? '❌ Error al guardar tu calificación.'
                        : '❌ Error saving your rating.',
                    ephemeral: true,
                });
            }
        }

        // Confirmar cierre de ticket
        if (interaction.isButton() && interaction.customId === 'confirm_close_ticket') {
            await interaction.deferReply({ ephemeral: true });

            const ticketChannel = interaction.channel;
            const isSpanish = ticketChannel.name.includes('-') ? true : false;

            // Dar tiempo para que se procese y luego eliminar el canal
            setTimeout(async () => {
                flags: MessageFlags.Ephemeral
                await ticketChannel.delete().catch(error => {
                    console.error('Error deleting ticket channel:', error);
                });
            }, 2000);

            await interaction.editReply({
                content: isSpanish ? '🔒 El ticket se cerrará en 2 segundos...' : '🔒 The ticket will close in 2 seconds...',
                components: [],
                embeds: [],
            });
        }

        // Cancelar cierre de ticket
        if (interaction.isButton() && interaction.customId === 'cancel_close_ticket') {
            await interaction.reply({
                content: interaction.channel.name.includes('-')
                    ? '✅ Se ha cancelado el cierre del ticket.'
                    : '✅ Ticket closure has been cancelled.',
                ephemeral: true,
            });
        }
    },
};
