import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import { Link } from 'react-router-dom';
import OrbitLogo from '../components/OrbitLogo';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '', dueDate: '' });

    const [stats, setStats] = useState({ projectCount: 0, activeTasksCount: 0, completedTasksCount: 0 });

    const fetchData = async () => {
        try {
            const [projectsRes, statsRes] = await Promise.all([
                api.get('/projects'),
                api.get('/projects/stats')
            ]);
            setProjects(projectsRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error("Error fetching dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            await api.post('/projects', newProject);
            setShowModal(false);
            setNewProject({ title: '', description: '', dueDate: '' });
            fetchData(); // Refresh all data
        } catch (error) {
            console.error("Error creating project", error);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Dashboard...</div>;

    return (
        <div className="min-h-screen bg-gray-50">



            {/* Top Navigation */}
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-3">
                            <OrbitLogo className="w-8 h-8" />
                            <h1 className="text-xl font-bold text-gray-800 tracking-tight">Orbit</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <span className="text-gray-700">Welcome, {user?.name}</span>
                            <button
                                onClick={logout}
                                className="px-3 py-2 text-sm font-medium text-red-600 hover:text-red-800"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Your Projects</h2>
                    <button
                        onClick={() => setShowModal(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        + New Project
                    </button>
                </div>

                {/* Project Stats Cards (Placeholder) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Projects</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.projectCount}</dd>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <dt className="text-sm font-medium text-gray-500 truncate">Active Tasks</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.activeTasksCount}</dd>
                    </div>
                    <div className="bg-white overflow-hidden shadow rounded-lg p-5">
                        <dt className="text-sm font-medium text-gray-500 truncate">Completed Tasks</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.completedTasksCount}</dd>
                    </div>
                </div>

                {/* Projects List */}
                {projects.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg shadow">
                        <p className="text-gray-500">You don't have any projects yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <Link to={`/project/${project._id}`} key={project._id} className="block group">
                                <div className="bg-white shadow rounded-lg p-6 border-l-4 border-blue-500 hover:shadow-lg hover:border-blue-600 hover:scale-[1.02] transition-all duration-200 cursor-pointer">
                                    <h3 className="text-lg font-medium text-gray-900 group-hover:text-blue-600">
                                        {project.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                                        {project.description || 'No description provided.'}
                                    </p>
                                    <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
                                        <span>Due: {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No Deadline'}</span>
                                        <span>{project.members.length} Members</span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Project Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
                    <div className="relative p-5 border w-96 shadow-lg rounded-md bg-white">
                        <div className="mt-3 text-center">
                            <h3 className="text-lg leading-6 font-medium text-gray-900">Create New Project</h3>
                            <form className="mt-2 text-left" onSubmit={handleCreateProject}>
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-bold mb-2">Title</label>
                                    <input
                                        type="text"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newProject.title}
                                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
                                    <textarea
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newProject.description}
                                        onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-bold mb-2">Due Date</label>
                                    <input
                                        type="date"
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        value={newProject.dueDate}
                                        onChange={(e) => setNewProject({ ...newProject, dueDate: e.target.value })}
                                    />
                                </div>
                                <div className="flex items-center justify-between mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                    >
                                        Create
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

export default Dashboard;

