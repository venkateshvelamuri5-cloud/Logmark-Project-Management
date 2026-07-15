import React, { useState } from 'react';
import { Calendar, User, ClipboardList, Clock } from 'lucide-react';
import type { Task, TaskStatus, BoardColumn } from '../types';

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
}

const COLUMNS: BoardColumn[] = [
  { id: 'BACKLOG', title: 'Backlog', color: 'var(--status-backlog-text)' },
  { id: 'TODO', title: 'To Do', color: 'var(--status-todo-text)' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'var(--status-progress-text)' },
  { id: 'IN_REVIEW', title: 'In Review', color: 'var(--status-review-text)' },
  { id: 'DONE', title: 'Done', color: 'var(--status-done-text)' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onTaskClick,
  onStatusChange,
}) => {
  const [draggedOverColumn, setDraggedOverColumn] = useState<TaskStatus | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDraggedOverColumn(status);
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setDraggedOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onStatusChange(taskId, targetStatus);
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return { backgroundColor: 'var(--priority-critical-bg)', color: 'var(--priority-critical-text)' };
      case 'HIGH':
        return { backgroundColor: 'var(--priority-high-bg)', color: 'var(--priority-high-text)' };
      case 'MEDIUM':
        return { backgroundColor: 'var(--priority-medium-bg)', color: 'var(--priority-medium-text)' };
      default:
        return { backgroundColor: 'var(--priority-low-bg)', color: 'var(--priority-low-text)' };
    }
  };

  const getColumnStyle = (columnId: TaskStatus) => {
    switch (columnId) {
      case 'BACKLOG':
        return {
          bg: 'var(--status-backlog-bg)',
          border: 'var(--status-backlog-border)',
          text: 'var(--status-backlog-text)',
          pill: 'var(--status-backlog-pill)',
        };
      case 'TODO':
        return {
          bg: 'var(--status-todo-bg)',
          border: 'var(--status-todo-border)',
          text: 'var(--status-todo-text)',
          pill: 'var(--status-todo-pill)',
        };
      case 'IN_PROGRESS':
        return {
          bg: 'var(--status-progress-bg)',
          border: 'var(--status-progress-border)',
          text: 'var(--status-progress-text)',
          pill: 'var(--status-progress-pill)',
        };
      case 'IN_REVIEW':
        return {
          bg: 'var(--status-review-bg)',
          border: 'var(--status-review-border)',
          text: 'var(--status-review-text)',
          pill: 'var(--status-review-pill)',
        };
      case 'DONE':
        return {
          bg: 'var(--status-done-bg)',
          border: 'var(--status-done-border)',
          text: 'var(--status-done-text)',
          pill: 'var(--status-done-pill)',
        };
    }
  };

  const isOverdue = (dateStr: string) => {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateStr);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  };

  return (
    <div className="kanban-board">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.id);
        const colStyle = getColumnStyle(column.id);
        const isDraggingOver = draggedOverColumn === column.id;

        return (
          <div
            key={column.id}
            className={`board-column ${isDraggingOver ? 'drag-over' : ''}`}
            style={{
              backgroundColor: colStyle.bg,
              borderColor: isDraggingOver ? 'var(--color-primary)' : colStyle.border,
            }}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div
              className="column-header"
              style={{
                borderBottom: `1px solid ${colStyle.border}`,
                color: colStyle.text,
              }}
            >
              <div className="column-title">
                {column.title}
              </div>
              <div
                className="column-count"
                style={{
                  backgroundColor: colStyle.pill,
                  color: colStyle.text,
                }}
              >
                {columnTasks.length}
              </div>
            </div>

            <div className="cards-container">
              {columnTasks.length === 0 ? (
                <div
                  className="empty-state"
                  style={{
                    padding: '1.5rem 0.5rem',
                    border: `1.5px dashed ${colStyle.border}`,
                  }}
                >
                  <ClipboardList size={24} style={{ opacity: 0.4 }} />
                  <span style={{ fontSize: '0.75rem' }}>No tasks here</span>
                </div>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate) && task.status !== 'DONE';

                  return (
                    <div
                      key={task.id}
                      className="task-card"
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onClick={() => onTaskClick(task)}
                    >
                      <div className="card-header">
                        <span
                          className="card-priority"
                          style={getPriorityStyle(task.priority)}
                        >
                          {task.priority}
                        </span>
                      </div>
                      <div className="card-title">{task.title}</div>
                      <div className="card-footer">
                        <div className={`due-date-wrapper ${overdue ? 'overdue' : ''}`}>
                          <Calendar size={12} />
                          <span>
                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            }) : 'No date'}
                          </span>
                        </div>
                        {task.timeEstimated > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--text-secondary)' }} title="Logged / Estimated Hours">
                            <Clock size={10} />
                            <span>{task.timeLogged}/{task.timeEstimated}h</span>
                          </div>
                        )}
                        {task.assignee && (
                          <div className="card-assignee" title={task.assignee}>
                            <User size={10} style={{ marginRight: '2px', display: 'inline' }} />
                            {task.assignee}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
