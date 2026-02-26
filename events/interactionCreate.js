const { ContainerBuilder, StringSelectMenuBuilder, ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { saveReview } = require('../database');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        // Manejar slash commands
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.slashCommands.get(interaction.commandName);

            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error('Error ejecutando slash command:', error);
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ content: 'Hubo un error al ejecutar este comando!', ephemeral: true });
                } else {
                    await interaction.reply({ content: 'Hubo un error al ejecutar este comando!', ephemeral: true });
                }
            }
        }

        // Manejar envío del modal de reseña
        if (interaction.isModalSubmit() && interaction.customId === 'review_modal') {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            try {
                const url = interaction.fields.getTextInputValue('review_url');
                const comment = interaction.fields.getTextInputValue('review_comment');
                const extra = interaction.fields.getTextInputValue('review_extra') || '';

                // Guardar la reseña en la base de datos
                const review = await saveReview(
                    interaction.user.id,
                    interaction.user.username,
                    url,
                    comment,
                    extra
                );

                // Crear embed de confirmación
                const confirmEmbed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle('✅ Reseña Guardada')
                    .setDescription('Tu reseña ha sido guardada correctamente en la base de datos.')
                    .addFields(
                        { name: 'URL', value: url, inline: false },
                        { name: 'Comentario', value: comment, inline: false },
                        { name: 'Extra', value: extra || 'N/A', inline: false }
                    )
                    .setFooter({ text: `ID: ${review._id}` })
                    .setTimestamp();

                await interaction.editReply({
                    embeds: [confirmEmbed],
                });
            } catch (error) {
                console.error('Error guardando reseña:', error);
                await interaction.editReply({
                    content: '❌ Hubo un error al guardar la reseña. Por favor intenta de nuevo.',
                });
            }
        }

    }
}
