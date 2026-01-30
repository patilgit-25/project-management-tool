const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    members: [{
        name: { type: String, required: true },
        email: { type: String, required: true },
        role: { type: String, enum: ['Admin', 'Member'], default: 'Member' },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // Optional link to real user
    }],
    dueDate: {
        type: Date,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Project', projectSchema);
