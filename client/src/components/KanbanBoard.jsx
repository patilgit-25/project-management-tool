import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axios';
import TaskModal from './TaskModal';

const KanbanBoard = ({ projectId }) => {
    const [tasks, setTasks] = useState({
        'To Do': [],
        'In Progress': [],
        'Done': []
    });
    const [selectedTaskId, setSelectedTaskId] = useState(null);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const { data } = await api.get(`/tasks/${projectId}`);
                // Group tasks by status
                const grouped = {
                    'To Do': [],
                    'In Progress': [],
                    'Done': []
                };
                data.forEach(task => {
                    if (grouped[task.status]) {
                        grouped[task.status].push(task);
                    }
                });
                setTasks(grouped);
            } catch (error) {
                console.error("Failed to fetch tasks", error);
            }
        };
        fetchTasks();
    }, [projectId]);

    const onDragEnd = async (result) => {
        if (!result.destination) return;

        const { source, destination, draggableId } = result;

        if (source.droppableId === destination.droppableId && source.index === destination.index) {
            return;
        }

        // Optimistic UI Update
        const startColumn = tasks[source.droppableId];
        const finishColumn = tasks[destination.droppableId];
        const taskMoved = startColumn[source.index];

        if (source.droppableId === destination.droppableId) {
            const newColumn = Array.from(startColumn);
            newColumn.splice(source.index, 1);
            newColumn.splice(destination.index, 0, taskMoved);

            setTasks({
                ...tasks,
                [source.droppableId]: newColumn
            });
        } else {
            const startTaskIds = Array.from(startColumn);
            startTaskIds.splice(source.index, 1);
            const finishTaskIds = Array.from(finishColumn);
            finishTaskIds.splice(destination.index, 0, taskMoved);

            setTasks({
                ...tasks,
                [source.droppableId]: startTaskIds,
                [destination.droppableId]: finishTaskIds
            });

            // API Call to update status
            try {
                await api.put(`/tasks/detail/${draggableId}`, {
                    status: destination.droppableId,
                });
            } catch (error) {
                console.error("Failed to update task status", error);
            }
        }
    };

    return (
        <>
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex space-x-6 overflow-x-auto pb-4">
                    {Object.keys(tasks).map((status) => (
                        <Droppable key={status} droppableId={status}>
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className="bg-gray-100 p-4 rounded-lg w-80 flex-shrink-0 min-h-[500px]"
                                >
                                    <h3 className="text-lg font-bold mb-4 text-gray-700">{status}</h3>
                                    {tasks[status].map((task, index) => (
                                        <Draggable key={task._id} draggableId={task._id} index={index}>
                                            {(provided) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className="bg-white p-4 mb-3 rounded shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                                    onClick={() => setSelectedTaskId(task._id)}
                                                >
                                                    <h4 className="font-medium text-gray-900">{task.title}</h4>
                                                    {task.priority && (
                                                        <span className={`text-xs px-2 py-1 rounded mt-2 inline-block ${task.priority === 'High' ? 'bg-red-100 text-red-800' :
                                                                task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-green-100 text-green-800'
                                                            }`}>
                                                            {task.priority}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    ))}
                </div>
            </DragDropContext>

            {/* Task Details Modal */}
            {selectedTaskId && (
                <TaskModal taskId={selectedTaskId} onClose={() => setSelectedTaskId(null)} />
            )}
        </>
    );
};

export default KanbanBoard;
