const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Get tasks for a project
// @route   GET /api/tasks/:projectId
// @access  Private
// @desc    Get tasks (optionally filtered by project)
// @route   GET /api/tasks?projectId=:id
// @access  Private
exports.getTasks = async (req, res) => {
    try {
        const query = {};
        if (req.query.projectId) {
            query.project = req.query.projectId;
        } else if (req.params.projectId) {
            query.project = req.params.projectId;
        }

        const tasks = await Task.find(query)
            .populate('assignedTo', 'name avatar')
            .populate('createdBy', 'name')
            .sort('order');
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single task
// @route   GET /api/tasks/detail/:id
// @access  Private
exports.getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignedTo', 'name avatar')
            .populate('project', 'title');

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
    try {
        const { title, description, status, priority, dueDate, startDate, projectId, assignedTo } = req.body;

        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            dueDate,
            startDate,
            project: projectId,
            assignedTo: assignedTo || [],
            createdBy: req.user._id
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task (status, order, details)
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        }).populate('assignedTo', 'name avatar');
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }

};

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const comment = {
            text,
            author: {
                name: req.user.name,
                _id: req.user._id
            }
        };

        task.comments.push(comment);
        await task.save();

        // Populate to return full structure if needed, though mostly simple
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
