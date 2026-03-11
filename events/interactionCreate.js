const { Events, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require("discord.js");
const Shift = require("../models/Shift");
const User = require("../models/User");

module.exports = {
    name: Events.InteractionCreate,

    async execute(interaction) {

        console.log("Interaction nhận:", interaction.type, interaction.commandName);

        // ===== BUTTON =====
        if (!interaction.isButton()) return;

        if (interaction.customId.startsWith("shift_")) {

            const shiftId = interaction.customId.split("_")[1];
            const userId = interaction.user.id;

            const shift = await Shift.findOne({ shiftId });

            if (!shift) {
                return interaction.reply({ content: "Ca không tồn tại.", ephemeral: true });
            }

            if (shift.users.includes(userId)) {
                return interaction.reply({ content: "Bạn đã đăng ký ca này rồi.", ephemeral: true });
            }

            if (shift.users.length >= 2) {
                return interaction.reply({ content: "Ca này đã đủ người.", ephemeral: true });
            }

            let user = await User.findOne({ userId });

            if (!user) {
                user = await User.create({
                    userId: userId,
                    shiftsToday: 0,
                    lastReset: new Date().toDateString()
                });
            }

            if (user.shiftsToday >= 2) {
                return interaction.reply({ content: "Bạn đã đăng ký tối đa 2 ca hôm nay.", ephemeral: true });
            }

            shift.users.push(userId);
            user.shiftsToday += 1;

            await shift.save();
            await user.save();

            await interaction.reply({ content: "Đăng ký ca thành công!", ephemeral: true });

            // ===== UPDATE EMBED =====

            const shifts = ["08", "10", "12", "14", "16", "18", "20"];
            let text = "";

            for (const s of shifts) {

                const data = await Shift.findOne({ shiftId: s });

                if (!data || data.users.length === 0) {
                    text += `**${s}:00** - Trống\n`;
                } else {
                    const mentions = data.users.map(u => `<@${u}>`).join(", ");
                    text += `**${s}:00** - ${mentions}\n`;
                }

            }

            const firstShift = await Shift.findOne({ shiftId: "08" });
            if (!firstShift || !firstShift.messageId) return;

            const msg = await interaction.channel.messages.fetch(firstShift.messageId);

            const embed = new EmbedBuilder()
                .setTitle("📋 HỆ THỐNG ĐĂNG KÝ CA TRỰC LỄ TÂN")
                .setDescription(`📋 **Danh sách ca trực hôm nay**

${text}`)
                .setColor("#2b6cb0")
                .setTimestamp();

            const row1 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("shift_08").setLabel("08:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "08" })).users.length >= 2),
                new ButtonBuilder().setCustomId("shift_10").setLabel("10:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "10" })).users.length >= 2),
                new ButtonBuilder().setCustomId("shift_12").setLabel("12:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "12" })).users.length >= 2),
                new ButtonBuilder().setCustomId("shift_14").setLabel("14:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "14" })).users.length >= 2)
            );

            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId("shift_16").setLabel("16:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "16" })).users.length >= 2),
                new ButtonBuilder().setCustomId("shift_18").setLabel("18:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "18" })).users.length >= 2),
                new ButtonBuilder().setCustomId("shift_20").setLabel("20:00").setStyle(ButtonStyle.Primary).setDisabled((await Shift.findOne({ shiftId: "20" })).users.length >= 2)
            );

            await msg.edit({
                embeds: [embed],
                components: [row1, row2]
            });

        }

    }
};