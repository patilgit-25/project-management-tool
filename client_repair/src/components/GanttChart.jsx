import { useState, useEffect } from 'react';
import { Gantt } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";

const GanttChart = ({ tasks = [] }) => {
    const [ganttTasks, setGanttTasks] = useState([]);

    useEffect(() => {
        if (!tasks || tasks.length === 0) {
            setGanttTasks([]);
            return;
        }

        const validTasks = tasks.map(task => {
            const startDate = task.startDate ? new Date(task.startDate) : new Date(task.createdAt);
            let dueDate = task.dueDate ? new Date(task.dueDate) : new Date();

            // Ensure end date is after start date
            if (dueDate <= startDate) {
                dueDate = new Date(startDate);
                dueDate.setDate(dueDate.getDate() + 1);
            }

            return {
                start: startDate,
                end: dueDate,
                name: task.title,
                id: task._id,
                type: 'task',
                progress: task.status === 'Done' ? 100 : task.status === 'In Progress' ? 50 : 0,
                isDisabled: true, // Disable drag for now to prevent sync issues without API implementation
                styles: {
                    progressColor: task.status === 'Done' ? '#10b981' : '#3b82f6',
                    progressSelectedColor: '#2563eb',
                    backgroundColor: task.status === 'Done' ? '#d1fae5' : '#eff6ff',
                },
            };
        });

        setGanttTasks(validTasks);
    }, [tasks]);

    if (ganttTasks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-lg shadow border border-gray-100 p-8 text-center">
                <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <h3 className="text-lg font-medium text-gray-900 mb-1">No Timeline Data</h3>
                <p className="text-gray-500">Add tasks to see them on the timeline.</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200 h-full overflow-hidden flex flex-col">
            <div className="flex-1 overflow-auto">
                <Gantt
                    tasks={ganttTasks}
                    viewMode="Day"
                    listCellWidth="155px"
                    columnWidth={60}
                    barFill={60}
                />
            </div>
        </div>
    );
};

export default GanttChart;
