const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const Shift = require("./models/Shift");

async function getShiftList() {

    const shifts = ["08", "10", "12", "14", "16", "18", "20"];
    let text = "";

    for (const s of shifts) {

        const shift = await Shift.findOne({ shiftId: s });

        if (!shift || shift.users.length === 0) {
            text += `**${s}:00** - Trống\n`;
        } else {
            const mentions = shift.users.map(u => `<@${u}>`).join(", ");
            text += `**${s}:00** - ${mentions}\n`;
        }

    }

    return text;
}

module.exports = async (client) => {

    const shifts = ["08", "10", "12", "14", "16", "18", "20"];

    // Tạo ca nếu chưa có
    for (const s of shifts) {

        const exist = await Shift.findOne({ shiftId: s });

        if (!exist) {
            await Shift.create({
                shiftId: s,
                startTime: `${s}:00`,
                endTime: `${parseInt(s) + 2}:00`,
                users: [],
                createdAt: new Date()
            });
        }

    }

    const channel = await client.channels.fetch("1480593718128939069");

    const shiftList = await getShiftList();

    let messageId = null;

    const firstShift = await Shift.findOne({ shiftId: "08" });

    if (firstShift && firstShift.messageId) {
        messageId = firstShift.messageId;
    }

    const embed = new EmbedBuilder()
        .setTitle("📋 HỆ THỐNG ĐĂNG KÝ CA TRỰC LỄ TÂN")
        .setDescription(
            `Chào mừng các nhân sự đến với **hệ thống đăng ký ca trực lễ tân**.

📋 **Danh sách ca trực hôm nay**

${shiftList}

📌 **Quy định:**
• Mỗi ca trực kéo dài **2 giờ**  
• Mỗi người chỉ đăng ký **1 ca tại một thời điểm**  
• Vui lòng có mặt **đúng giờ** khi ca trực bắt đầu  
• Khi đến giờ trực, hệ thống sẽ **tự động thông báo**

👉 Nhấn nút bên dưới để đăng ký ca trực.`
        )
        .setColor("#2b6cb0")
        .setFooter({ text: "Hệ thống quản lý ca trực tự động" })
        .setTimestamp();

    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("shift_08").setLabel("08:00").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("shift_10").setLabel("10:00").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("shift_12").setLabel("12:00").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("shift_14").setLabel("14:00").setStyle(ButtonStyle.Primary)
    );

    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("shift_16").setLabel("16:00").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("shift_18").setLabel("18:00").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("shift_20").setLabel("20:00").setStyle(ButtonStyle.Primary)
    );

    let message;

    if (messageId) {
        try {
            message = await channel.messages.fetch(messageId);
        } catch {
            message = null;
        }
    }

    if (!message) {

        message = await channel.send({
            embeds: [embed],
            components: [row1, row2]
        });

        await Shift.updateMany({}, { messageId: message.id });

    }

};