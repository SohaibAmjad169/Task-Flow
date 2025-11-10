import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, Play, Square } from 'lucide-react'
import type { Task } from '../types/task'
import { startTimerApi, stopTimerApi } from '../api/authApi'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

interface Props {
  task: Task
}

const TaskCard: React.FC<Props> = ({ task }) => {
  const { user } = useAuth()
  const [loading, setLoading] = React.useState(false)
  const totalMinutes = Math.floor(task.totalElapsed / 60)
  const isActive = task.activeTimers && task.activeTimers.length > 0
  const isTimerRunning = task.activeTimers?.some((t: any) => t.userId === user?._id)

  React.useEffect(() => {
    console.log(`TaskCard ${task.title}: activeTimers updated`, task.activeTimers)
  }, [task.activeTimers, task.title])

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'urgent': return 'from-red-500 via-red-600 to-pink-600'
      case 'high': return 'from-orange-500 via-orange-600 to-amber-600'
      case 'medium': return 'from-yellow-400 via-amber-500 to-orange-400'
      case 'low': return 'from-green-400 via-emerald-500 to-teal-500'
      default: return 'from-gray-400 to-gray-500'
    }
  }

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed': return 'from-emerald-500 via-green-500 to-teal-600'
      case 'in-progress': return 'from-blue-500 via-indigo-500 to-purple-600'
      case 'on-hold': return 'from-amber-400 via-yellow-500 to-orange-500'
      case 'not-started': return 'from-slate-400 via-gray-500 to-slate-600'
      default: return 'from-gray-400 to-gray-500'
    }
  }

  const getPriorityBadgeColor = (priority?: string) => {
    switch (priority) {
      case 'urgent': return 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg shadow-red-500/30'
      case 'high': return 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/30'
      case 'medium': return 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white shadow-lg shadow-yellow-500/30'
      case 'low': return 'bg-gradient-to-r from-green-400 to-teal-500 text-white shadow-lg shadow-green-500/30'
      default: return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white'
    }
  }

  const handleTimerToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (loading) return
    
    setLoading(true)
    
    try {
      if (isTimerRunning) {
        await stopTimerApi(task._id)
        toast.success('Timer stopped')
      } else {
        await startTimerApi(task._id)
        toast.success('Timer started')
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Timer action failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Link
      to={`/task/${task._id}`}
      className="block glass p-6 rounded-2xl hover:shadow-2xl transition-all hover:scale-[1.02] transform border-2 border-transparent hover:border-indigo-200 group"
    >
      {/* Priority Top Bar */}
      <div className={`absolute top-0 left-0 w-full h-1.5 rounded-t-2xl bg-gradient-to-r ${getPriorityColor(task.priority)} shadow-lg`} />
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4 mt-1">
        <div className="flex items-center gap-3 flex-1">
          <div
            className={`w-3 h-3 rounded-full ${
              isActive ? 'bg-emerald-500 pulse-glow' : 'bg-slate-300'
            }`}
          />
          <h3 className="font-bold text-lg text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {task.title}
          </h3>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-slate-600 text-sm mb-4 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Badges */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <span className={`text-xs font-bold uppercase px-3 py-1.5 rounded-lg ${getStatusColor(task.status)} bg-gradient-to-r text-white`}>
          {(task.status || 'not-started').replace('-', ' ')}
        </span>
        <span className={`text-xs font-bold uppercase px-3 py-1.5 rounded-lg ${getPriorityBadgeColor(task.priority)}`}>
          {task.priority || 'medium'}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t-2 border-slate-100">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <div className="p-2 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg">
            <Clock className="w-4 h-4 text-indigo-600" />
          </div>
          <span>
            {totalMinutes > 0 ? `${totalMinutes} mins` : 'No time'}
          </span>
        </div>
        
        <button
          onClick={handleTimerToggle}
          disabled={loading}
          className={`p-2.5 rounded-xl transition-all disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:scale-110 ${
            isTimerRunning
              ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700'
              : 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700'
          }`}
          title={isTimerRunning ? 'Stop Timer' : 'Start Timer'}
        >
          {isTimerRunning ? (
            <Square className="w-5 h-5" fill="currentColor" />
          ) : (
            <Play className="w-5 h-5" fill="currentColor" />
          )}
        </button>
      </div>

      {/* Progress Bar */}
      {task.progress !== undefined && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
            <span>Progress</span>
            <span className="text-indigo-600">{task.progress}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden shadow-inner">
            <div
              className="h-2 rounded-full transition-all bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-lg"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Active Status */}
      {isActive && (
        <div className="mt-3 text-xs font-bold text-emerald-600 flex items-center gap-2 bg-gradient-to-r from-emerald-50 to-green-50 px-3 py-2 rounded-lg">
          <span className="w-2 h-2 bg-emerald-500 rounded-full pulse-glow"></span>
          {task.activeTimers!.length} timer{task.activeTimers!.length > 1 ? 's' : ''} running
        </div>
      )}
    </Link>
  )
}

export default TaskCard
