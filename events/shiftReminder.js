const Shift = require("../models/Shift");

module.exports = (client) => {

    setInterval(async () => {

        const now = new Date();

        const hour = now.getHours().toString().padStart(2, "0");
        const minute = now.getMinutes();

        if (minute !== 0) return;

        const shift = await Shift.findOne({ shiftId: hour });

        if (!shift) return;

        if (shift.users.length === 0) return;

        const channel = await client.channels.fetch("1480593718128939069");

        const mentions = shift.users.map(u => `<@${u}>`).join(" ");

        await channel.send(
            `🔔 **CA TRỰC BẮT ĐẦU**

Ca **${shift.startTime} - ${shift.endTime}** đã bắt đầu.

${mentions} vui lòng vào vị trí trực.`
        );

    }, 60000);

};