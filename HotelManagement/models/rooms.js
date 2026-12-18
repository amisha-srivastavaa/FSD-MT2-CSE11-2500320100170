
const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
    roomNo: {
        type: Number,
        required: true,
        unique: true
    },

    type: {
        type: String,
        required: true,
        enum: ["Single", "Double", "Deluxe", "Suite"]
    },

    pricePerNight: {
        type: Number,
        required: true,
        min: 1
    },

    capacity: {
        type: Number,
        required: true,
        min: 1
    },

    amenities: {
        type: [String],
        default: []
    },

    status: {
        type: String,
        enum: ["Available", "Booked", "Maintenance"],
        default: "Available"
    },

    createdAt: {
        type: Date,
        default: Date.now,
        immutable: true
    }
});

module.exports = mongoose.model("Room", roomSchema);
