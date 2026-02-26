const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ContainerBuilder, StringSelectMenuBuilder, ActionRowBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-panel')
        .setDescription('Crea un panel de tickets')
        .addChannelOption(option =>
            option.setName('canal')
                .setDescription('Canal donde se enviará el panel de tickets')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const canal = interaction.options.getChannel('canal');

        const container = new ContainerBuilder()
            .setAccentColor(0x222222)
            .addTextDisplayComponents((textDisplay) =>
                textDisplay.setContent(
                    '## <:support:1475969603896217620>・Sistema de Soporte / Support System',
                ),
            )
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((textDisplay) => textDisplay.setContent('**Español**\n- Selecciona tu idioma preferido para continuar.\n\nEl uso incorrecto del sistema de soporte puede resultar en sanciones.\n\n**English**\n- Select your preferred language to continue.\n\nMisuse of the support system may result in sanctions.'))
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((textDisplay) => textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'))

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('ticket_language')
            .setPlaceholder('Selecciona tu idioma / Select your language')
            .addOptions([
                {
                    label: 'Español',
                    description: 'Selecciona esta opción para continuar en español.',
                    value: 'spanish_support',
                },
                {
                    label: 'English',
                    description: 'Select this option to continue in English.',
                    value: 'english_support',
                },
            ]);

        const actionRow = new ActionRowBuilder()
            .addComponents(selectMenu);

        await canal.send({
            components: [container, actionRow],
            flags: MessageFlags.IsComponentsV2,
        });
        await interaction.reply({ content: 'Panel de tickets creado correctamente!', ephemeral: true });
    },
};