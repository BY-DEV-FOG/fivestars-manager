const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ContainerBuilder, ButtonBuilder, ActionRowBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('request-panel')
        .setDescription('Crea un panel para solicitar reseñas de Five Stars')
        .addChannelOption(option =>
            option.setName('canal')
                .setDescription('Canal donde se enviará el panel de solicitud de reseñas')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const canal = interaction.options.getChannel('canal');

        const container = new ContainerBuilder()
            .setAccentColor(0x222222)
            .addTextDisplayComponents((textDisplay) =>
                textDisplay.setContent(
                    '## <:request:1475977555604668487>・Solicitar Reseña',
                ),
            )
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((textDisplay) => textDisplay.setContent('Para solicitar una **reseña**, haz clic en el **botón** de abajo y sigue las instrucciones.\n\nEl equipo de **Five Stars** revisará tu solicitud y se pondrá en contacto contigo lo antes posible.'))
            .addSeparatorComponents((separator) => separator)
            .addTextDisplayComponents((textDisplay) => textDisplay.setContent('-# © 2025 Five Stars · Todos los derechos reservados.'))

        const button = new ButtonBuilder()
            .setCustomId('request_review')
            .setLabel('Solicitar Reseña')
            .setStyle('Secondary');

        const actionRow = new ActionRowBuilder()
            .addComponents(button);

        await canal.send({
            components: [container, actionRow],
            flags: MessageFlags.IsComponentsV2,
        });
        await interaction.reply({ content: 'Panel de solicitud de reseñas creado correctamente!', ephemeral: true });
    },
};