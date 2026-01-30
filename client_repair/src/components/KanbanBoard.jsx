import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const KanbanBoard = ({ tasks, onTaskUpdate, onTaskClick }) => {
    const [columns, setColumns] = useState({
        'To Do': [],
        'In Progress': [],
        'Done': []
    });

    useEffect(() => {
        // Group tasks by status
        const newColumns = {
            'To Do': [],
            'In Progress': [],
            'Done': []
        };

        tasks.forEach(task => {
            if (newColumns[task.status]) {
                newColumns[task.status].push(task);
            } else {
                newColumns['To Do'].push(task);
            }
        });

        // Sort by order/index could happen here

        setColumns(newColumns);
    }, [tasks]);

    const onDragEnd = (result) => {
        const { source, destination } = result;

        if (!destination) return;
        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return;
        }

        const sourceColumn = [...columns[source.droppableId]];
        const destColumn = source.droppableId === destination.droppableId ? sourceColumn : [...columns[destination.droppableId]];

        const [removed] = sourceColumn.splice(source.index, 1);
        const updatedTask = { ...removed, status: destination.droppableId };

        if (source.droppableId === destination.droppableId) {
            sourceColumn.splice(destination.index, 0, updatedTask);
            setColumns({
                ...columns,
                [source.droppableId]: sourceColumn
            });
        } else {
            destColumn.splice(destination.index, 0, updatedTask);
            setColumns({
                ...columns,
                [source.droppableId]: sourceColumn,
                [destination.droppableId]: destColumn
            });
        }

        onTaskUpdate(updatedTask, destination.droppableId);
    };

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex h-full overflow-x-auto pb-4 gap-6">
                {Object.entries(columns).map(([columnId, columnTasks]) => (
                    <div key={columnId} className="flex flex-col bg-gray-100 rounded-lg w-80 shrink-0 h-full">
                        <div className="p-4 font-semibold text-gray-700 flex justify-between items-center bg-gray-200 rounded-t-lg">
                            {columnId}
                            <span className="bg-gray-300 text-gray-700 text-xs px-2 py-1 rounded-full">
                                {columnTasks.length}
                            </span>
                        </div>

                        <Droppable droppableId={columnId}>
                            {(provided, snapshot) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className={`p-4 flex-1 overflow-y-auto min-h-[150px] transition-colors ${snapshot.isDraggingOver ? 'bg-blue-50' : ''
                                        }`}
                                >
                                    {columnTasks.map((task, index) => (
                                        <Draggable key={task._id} draggableId={task._id} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className={`bg-white p-4 rounded-md shadow-sm mb-3 border border-gray-200 group hover:shadow-md transition-shadow cursor-pointer ${snapshot.isDragging ? 'shadow-lg rotate-2 z-50' : ''
                                                        } ${task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done' ? 'border-l-4 border-l-red-500' : ''
                                                        }`}
                                                    style={{
                                                        ...provided.draggableProps.style,
                                                    }}
                                                    onClick={() => onTaskClick(task)}
                                                >
                                                    <h4 className="text-sm font-medium text-gray-900 mb-1">{task.title}</h4>
                                                    <div className="flex justify-between items-center text-xs text-gray-500 mt-2">
                                                        <span>
                                                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}
                                                        </span>
                                                        <span className={`px-1.5 py-0.5 rounded ${task.priority === 'High' ? 'bg-red-100 text-red-800' :
                                                            task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-green-100 text-green-800'
                                                            }`}>
                                                            {task.priority || 'Normal'}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>
                ))}
            </div>
        </DragDropContext>
    );
};

export default KanbanBoard;
