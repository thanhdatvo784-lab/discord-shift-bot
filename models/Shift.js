const mongoose = require("mongoose");

const shiftSchema = new mongoose.Schema({
    shiftId: String,
    startTime: String,
    endTime: String,
    users: [String],
    messageId: String,
    createdAt: Date
});

module.exports = mongoose.model("Shift", shiftSchema);