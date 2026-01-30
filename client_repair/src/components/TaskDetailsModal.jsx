import { useState, useEffect } from 'react';
import api from '../api/axios';

const TaskDetailsModal = ({ task, allMembers = [], onClose, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedTask, setEditedTask] = useState({ ...task });
    const [newComment, setNewComment] = useState('');
    const [comments, setComments] = useState(task?.comments || []);

    // Reset state when task changes
    useEffect(() => {
        if (task) {
            setEditedTask({ ...task });
            setComments(task.comments || []);
            setIsEditing(false);
            setNewComment('');
        }
    }, [task]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditedTask(prev => ({ ...prev, [name]: value }));
    };

    const handleAssignMember = (memberId) => {
        const member = allMembers.find(m => m._id === memberId);
        if (!member) return;

        const alreadyAssigned = editedTask.assignedTo?.some(m => m.memberId === memberId);
        let newAssigned;

        if (alreadyAssigned) {
            newAssigned = editedTask.assignedTo.filter(m => m.memberId !== memberId);
        } else {
            const assignee = { memberId: member._id, name: member.name, email: member.email };
            newAssigned = [...(editedTask.assignedTo || []), assignee];
        }

        setEditedTask(prev => ({ ...prev, assignedTo: newAssigned }));
    };

    const handleSave = async () => {
        await onUpdate(editedTask);
        setIsEditing(false);
    };

    const handleCommentSubmit = async () => {
        if (!newComment.trim()) return;
        try {
            const { data } = await api.post(`/tasks/${task._id}/comments`, { text: newComment });
            // Update local state with the returned updated task's comments
            if (data.comments) {
                setComments(data.comments);
                // Also update the parent view if needed, but local update is fast
                setEditedTask(prev => ({ ...prev, comments: data.comments }));
            }
            setNewComment('');
        } catch (error) {
            console.error("Failed to post comment", error);
        }
    };

    if (!task) return null;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
            <div className="relative bg-white w-full max-w-4xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-mono text-xs">TASK-{task._id.slice(-4).toUpperCase()}</span>
                        <span>/</span>
                        <span>{task.status}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {isEditing ? (
                            <>
                                <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-gray-700 text-sm px-3 py-1 rounded transition-colors">Cancel</button>
                                <button onClick={handleSave} className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded hover:bg-blue-700 transition-colors shadow-sm">Save</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => setIsEditing(true)} className="text-gray-500 hover:text-gray-900 p-2 rounded hover:bg-gray-100 transition-colors" title="Edit">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                </button>
                                <button onClick={() => onDelete(task._id)} className="text-gray-400 hover:text-red-600 p-2 rounded hover:bg-red-50 transition-colors" title="Delete">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </>
                        )}
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 ml-2">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Main Content (Left) */}
                    <div className="flex-1 p-8 overflow-y-auto border-r border-gray-100">
                        {isEditing ? (
                            <input
                                name="title"
                                value={editedTask.title}
                                onChange={handleChange}
                                className="text-2xl font-bold text-gray-900 w-full border-b border-transparent focus:border-blue-500 focus:outline-none bg-transparent pb-1 mb-6"
                                placeholder="Task Title"
                            />
                        ) : (
                            <h2 className="text-2xl font-bold text-gray-900 mb-6 leading-tight">{task.title}</h2>
                        )}

                        <div className="mb-8">
                            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" /></svg>
                                Description
                            </h3>
                            {isEditing ? (
                                <textarea
                                    name="description"
                                    value={editedTask.description || ''}
                                    onChange={handleChange}
                                    rows="12"
                                    className="w-full border border-gray-200 rounded-lg p-4 text-gray-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 resize-none bg-gray-50"
                                    placeholder="Add a detailed description..."
                                />
                            ) : (
                                <div className={`prose max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap ${!task.description ? 'text-gray-400 italic' : ''}`}>
                                    {task.description || "No description provided. Click edit to add details."}
                                </div>
                            )}
                        </div>

                        {/* Comments Section */}
                        <div className="mb-6 border-t border-gray-100 pt-6">
                            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                                Comments ({comments.length})
                            </h3>

                            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                                {comments.length > 0 ? (
                                    comments.map((comment, index) => (
                                        <div key={index} className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                                                {comment.author?.name ? comment.author.name.substring(0, 2).toUpperCase() : 'U'}
                                            </div>
                                            <div className="flex-1 bg-gray-50 rounded-lg p-3">
                                                <div className="flex justify-between items-baseline mb-1">
                                                    <span className="text-sm font-semibold text-gray-900">{comment.author?.name || 'Unknown'}</span>
                                                    <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleString()}</span>
                                                </div>
                                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.text}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-sm text-gray-400 italic">No comments yet.</p>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 shrink-0">
                                    ME
                                </div>
                                <div className="flex-1">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Write a comment..."
                                        rows="2"
                                        className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                                    />
                                    <button
                                        onClick={handleCommentSubmit}
                                        disabled={!newComment.trim()}
                                        className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        Comment
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Sidebar (Right) */}
                    <div className="w-80 bg-gray-50 p-6 overflow-y-auto shrink-0">
                        <div className="space-y-6">
                            {/* Assignees */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Assignees Assignment</label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {editedTask.assignedTo && editedTask.assignedTo.length > 0 ? (
                                        editedTask.assignedTo.map((member) => (
                                            <div key={member.memberId || Math.random()} className="flex items-center bg-blue-50 text-blue-700 rounded-full px-2 py-1 text-xs border border-blue-100">
                                                <div className="w-4 h-4 rounded-full bg-blue-200 flex items-center justify-center text-[10px] font-bold mr-1.5">
                                                    {member.name ? member.name.substring(0, 1).toUpperCase() : 'U'}
                                                </div>
                                                {member.name}
                                                {isEditing && (
                                                    <button
                                                        onClick={() => handleAssignMember(member.memberId)}
                                                        className="ml-1 text-blue-400 hover:text-blue-600"
                                                    >
                                                        &times;
                                                    </button>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <span className="text-sm text-gray-400 italic">Unassigned</span>
                                    )}
                                </div>
                                {isEditing && (
                                    <select
                                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
                                        onChange={(e) => {
                                            if (e.target.value) {
                                                handleAssignMember(e.target.value);
                                                e.target.value = ""; // Reset
                                            }
                                        }}
                                        defaultValue=""
                                    >
                                        <option value="" disabled>+ Add Assignee</option>
                                        {allMembers.map(member => (
                                            <option key={member._id} value={member._id}>
                                                {member.name}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</label>
                                {isEditing ? (
                                    <select
                                        name="status"
                                        value={editedTask.status}
                                        onChange={handleChange}
                                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option>To Do</option>
                                        <option>In Progress</option>
                                        <option>Done</option>
                                    </select>
                                ) : (
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${task.status === 'Done' ? 'bg-green-100 text-green-800' :
                                        task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                            'bg-gray-200 text-gray-800'
                                        }`}>
                                        <span className={`w-2 h-2 rounded-full mr-2 ${task.status === 'Done' ? 'bg-green-500' :
                                            task.status === 'In Progress' ? 'bg-blue-500' :
                                                'bg-gray-500'
                                            }`}></span>
                                        {task.status}
                                    </span>
                                )}
                            </div>

                            {/* Priority */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Priority</label>
                                {isEditing ? (
                                    <select
                                        name="priority"
                                        value={editedTask.priority || 'Medium'}
                                        onChange={handleChange}
                                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option>Low</option>
                                        <option>Medium</option>
                                        <option>High</option>
                                    </select>
                                ) : (
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-sm font-medium border ${task.priority === 'High' ? 'bg-red-50 text-red-700 border-red-200' :
                                        task.priority === 'Medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                            'bg-green-50 text-green-700 border-green-200'
                                        }`}>
                                        <svg className={`w-3 h-3 mr-1.5 ${task.priority === 'High' ? 'text-red-500' :
                                            task.priority === 'Medium' ? 'text-yellow-500' :
                                                'text-green-500'
                                            }`} fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" fillRule="evenodd" />
                                        </svg>
                                        {task.priority || 'Medium'}
                                    </span>
                                )}
                            </div>

                            {/* Dates */}
                            <div className="space-y-4 pt-4 border-t border-gray-200">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Start Date</label>
                                    {isEditing ? (
                                        <input
                                            name="startDate"
                                            type="date"
                                            value={editedTask.startDate ? editedTask.startDate.split('T')[0] : ''}
                                            onChange={handleChange}
                                            className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    ) : (
                                        <div className="flex items-center text-sm text-gray-700">
                                            <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            {task.startDate ? new Date(task.startDate).toLocaleDateString() : <span className="text-gray-400">Not set</span>}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Due Date</label>
                                    {isEditing ? (
                                        <input
                                            name="dueDate"
                                            type="date"
                                            value={editedTask.dueDate ? editedTask.dueDate.split('T')[0] : ''}
                                            onChange={handleChange}
                                            className="w-full bg-white border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    ) : (
                                        <div className="flex items-center text-sm text-gray-700">
                                            <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : <span className="text-gray-400">Not set</span>}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-6 mt-8 border-t border-gray-200">
                                <p className="text-xs text-center text-gray-400">
                                    Created on {new Date().toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailsModal;
