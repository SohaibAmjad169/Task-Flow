import React from 'react'
import { Link } from 'react-router-dom'
import { Play, Square, Clock } from 'lucide-react'
import type { Task, Priority, Status } from '../types/task'
import { startTimerApi, stopTimerApi, updateTaskApi } from '../api/authApi'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

interface Props {
  tasks: Task[]
}

const TaskListView: React.FC<Props> = ({ tasks }) => {
  const { user } = useAuth()
  const [loadingTimers, setLoadingTimers] = React.useState<Set<string>>(new Set())
  const [liveTimes, setLiveTimes] = React.useState<Map<string, number>>(new Map())

  React.useEffect(() => {
    const interval = setInterval(() => {
      const newLiveTimes = new Map<string, number>()
      
      tasks.forEach((task) => {
        let liveTime = task.totalElapsed || 0

        if (task.activeTimers && task.activeTimers.length > 0) {
          task.activeTimers.forEach((timer: any) => {
            const startTime = new Date(timer.startedAt).getTime()
            const elapsed = Math.floor((Date.now() - startTime) / 1000)
            liveTime += elapsed
          })
        }

        newLiveTimes.set(task._id, liveTime)
      })

      setLiveTimes(newLiveTimes)
    }, 1000)

    return () => clearInterval(interval)
  }, [tasks])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-white shadow-sm'
      case 'high': return 'text-white shadow-sm'
      case 'medium': return 'text-white shadow-sm'
      case 'low': return 'text-white shadow-sm'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getPriorityBgColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#ef4444'
      case 'high': return '#f97316'
      case 'medium': return '#eab308'
      case 'low': return '#22c55e'
      default: return '#e5e7eb'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-white shadow-sm'
      case 'in-progress': return 'text-white shadow-sm'
      case 'on-hold': return 'text-white shadow-sm'
      case 'not-started': return 'text-white shadow-sm'
      default: return 'bg-gray-300 text-gray-700'
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981'
      case 'in-progress': return '#3b82f6'
      case 'on-hold': return '#f59e0b'
      case 'not-started': return '#9ca3af'
      default: return '#d1d5db'
    }
  }

  const handlePriorityChange = async (taskId: string, newPriority: Priority, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    try {
      await updateTaskApi(taskId, { priority: newPriority })
      toast.success('Priority updated')
    } catch (error) {
      toast.error('Failed to update priority')
    }
  }

  const handleStatusChange = async (taskId: string, newStatus: Status, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    try {
      await updateTaskApi(taskId, { status: newStatus })
      toast.success('Status updated')
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const handleDateChange = async (taskId: string, field: 'startDate' | 'dueDate', value: string, e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation()
    
    try {
      await updateTaskApi(taskId, { [field]: value })
      toast.success(`${field === 'startDate' ? 'Start' : 'Due'} date updated`)
    } catch (error) {
      toast.error('Failed to update date')
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  const isTimerRunning = (task: Task) => {
    return task.activeTimers?.some((t: any) => t.userId === user?._id)
  }

  const handleTimerToggle = async (task: Task, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (loadingTimers.has(task._id)) return
    
    setLoadingTimers(prev => new Set(prev).add(task._id))
    
    try {
      if (isTimerRunning(task)) {
        await stopTimerApi(task._id)
        toast.success('Timer stopped')
      } else {
        await startTimerApi(task._id)
        toast.success('Timer started')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Timer action failed')
    } finally {
      setLoadingTimers(prev => {
        const newSet = new Set(prev)
        newSet.delete(task._id)
        return newSet
      })
    }
  }

  return (
    <div className="glass rounded-2xl shadow-xl overflow-hidden border-2 border-white/20">
      <div className="grid grid-cols-10 gap-4 px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b-2 border-indigo-100 text-sm font-bold text-slate-700">
        <div className="col-span-3">📋 Task Name</div>
        <div className="col-span-1">📊 Status</div>
        <div className="col-span-1">🎯 Priority</div>
        <div className="col-span-1">📅 Start Date</div>
        <div className="col-span-1">⏰ Due Date</div>
        <div className="col-span-2">⏱️ Time Tracked</div>
        <div className="col-span-1">📈 Progress</div>
      </div>

      {tasks.length === 0 ? (
        <div className="px-6 py-12 text-center text-slate-500">
          <div className="text-4xl mb-3">📭</div>
          <p className="font-semibold">No tasks found. Create your first task!</p>
        </div>
      ) : (
        tasks.map((task) => (
          <Link
            key={task._id}
            to={`/task/${task._id}`}
            className="grid grid-cols-10 gap-4 px-6 py-5 border-b-2 border-slate-100 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all items-center group"
          >
            <div className="col-span-3 flex items-center gap-3">
              <div
                className={`w-3 h-3 rounded-full ${
                  task.activeTimers?.length > 0 ? 'bg-emerald-500 pulse-glow' : 'bg-slate-300'
                }`}
              />
              <div className="truncate">
                <div className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{task.title}</div>
                {task.description && (
                  <div className="text-xs text-slate-500 truncate mt-0.5">{task.description}</div>
                )}
              </div>
            </div>

            <div className="col-span-1" onClick={(e) => e.preventDefault()}>
              <select
                value={task.status || 'not-started'}
                onChange={(e) => {
                  e.stopPropagation()
                  handleStatusChange(task._id, e.target.value as Status, e as any)
                }}
                className={`w-full px-2.5 py-1.5 rounded-md text-xs font-bold cursor-pointer border-0 focus:ring-2 focus:ring-blue-400 ${getStatusColor(task.status || 'not-started')}`}
                style={{ 
                  appearance: 'none',
                  backgroundColor: getStatusBgColor(task.status || 'not-started'),
                  backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'white\' d=\'M6 9L1 4h10z\'/%3E%3C/svg%3E")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.5rem center',
                  paddingRight: '1.5rem',
                  minWidth: '110px'
                }}
              >
                <option value="not-started" style={{ background: '#9ca3af', color: 'white' }}>NOT STARTED</option>
                <option value="in-progress" style={{ background: '#3b82f6', color: 'white' }}>IN PROGRESS</option>
                <option value="on-hold" style={{ background: '#f59e0b', color: 'white' }}>ON HOLD</option>
                <option value="completed" style={{ background: '#10b981', color: 'white' }}>COMPLETED</option>
              </select>
            </div>

            <div className="col-span-1" onClick={(e) => e.preventDefault()}>
              <select
                value={task.priority || 'medium'}
                onChange={(e) => {
                  e.stopPropagation()
                  handlePriorityChange(task._id, e.target.value as Priority, e as any)
                }}
                className={`w-full px-2.5 py-1.5 rounded-md text-xs font-bold cursor-pointer border-0 focus:ring-2 focus:ring-blue-400 ${getPriorityColor(task.priority || 'medium')}`}
                style={{ 
                  appearance: 'none',
                  backgroundColor: getPriorityBgColor(task.priority || 'medium'),
                  backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 12 12\'%3E%3Cpath fill=\'white\' d=\'M6 9L1 4h10z\'/%3E%3C/svg%3E")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 0.5rem center',
                  paddingRight: '1.5rem',
                  minWidth: '90px'
                }}
              >
                <option value="low" style={{ background: '#22c55e', color: 'white' }}>LOW</option>
                <option value="medium" style={{ background: '#eab308', color: 'white' }}>MEDIUM</option>
                <option value="high" style={{ background: '#f97316', color: 'white' }}>HIGH</option>
                <option value="urgent" style={{ background: '#ef4444', color: 'white' }}>URGENT</option>
              </select>
            </div>

            {/* Start Date */}
            <div className="col-span-1" onClick={(e) => e.preventDefault()}>
              <input
                type="date"
                value={task.startDate ? new Date(task.startDate).toISOString().split('T')[0] : ''}
                onChange={(e) => handleDateChange(task._id, 'startDate', e.target.value, e)}
                className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer w-full"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Due Date */}
            <div className="col-span-1" onClick={(e) => e.preventDefault()}>
              <input
                type="date"
                value={task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''}
                onChange={(e) => handleDateChange(task._id, 'dueDate', e.target.value, e)}
                className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer w-full"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            {/* Time Tracked with Timer Controls */}
            <div className="col-span-2 flex items-center gap-3">
              <button
                onClick={(e) => handleTimerToggle(task, e)}
                disabled={loadingTimers.has(task._id)}
                className={`p-2 rounded-xl transition-all shadow-md hover:shadow-lg transform hover:scale-110 ${
                  isTimerRunning(task)
                    ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white'
                    : 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'
                } disabled:opacity-50`}
                title={isTimerRunning(task) ? 'Stop Timer' : 'Start Timer'}
              >
                {isTimerRunning(task) ? (
                  <Square className="w-4 h-4" fill="currentColor" />
                ) : (
                  <Play className="w-4 h-4" fill="currentColor" />
                )}
              </button>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                <div className="p-1.5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
                  <Clock className="w-4 h-4 text-indigo-600" />
                </div>
                <span>{formatTime(liveTimes.get(task._id) || task.totalElapsed || 0)}</span>
              </div>
            </div>

            <div className="col-span-1">
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-slate-200 rounded-full h-2.5 overflow-hidden shadow-inner">
                  <div
                    className="h-2.5 rounded-full transition-all bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-lg"
                    style={{ width: `${task.progress || 0}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-indigo-600 min-w-[35px]">{task.progress || 0}%</span>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  )
}

export default TaskListView
