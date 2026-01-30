import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { format } from 'date-fns';

const TaskModal = ({ taskId, onClose }) => {
    const { user } = useContext(AuthContext);
    const [task, setTask] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTaskData = async () => {
            try {
                const [taskRes, commentsRes] = await Promise.all([
                    api.get(`/tasks/detail/${taskId}`), // We need a route for getTaskById, wait... tasks/:projectId returns list. We need specific task get.
                    api.get(`/comments/${taskId}`)
                ]);
                // Wait, I didn't create a specific GET /tasks/:id route in taskController/routes yet? 
                // Let's check task routes. I only have update and delete on /detail/:id. 
                // I need to add GET to /detail/:id or similar.
                // Assuming I will fix backend, I'll write this code.

                // Note: The task might be passed as prop to avoid fetch, but comments need fetch.
                // For now, let's fetch strictly comments and assume task details passed or fetched if needed.
                // Actually, let's just fetch comments and use props for task if provided, or fetch if not.
                // But wait, I need to fix the backend route first if it's missing.

                // Let's use the update route as GET ? No.
                // I will add GET /api/tasks/detail/:id first.

                // For now, let's just implement the UI and I will fix backend in next step.
                setComments(commentsRes.data);
            } catch (error) {
                console.error("Error fetching details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTaskData();
    }, [taskId]);

    // Workaround: We can't fetch task details yet if route missing. 
    // Let's assume we pass the task object OR we fix backend.
    // I will fix backend.

    const handleAddComment = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/comments', {
                content: newComment,
                taskId
            });
            setComments([...comments, data]);
            setNewComment('');
        } catch (error) {
            console.error("Error adding comment", error);
        }
    };

    if (loading) return <div className="fixed inset-0 flex items-center justify-center bg-gray-600 bg-opacity-50 z-50">Loading...</div>;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
            <div className="relative p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
                <div className="absolute top-2 right-2 cursor-pointer text-gray-500 hover:text-gray-700 font-bold text-xl" onClick={onClose}>
                    &times;
                </div>

                <h3 className="text-2xl font-bold mb-2 text-gray-900">Task Details</h3>

                {/* Task Details Placeholder - To be populated properly once I fix GET task */}
                <div className="mb-6 pb-6 border-b">
                    <p className="text-sm text-gray-500">Task ID: {taskId}</p>
                    {/* <h4 className="text-xl">{task?.title}</h4> */}
                    {/* <p className="mt-2">{task?.description}</p> */}
                </div>

                {/* Comments Section */}
                <div>
                    <h4 className="font-bold text-lg mb-4">Comments</h4>
                    <div className="max-h-60 overflow-y-auto mb-4 space-y-3">
                        {comments.length === 0 && <p className="text-gray-500 italic">No comments yet.</p>}
                        {comments.map((comment) => (
                            <div key={comment._id} className="bg-gray-50 p-3 rounded">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-semibold text-sm">{comment.sender?.name || 'Unknown'}</span>
                                    <span className="text-xs text-gray-400">{format(new Date(comment.createdAt), 'MMM d, p')}</span>
                                </div>
                                <p className="text-gray-800 text-sm">{comment.content}</p>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleAddComment} className="flex gap-2">
                        <input
                            type="text"
                            className="flex-1 shadow appearance-none border rounded py-2 px-3 text-gray-700 focus:outline-none focus:shadow-outline"
                            placeholder="Write a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            required
                        />
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                            Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default TaskModal;
