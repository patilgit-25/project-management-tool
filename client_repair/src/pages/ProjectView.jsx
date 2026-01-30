import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import KanbanBoard from '../components/KanbanBoard';
import TaskDetailsModal from '../components/TaskDetailsModal';
import GanttChart from '../components/GanttChart';
import AuthContext from '../context/AuthContext';

const ProjectView = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [project, setProject] = useState(null);
    const [view, setView] = useState('list'); // 'list' | 'board'
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null); // For details modal
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        status: 'To Do',
        priority: 'Medium',
        startDate: '',
        dueDate: ''
    });

    // Member Management State
    const [showMemberModal, setShowMemberModal] = useState(false);
    const [newMember, setNewMember] = useState({ name: '', email: '', role: 'Member' });

    const [error, setError] = useState(null);

    const [tasks, setTasks] = useState([]);
    const [tasksLoading, setTasksLoading] = useState(false);

    const fetchProject = async () => {
        try {
            const { data } = await api.get(`/projects/${id}`);
            setProject(data);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch project", err);
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchTasks = async () => {
        try {
            setTasksLoading(true);
            const { data } = await api.get(`/tasks?projectId=${id}`);
            setTasks(data);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        } finally {
            setTasksLoading(false);
        }
    };

    useEffect(() => {
        fetchProject();
        fetchTasks();
    }, [id]);

    const handleTaskClick = (task) => {
        setSelectedTask(task);
    };

    // Handler for full task edit from modal
    const handleTaskEdit = async (editedTask) => {
        try {
            await api.put(`/tasks/detail/${editedTask._id}`, editedTask);
            setTasks(prevTasks => prevTasks.map(t =>
                t._id === editedTask._id ? editedTask : t
            ));
            setSelectedTask(editedTask); // Update modal content
        } catch (error) {
            console.error("Failed to update task", error);
        }
    };

    const handleTaskDelete = async (taskId) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;
        try {
            await api.delete(`/tasks/detail/${taskId}`);
            setTasks(prevTasks => prevTasks.filter(t => t._id !== taskId));
            setSelectedTask(null);
        } catch (error) {
            console.error("Failed to delete task", error);
        }
    };

    const handleTaskUpdate = async (updatedTask, newStatus) => {
        // Optimistic local update
        setTasks(prevTasks => prevTasks.map(t =>
            t._id === updatedTask._id ? { ...t, status: newStatus } : t
        ));

        try {
            await api.patch(`/tasks/detail/${updatedTask._id}`, { status: newStatus });
        } catch (error) {
            console.error("Failed to update task status", error);
            fetchTasks(); // Revert on failure
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tasks', {
                ...newTask,
                projectId: id,
                assignedTo: [{
                    memberId: user._id,
                    name: user.name,
                    email: user.email
                }]
            });
            setShowTaskModal(false);
            setNewTask({ title: '', description: '', status: 'To Do', priority: 'Medium', startDate: '', dueDate: '' });
            fetchTasks(); // Refresh tasks list
        } catch (error) {
            console.error("Error creating task", error);
        }
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post(`/projects/${id}/members`, newMember);
            setProject(data); // Project response includes updated members
            setShowMemberModal(false);
            setNewMember({ name: '', email: '', role: 'Member' });
        } catch (error) {
            console.error("Error adding member", error);
            alert(error.response?.data?.message || "Failed to add member");
        }
    };

    const handleRemoveMember = async (memberId) => {
        if (!window.confirm("Are you sure you want to remove this member?")) return;
        try {
            const { data } = await api.delete(`/projects/${id}/members/${memberId}`);
            setProject(data);
        } catch (error) {
            console.error("Error removing member", error);
        }
    };

    if (loading) return <div>Loading Project...</div>;
    if (error) return <div className="p-8 text-center text-red-600">Error: {error}</div>;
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
                        <div className="mr-4 bg-gray-100 p-1 rounded-lg flex text-sm">
                            <button
                                onClick={() => setView('list')}
                                className={`px-3 py-1.5 rounded-md transition-colors ${view === 'list' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                List
                            </button>
                            <button
                                onClick={() => setView('board')}
                                className={`px-3 py-1.5 rounded-md transition-colors ${view === 'board' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Board
                            </button>
                            <button
                                onClick={() => setView('gantt')}
                                className={`px-3 py-1.5 rounded-md transition-colors ${view === 'gantt' ? 'bg-white shadow-sm text-gray-900 font-medium' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Gantt
                            </button>
                        </div>
                        <button
                            onClick={() => setShowTaskModal(true)}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 mr-2"
                        >
                            + Add Task
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 overflow-auto p-4 sm:px-6 lg:px-8">
                {/* Project Info Section */}
                <div className="bg-white shadow rounded-lg p-6 mb-6">
                    <p className="text-gray-700 mb-4">{project.description || "No description provided."}</p>
                    <div className="flex space-x-6 text-sm text-gray-500">
                        <div className="flex items-center">
                            <span className="font-semibold mr-2">Due Date:</span>
                            {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No Deadline'}
                        </div>
                        <div className="flex items-center">
                            <span className="font-semibold mr-2">Members:</span>
                            {project.members?.length || 0}
                        </div>
                    </div>
                </div>

                {/* Tasks View */}
                {view === 'list' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Task List Section */}
                        <div className="bg-white shadow rounded-lg p-6 border-t-4 border-green-500 overflow-hidden flex flex-col min-h-[300px]">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Task List</h3>
                            {tasksLoading ? (
                                <p>Loading tasks...</p>
                            ) : tasks.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <p>No tasks yet.</p>
                                    <p className="text-sm">Add your first task to get started.</p>
                                </div>
                            ) : (
                                <ul className="divide-y divide-gray-200 overflow-y-auto flex-1">
                                    {tasks.map((task) => (
                                        <li
                                            key={task._id}
                                            className="py-3 flex justify-between items-center hover:bg-gray-50 px-2 rounded cursor-pointer transition-colors"
                                            onClick={() => handleTaskClick(task)}
                                        >
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{task.title}</p>
                                                <p className="text-xs text-gray-500">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No Date'}</p>
                                            </div>
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${task.status === 'Done' ? 'bg-green-100 text-green-800' :
                                                task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-gray-100 text-gray-800'}`}>
                                                {task.status}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Project Members Section */}
                        <div className="bg-white shadow rounded-lg p-6 border-t-4 border-purple-500 overflow-hidden flex flex-col h-[400px]">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium text-gray-900">Team Members</h3>
                                <button
                                    onClick={() => setShowMemberModal(true)}
                                    className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-colors"
                                >
                                    + Invite
                                </button>
                            </div>

                            <div className="overflow-y-auto flex-1 pr-2">
                                {project.members && project.members.length > 0 ? (
                                    <ul className="divide-y divide-gray-100">
                                        {project.members.map((member) => (
                                            <li key={member._id} className="py-3 flex justify-between items-center group">
                                                <div className="flex items-center">
                                                    <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs mr-3">
                                                        {member.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">{member.name}</p>
                                                        <p className="text-xs text-gray-500">{member.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <span className={`px-2 py-0.5 text-xs rounded-full ${member.role === 'Admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-600'}`}>
                                                        {member.role}
                                                    </span>
                                                    {user._id === project.owner._id && (
                                                        <button
                                                            onClick={() => handleRemoveMember(member._id)}
                                                            className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            title="Remove Member"
                                                        >
                                                            &times;
                                                        </button>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center py-8 text-gray-400 text-sm">
                                        No members yet. Invite your team!
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : view === 'gantt' ? (
                    <div className="flex-1 overflow-hidden h-full">
                        <GanttChart tasks={tasks} />
                    </div>
                ) : (
                    <div className="flex-1 overflow-hidden h-full">
                        <KanbanBoard tasks={tasks} onTaskUpdate={handleTaskUpdate} onTaskClick={handleTaskClick} />
                    </div>
                )}
            </main>

            {/* Task Details Modal */}
            <TaskDetailsModal
                task={selectedTask}
                allMembers={project?.members || []}
                onClose={() => setSelectedTask(null)}
                onUpdate={handleTaskEdit}
                onDelete={handleTaskDelete}
            />

            {/* Add Member Modal */}
            {showMemberModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
                    <div className="relative p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 text-center">Invite Member</h3>
                            <form className="mt-4 text-left" onSubmit={handleAddMember}>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Name</label>
                                    <input
                                        type="text"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        placeholder="John Doe"
                                        value={newMember.name}
                                        onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Email</label>
                                    <input
                                        type="email"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        placeholder="john@example.com"
                                        value={newMember.email}
                                        onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-gray-700 text-sm font-bold mb-1">Role</label>
                                    <select
                                        className="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newMember.role}
                                        onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                                    >
                                        <option>Member</option>
                                        <option>Admin</option>
                                    </select>
                                </div>
                                <div className="flex items-center justify-between mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowMemberModal(false)}
                                        className="px-4 py-2 text-gray-600 hover:text-gray-800"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 shadow-sm"
                                    >
                                        Add Member
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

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
