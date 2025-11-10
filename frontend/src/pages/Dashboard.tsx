import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Grid3x3, List, Plus } from 'lucide-react'
import TaskCard from '../components/TaskCard'
import TaskListView from '../components/TaskListView'
import { fetchTasksApi, createTaskApi } from '../api/authApi'
import { useSocket } from '../context/SocketContext'
import type { Task, Priority, Status, ViewMode } from '../types/task'

const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDescription, setNewTaskDescription] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium')
  const [newTaskStatus, setNewTaskStatus] = useState<Status>('not-started')
  const socket = useSocket()
  const navigate = useNavigate()

  useEffect(() => {
    loadTasks()
  }, [])

  useEffect(() => {
    if (!socket || tasks.length === 0) return

    console.log('Joining task rooms for', tasks.length, 'tasks')
    
    tasks.forEach(task => {
      console.log('Joining room for task:', task._id, task.title)
      socket.emit('join:task', { taskId: task._id })
    })

    return () => {
      console.log('Leaving task rooms')
      tasks.forEach(task => {
        socket.emit('leave:task', { taskId: task._id })
      })
    }
  }, [socket, JSON.stringify(tasks.map(t => t._id))])

  useEffect(() => {
    if (!socket) return

    console.log('Setting up socket listeners')

    socket.on('task:created', (task: Task) => {
      console.log('Socket: task created', task)
      setTasks((prev) => [...prev, task])
      // Immediately join the room for the new task
      if (socket) {
        console.log('Immediately joining room for new task:', task._id)
        socket.emit('join:task', { taskId: task._id })
      }
      toast.success('New task added!')
    })

    socket.on('task:updated', (task: Task) => {
      console.log('Socket: task updated', task)
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)))
      toast.success('Task updated!')
    })

    socket.on('task:timers:update', ({ taskId, totalElapsed, activeTimers }: any) => {
      console.log('Socket: timers update', { taskId, totalElapsed, activeTimers })
      setTasks((prev) => {
        const updated = prev.map((t) => 
          t._id === taskId ? { ...t, totalElapsed, activeTimers } : t
        )
        console.log('Updated tasks after timer change:', updated.find(t => t._id === taskId))
        return updated
      })
    })

    socket.on('task:deleted', ({ taskId }: { taskId: string }) => {
      console.log('Socket: task deleted', taskId)
      setTasks((prev) => prev.filter((t) => t._id !== taskId))
      toast.success('Task deleted')
    })

    return () => {
      console.log('Cleaning up socket listeners')
      socket.off('task:created')
      socket.off('task:updated')
      socket.off('task:timers:update')
      socket.off('task:deleted')
    }
  }, [socket])

  const loadTasks = async () => {
    try {
      const response = await fetchTasksApi()
      setTasks(response.data.tasks || [])
    } catch (error: any) {
      toast.error('Failed to load tasks')
      if (error.response?.status === 401) {
        localStorage.removeItem('token')
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    try {
      await createTaskApi({
        title: newTaskTitle,
        description: newTaskDescription,
        priority: newTaskPriority,
        status: newTaskStatus
      })
      setNewTaskTitle('')
      setNewTaskDescription('')
      setNewTaskPriority('medium')
      setNewTaskStatus('not-started')
      setShowCreateModal(false)
      toast.success('Task created successfully!')
    } catch (error) {
      toast.error('Failed to create task')
    }
  }

  if (loading) {
    return <div className="text-center py-20">Loading tasks...</div>
  }

  return (
    <div className="min-h-screen">
      <div className="glass rounded-2xl p-6 mb-8 shadow-xl fade-in-up">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold gradient-text mb-2">My Tasks</h2>
            <div className="flex items-center gap-4">
              <p className="text-slate-600 text-sm">
                <span className="font-semibold text-lg text-indigo-600">{tasks.length}</span> task{tasks.length !== 1 ? 's' : ''} total
              </p>
              <div className="h-4 w-px bg-slate-300"></div>
              <p className="text-slate-600 text-sm">
                <span className="font-semibold text-lg text-emerald-600">
                  {tasks.filter(t => t.status === 'completed').length}
                </span> completed
              </p>
              <div className="h-4 w-px bg-slate-300"></div>
              <p className="text-slate-600 text-sm">
                <span className="font-semibold text-lg text-blue-600">
                  {tasks.filter(t => t.status === 'in-progress').length}
                </span> in progress
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-1.5 shadow-inner">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'list' 
                    ? 'bg-white shadow-lg text-indigo-600 transform scale-105' 
                    : 'text-slate-500 hover:text-indigo-600 hover:bg-white/50'
                }`}
                title="List View"
              >
                <List className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === 'grid' 
                    ? 'bg-white shadow-lg text-indigo-600 transform scale-105' 
                    : 'text-slate-500 hover:text-indigo-600 hover:bg-white/50'
                }`}
                title="Grid View"
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all"
            >
              <Plus className="w-5 h-5" />
              New Task
            </button>
          </div>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center shadow-xl fade-in-up">
          <div className="float mb-6">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
              <Plus className="w-12 h-12 text-indigo-500" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-slate-700 mb-2">No tasks yet</h3>
          <p className="text-slate-500 mb-6">Create your first task to get started!</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary px-6 py-3 rounded-xl font-semibold text-white shadow-lg hover:shadow-2xl hover:scale-105 transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create First Task
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="fade-in-up">
          <TaskListView tasks={tasks} />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task, index) => (
            <div key={task._id} className="fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <TaskCard task={task} />
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 fade-in-up">
          <div className="glass p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 transform scale-100 hover:scale-[1.02] transition-transform">
            <h3 className="text-2xl font-bold gradient-text mb-6">Create New Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-5">
              <div>
                <input
                  type="text"
                  placeholder="Task Title"
                  className="w-full border-2 border-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white shadow-sm"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <textarea
                  placeholder="Task Description (optional)"
                  className="w-full border-2 border-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white shadow-sm resize-none"
                  rows={3}
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Priority</label>
                  <select
                    className="w-full border-2 border-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white shadow-sm cursor-pointer"
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                  >
                    <option value="low">🟢 Low</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="high">🟠 High</option>
                    <option value="urgent">🔴 Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                  <select
                    className="w-full border-2 border-slate-200 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white shadow-sm cursor-pointer"
                    value={newTaskStatus}
                    onChange={(e) => setNewTaskStatus(e.target.value as Status)}
                  >
                    <option value="not-started">Not Started</option>
                    <option value="in-progress">In Progress</option>
                    <option value="on-hold">On Hold</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 border-2 border-slate-300 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-50 hover:border-slate-400 transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-2xl"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
