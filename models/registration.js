const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String,
        required: true
    },
    event: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },
    registrationId: {
        type: String,
        unique: true,
        required: true
    },
    checkedIn: {
    type: Boolean,
    default: false
},
checkedInAt: {
    type: Date,
    default: null
}
}, {
    timestamps: true
});

module.exports = mongoose.model("Registration", registrationSchema);