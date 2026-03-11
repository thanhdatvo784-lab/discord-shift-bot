const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const Shift = require("../models/Shift");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("shift-remove")
        .setDescription("Xóa người khỏi ca trực")
        .addUserOption(option =>
            option.setName("user")
                .setDescription("Người cần xóa")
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

        await interaction.deferReply({ ephemeral: true });

        const user = interaction.options.getUser("user");
        const shiftId = interaction.options.getString("ca");

        const shift = await Shift.findOne({ shiftId });

        if (!shift) {
            return interaction.editReply("Ca không tồn tại.");
        }

        if (!shift.users.includes(user.id)) {
            return interaction.editReply("Người này không có trong ca.");
        }

        shift.users = shift.users.filter(u => u !== user.id);

        await shift.save();

        await interaction.editReply(`Đã xóa ${user} khỏi ca ${shiftId}:00`);

    }
};