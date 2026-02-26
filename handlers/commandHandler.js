// handler de comandos
const fs = require('fs');
const path = require('path');

module.exports = (client) => {
    // Cargar slash commands
    const slashCommandsPath = path.join(__dirname, '../commands/slash');
    const slashCommandFiles = fs.readdirSync(slashCommandsPath).filter(file => file.endsWith('.js'));

    const slashCommands = [];
    client.slashCommands = new Map();

    for (const file of slashCommandFiles) {
        const filePath = path.join(slashCommandsPath, file);
        const command = require(filePath);

        if (command.data && command.execute) {
            slashCommands.push(command.data.toJSON());
            client.slashCommands.set(command.data.name, command);
        }
    }

    // Cargar prefix commands
    const prefixCommandsPath = path.join(__dirname, '../commands/prefix');
    const prefixCommandFiles = fs.readdirSync(prefixCommandsPath).filter(file => file.endsWith('.js'));

    client.prefixCommands = new Map();

    for (const file of prefixCommandFiles) {
        const filePath = path.join(prefixCommandsPath, file);
        const command = require(filePath);

        if (command.name && command.execute) {
            client.prefixCommands.set(command.name, command);
            if (command.aliases) {
                command.aliases.forEach(alias => {
                    client.prefixCommands.set(alias, command);
                });
            }
        }
    }

    // Guardar comandos en el cliente para registrarlos luego
    client.slashCommandsData = slashCommands;
    console.log(`Cargados ${slashCommands.length} slash command(s) y ${client.prefixCommands.size} prefix command(s).`);
}