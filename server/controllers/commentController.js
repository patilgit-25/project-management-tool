const Comment = require('../models/Comment');

// @desc    Get comments for a task
// @route   GET /api/comments/:taskId
// @access  Private
exports.getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ task: req.params.taskId })
            .populate('sender', 'name avatar')
            .sort('createdAt');
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment
// @route   POST /api/comments
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const { content, taskId } = req.body;

        const comment = await Comment.create({
            content,
            task: taskId,
            sender: req.user._id,
        });

        // Populate sender details for immediate display
        await comment.populate('sender', 'name avatar');

        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
