const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const Shift = require("../models/Shift");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("shift-add")
        .setDescription("Thêm người vào ca trực")
        .addUserOption(option =>
            option.setName("user")
                .setDescription("Người cần thêm")
                .setRequired(true))
        .addStringOption(option =>
            option.setName("ca")
                .setDescription("Ca trực")
                .setRequired(true)
                .addChoices(
                    { name: "08:00", value: "08" },
                    { name: "10:00", value: "10" },
                    { name: "12:00", value: "12" },
                    { name: "14:00", value: "14" },
                    { name: "16:00", value: "16" },
                    { name: "18:00", value: "18" },
                    { name: "20:00", value: "20" }
                ))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {

        const user = interaction.options.getUser("user");
        const shiftId = interaction.options.getString("ca");

        const shift = await Shift.findOne({ shiftId });

        if (!shift) return interaction.reply("Ca không tồn tại.");

        if (shift.users.includes(user.id)) {
            return interaction.reply("Người này đã có trong ca.");
        }

        shift.users.push(user.id);
        await shift.save();

        await interaction.reply(`Đã thêm ${user} vào ca ${shiftId}:00`);
    }
};