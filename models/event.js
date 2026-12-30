const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    date: {
        type: Date,
        required: true
    },
    venue: {
        type: String,
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    category: {
        type: String
    },
    registeredCount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        default: "upcoming"
    },
    organizer: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Event", eventSchema);