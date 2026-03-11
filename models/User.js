const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    userId: String,
    shiftsToday: Number,
    lastReset: String
});

module.exports = mongoose.model("User", userSchema);