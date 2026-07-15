import { useState, useEffect, useRef } from 'react';
import { KanbanBoard } from './components/KanbanBoard';
import { BacklogView } from './components/BacklogView';
import { TaskModal } from './components/TaskModal';
import { DashboardView } from './components/DashboardView';
import { MembersDirectory } from './components/MembersDirectory';
import type { Task, TaskStatus, ProjectStats, Member, MemberRole, ActivityLog } from './types';
import { 
  Kanban, 
  ListTodo, 
  Upload, 
  Download, 
  Plus, 
  Search, 
  FolderKanban,
  FolderOpen,
  LayoutDashboard,
  Users
} from 'lucide-react';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [view, setView] = useState<'DASHBOARD' | 'BOARD' | 'BACKLOG' | 'MEMBERS'>('DASHBOARD');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  
  // Selected task for Editing modal (null means creating new task)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load tasks and members from local storage
  useEffect(() => {
    const savedTasks = localStorage.getItem('jira_clone_tasks');
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        console.error('Failed to parse saved tasks', e);
      }
    }

    const savedMembers = localStorage.getItem('jira_clone_members');
    if (savedMembers) {
      try {
        setMembers(JSON.parse(savedMembers));
      } catch (e) {
        console.error('Failed to parse saved members', e);
      }
    }
  }, []);

  // Save tasks helper
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('jira_clone_tasks', JSON.stringify(newTasks));
  };

  // Save members helper
  const saveMembers = (newMembers: Member[]) => {
    setMembers(newMembers);
    localStorage.setItem('jira_clone_members', JSON.stringify(newMembers));
  };

  // Add Member
  const handleAddMember = (name: string, role: MemberRole) => {
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#ef4444', '#14b8a6'];
    const newMember: Member = {
      id: 'MEM-' + Math.floor(100 + Math.random() * 900),
      name,
      role,
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
    };
    saveMembers([...members, newMember]);
  };

  // Remove Member
  const handleRemoveMember = (id: string) => {
    const targetMember = members.find(m => m.id === id);
    if (!targetMember) return;
    
    // Unassign tasks assigned to this user
    const updatedTasks = tasks.map(t => {
      if (t.assignee.toLowerCase() === targetMember.name.toLowerCase()) {
        return {
          ...t,
          assignee: '',
          activities: [
            {
              id: 'UNASSIGN-' + Math.random(),
              user: 'System',
              action: `Unassigned due to team member deletion`,
              timestamp: new Date().toISOString()
            },
            ...(t.activities || [])
          ]
        };
      }
      return t;
    });

    saveTasks(updatedTasks);
    saveMembers(members.filter((m) => m.id !== id));
  };

  // Handle Create / Edit saving
  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'activities'> & { id?: string; activities?: ActivityLog[] }) => {
    const now = new Date().toISOString();
    if (taskData.id) {
      // Edit mode
      const updated = tasks.map((t) => {
        if (t.id === taskData.id) {
          return {
            ...t,
            ...taskData,
            updatedAt: now,
            activities: taskData.activities || t.activities || [],
          } as Task;
        }
        return t;
      });
      saveTasks(updated);
    } else {
      // Create mode
      const defaultActivity: ActivityLog = {
        id: 'INIT-' + Math.random(),
        user: 'You',
        action: 'Created task requirements',
        timestamp: now,
      };

      const newTask: Task = {
        ...taskData,
        id: 'TASK-' + Math.floor(1000 + Math.random() * 9000),
        timeEstimated: taskData.timeEstimated || 0,
        timeLogged: taskData.timeLogged || 0,
        activities: taskData.activities && taskData.activities.length > 0 
          ? taskData.activities 
          : [defaultActivity],
        createdAt: now,
        updatedAt: now,
      };
      saveTasks([...tasks, newTask]);
    }
  };

  // Handle Status change (e.g. from drag & drop)
  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    const updated = tasks.map((t) => {
      if (t.id === taskId) {
        return {
          ...t,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          activities: [
            {
              id: 'STATUS-' + Math.random(),
              user: 'You',
              action: `Changed status to ${newStatus.replace('_', ' ')}`,
              timestamp: new Date().toISOString()
            },
            ...(t.activities || [])
          ]
        };
      }
      return t;
    });
    saveTasks(updated);
  };

  // Handle Delete task
  const handleDeleteTask = (id: string) => {
    const filtered = tasks.filter((t) => t.id !== id);
    saveTasks(filtered);
  };

  // Import Tasks from uploaded JSON file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          const validTasks: Task[] = parsed.map((item: any, idx) => {
            return {
              id: item.id || `TASK-${1000 + idx}`,
              title: item.title || 'Untitled Task',
              description: item.description || '',
              status: ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'].includes(item.status) 
                ? item.status 
                : 'TODO',
              priority: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(item.priority)
                ? item.priority
                : 'MEDIUM',
              dueDate: item.dueDate || new Date().toISOString().split('T')[0],
              assignee: item.assignee || '',
              reporter: item.reporter || '',
              timeEstimated: parseFloat(item.timeEstimated) || 0,
              timeLogged: parseFloat(item.timeLogged) || 0,
              activities: Array.isArray(item.activities) ? item.activities : [],
              createdAt: item.createdAt || new Date().toISOString(),
              updatedAt: item.updatedAt || new Date().toISOString(),
            };
          });
          saveTasks(validTasks);
          alert(`Successfully imported ${validTasks.length} tasks!`);
        } else {
          alert('Invalid file format. Please upload a JSON array of tasks.');
        }
      } catch (err) {
        alert('Error parsing JSON file. Please check file formatting.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Export Tasks to JSON file
  const handleExportTasks = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `project-tasks-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Calculate dynamic stats
  const stats: ProjectStats = {
    total: tasks.length,
    backlog: tasks.filter(t => t.status === 'BACKLOG').length,
    todo: tasks.filter(t => t.status === 'TODO').length,
    inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
    inReview: tasks.filter(t => t.status === 'IN_REVIEW').length,
    done: tasks.filter(t => t.status === 'DONE').length,
    critical: tasks.filter(t => t.priority === 'CRITICAL').length,
    totalEstimatedHours: tasks.reduce((sum, t) => sum + (t.timeEstimated || 0), 0),
    totalLoggedHours: tasks.reduce((sum, t) => sum + (t.timeLogged || 0), 0),
  };

  // Apply filters
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand-section">
          <FolderKanban className="logo-icon" />
          <h1>Logmark <span>Jira Studio</span></h1>
        </div>
        <div className="header-actions">
          <div className="file-input-wrapper">
            <button className="btn btn-secondary">
              <Upload size={16} /> Upload JSON
            </button>
            <input 
              type="file" 
              accept=".json" 
              className="file-input" 
              onChange={handleFileUpload} 
              ref={fileInputRef}
            />
          </div>
          <button className="btn btn-secondary" onClick={handleExportTasks} disabled={tasks.length === 0}>
            <Download size={16} /> Export Tasks
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => {
              setSelectedTask(null);
              setIsModalOpen(true);
            }}
          >
            <Plus size={16} /> Create Task
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {/* Navigation tabs */}
        <section className="toolbar" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '0.5rem' }}>
          <div className="view-tabs" style={{ background: 'transparent', gap: '0.5rem' }}>
            <button
              className={`view-tab-btn ${view === 'DASHBOARD' ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)', borderRadius: '6px' }}
              onClick={() => setView('DASHBOARD')}
            >
              <LayoutDashboard size={14} /> Logmark Analytics
            </button>
            <button
              className={`view-tab-btn ${view === 'BOARD' ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)', borderRadius: '6px' }}
              onClick={() => setView('BOARD')}
            >
              <Kanban size={14} /> Kanban Board
            </button>
            <button
              className={`view-tab-btn ${view === 'BACKLOG' ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)', borderRadius: '6px' }}
              onClick={() => setView('BACKLOG')}
            >
              <ListTodo size={14} /> Backlog List
            </button>
            <button
              className={`view-tab-btn ${view === 'MEMBERS' ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)', borderRadius: '6px' }}
              onClick={() => setView('MEMBERS')}
            >
              <Users size={14} /> Team registry
            </button>
          </div>

          {/* Inline filters for boards and backlog list */}
          {(view === 'BOARD' || view === 'BACKLOG') && (
            <div className="search-filter-group">
              <div className="search-input-wrapper">
                <Search className="search-icon" />
                <input
                  type="text"
                  placeholder="Search summaries, requirements..."
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="select-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="ALL">All Priorities</option>
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
                <option value="CRITICAL">Critical Priority</option>
              </select>

              {view === 'BACKLOG' && (
                <select
                  className="select-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="BACKLOG">Backlog</option>
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="DONE">Done</option>
                </select>
              )}
            </div>
          )}
        </section>

        {/* View switching logic */}
        {view === 'DASHBOARD' ? (
          <DashboardView 
            tasks={tasks}
            members={members}
            stats={stats}
          />
        ) : view === 'MEMBERS' ? (
          <MembersDirectory 
            members={members}
            tasks={tasks}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        ) : filteredTasks.length === 0 && tasks.length > 0 ? (
          <div className="empty-state">
            <Search className="empty-state-icon" />
            <h3>No results matching filters</h3>
            <p>Try resetting priority selection or search query parameters.</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state" style={{ padding: '4rem 2rem' }}>
            <FolderOpen size={48} className="empty-state-icon" style={{ color: 'var(--color-primary)' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Workspace Empty</h3>
            <p style={{ maxWidth: '400px', margin: '0 auto' }}>
              Create your first task or upload a JSON config file to populate project requirements, priorities, and deadlines.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <div className="file-input-wrapper">
                <button className="btn btn-secondary">
                  <Upload size={16} /> Import Tasks
                </button>
                <input 
                  type="file" 
                  accept=".json" 
                  className="file-input" 
                  onChange={handleFileUpload} 
                  ref={fileInputRef}
                />
              </div>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setSelectedTask(null);
                  setIsModalOpen(true);
                }}
              >
                <Plus size={16} /> Create First Task
              </button>
            </div>
          </div>
        ) : view === 'BOARD' ? (
          <KanbanBoard
            tasks={filteredTasks}
            onTaskClick={(task) => {
              setSelectedTask(task);
              setIsModalOpen(true);
            }}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <BacklogView
            tasks={filteredTasks}
            onTaskClick={(task) => {
              setSelectedTask(task);
              setIsModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
          />
        )}
      </main>

      {/* Task Modal for CRUD Actions */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        members={members}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />
    </div>
  );
}
