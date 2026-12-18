
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({

    customerName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    phone: {
        type: String,
        required: true,
        match: /^\+?[0-9]{10,15}$/
    },

    address: {
        type: String,
        required: true,
        trim: true
    },

    idProofType: {
        type: String,
        required: true,
        enum: [
            "Aadhaar Card",
            "PAN Card",
            "Passport",
            "Driving License",
            "Voter ID"
        ]
    },

    date: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Customer", customerSchema);
