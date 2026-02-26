const { SlashCommandBuilder } = require('@discordjs/builders');
const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, PermissionFlagsBits } = require('discord.js');
const { saveReview } = require('../../database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('add-review')
        .setDescription('Agrega una nueva reseña a la base de datos (Solo Admins)')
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

        // Crear el modal
        const modal = new ModalBuilder()
            .setCustomId('review_modal')
            .setTitle('Agregar Nueva Reseña');

        // Campo URL
        const urlInput = new TextInputBuilder()
            .setCustomId('review_url')
            .setLabel('URL')
            .setPlaceholder('https://ejemplo.com')
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        // Campo Comentario
        const commentInput = new TextInputBuilder()
            .setCustomId('review_comment')
            .setLabel('Comentario')
            .setPlaceholder('Escribe tu comentario aquí...')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        // Campo Extra
        const extraInput = new TextInputBuilder()
            .setCustomId('review_extra')
            .setLabel('Extra')
            .setPlaceholder('Información adicional (opcional)')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(false);

        // Agregar inputs al modal
        const row1 = new ActionRowBuilder().addComponents(urlInput);
        const row2 = new ActionRowBuilder().addComponents(commentInput);
        const row3 = new ActionRowBuilder().addComponents(extraInput);

        modal.addComponents(row1, row2, row3);

        // Mostrar el modal
        await interaction.showModal(modal);
    },
};