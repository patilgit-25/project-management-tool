import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
// import KanbanBoard from '../components/KanbanBoard';
// import GanttChart from '../components/GanttChart';
import AuthContext from '../context/AuthContext';

const ProjectView = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [project, setProject] = useState(null);
    const [view, setView] = useState('kanban'); // 'kanban' or 'gantt'
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        status: 'To Do',
        priority: 'Medium',
        startDate: '',
        dueDate: ''
    });

    const fetchProject = async () => {
        try {
            const { data } = await api.get(`/projects/${id}`);
            setProject(data);
        } catch (error) {
            console.error("Failed to fetch project", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProject();
    }, [id]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tasks', {
                ...newTask,
                projectId: id,
                assignedTo: [user._id] // Auto-assign to creator for now
            });
            setShowTaskModal(false);
            setNewTask({ title: '', description: '', status: 'To Do', priority: 'Medium', startDate: '', dueDate: '' });
            window.location.reload();
        } catch (error) {
            console.error("Error creating task", error);
        }
    };

    if (loading) return <div>Loading Project...</div>;
    if (!project) return <div>Project not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col h-screen">
            <header className="bg-white shadow-sm border-b shrink-0">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link to="/" className="text-gray-500 hover:text-gray-700">
                            &larr; Back
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
                    </div>
                    <div className="flex space-x-2 items-center">
                        <button
                            onClick={() => setShowTaskModal(true)}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 mr-2"
                        >
                            + Add Task
                        </button>
                        {/* <button
                            onClick={() => setView('kanban')}
                            className={`px-4 py-2 rounded-md ${view === 'kanban' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                        >
                            Kanban
                        </button>
                        <button
                            onClick={() => setView('gantt')}
                            className={`px-4 py-2 rounded-md ${view === 'gantt' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                        >
                            Gantt Chart
                        </button> */}
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-auto p-4 sm:px-6 lg:px-8">
                <div className="text-center py-20 text-gray-500">
                    <h3 className="text-lg">Board View Temporarily Disabled</h3>
                    <p>We are optimizing the board components. Please check back later.</p>
                </div>
                {/* {view === 'kanban' ? (
                    <KanbanBoard projectId={id} />
                ) : (
                    <div className="bg-white p-4 rounded shadow h-full overflow-auto">
                        <GanttChart projectId={id} />
                    </div>
                )} */}
            </main>

            {/* Create Task Modal */}
            {showTaskModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                    <div className="relative p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 text-center">Add New Task</h3>
                            <form className="mt-2 text-left" onSubmit={handleCreateTask}>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Title</label>
                                    <input
                                        type="text"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newTask.title}
                                        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Status</label>
                                    <select
                                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newTask.status}
                                        onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                                    >
                                        <option>To Do</option>
                                        <option>In Progress</option>
                                        <option>Done</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newTask.startDate}
                                        onChange={(e) => setNewTask({ ...newTask, startDate: e.target.value })}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newTask.dueDate}
                                        onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                                    />
                                </div>
                                <div className="flex items-center justify-between mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowTaskModal(false)}
                                        className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                    >
                                        Add Task
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectView;
