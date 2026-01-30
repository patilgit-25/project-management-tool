const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
    },
    status: {
        type: String,
        enum: ['To Do', 'In Progress', 'Done'],
        default: 'To Do',
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium',
    },
    dueDate: {
        type: Date,
    },
    startDate: { // For Gantt Chart
        type: Date,
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
    },
    assignedTo: [{
        memberId: { type: String },
        name: { type: String },
        email: { type: String }
    }],
    order: { // For Kanban ordering
        type: Number,
        default: 0,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    comments: [{
        text: {
            type: String,
            required: true,
        },
        author: {
            name: String,
            _id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            }
        },
        createdAt: {
            type: Date,
            default: Date.now,
        }
    }],
}, {
    timestamps: true,
});

module.exports = mongoose.model('Task', taskSchema);
