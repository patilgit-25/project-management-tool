import { useState, useEffect } from 'react';
import { Gantt } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";
import api from '../api/axios';

const GanttChart = ({ projectId }) => {
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const { data } = await api.get(`/tasks/${projectId}`);
                // Transform tasks for Gantt
                const ganttTasks = data.map(task => ({
                    start: new Date(task.startDate || task.createdAt),
                    end: new Date(task.dueDate || new Date()),
                    name: task.title,
                    id: task._id,
                    type: 'task',
                    progress: task.status === 'Done' ? 100 : task.status === 'In Progress' ? 50 : 0,
                    isDisabled: false,
                    styles: { progressColor: '#ffbb54', progressSelectedColor: '#ff9e0d' },
                }));
                // Only show if we have tasks
                if (ganttTasks.length > 0) {
                    setTasks(ganttTasks);
                }
            } catch (error) {
                console.error("Failed to fetch tasks for Gantt", error);
            }
        };
        fetchTasks();
    }, [projectId]);

    if (tasks.length === 0) {
        return <div className="text-center p-10">No tasks with dates found for Gantt Chart.</div>;
    }

    return (
        <div style={{ height: '500px', width: '100%' }}>
            <Gantt
                tasks={tasks}
                viewMode="Day"
                onDateChange={(task, children) => {
                    console.log("Date changed:", task);
                    // Implement update API here if needed
                }}
            />
        </div>
    );
};

export default GanttChart;
