import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { formatTime } from '../utils/formatTime'
import { startTimerApi, stopTimerApi } from '../api/authApi'
import { useAuth } from '../context/AuthContext'

interface Task {
  _id: string
  totalElapsed: number
  activeTimers: Array<{ userId: string; startedAt: string }>
}

interface Props {
  taskId: string
  task: Task
}

const Timer: React.FC<Props> = ({ taskId, task }) => {
  const { user } = useAuth()
  const [currentTime, setCurrentTime] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return
    const userTimer = task.activeTimers.find((t) => t.userId === user._id)
    setIsRunning(!!userTimer)
  }, [task.activeTimers, user])

  useEffect(() => {
    const interval = setInterval(() => {
      if (!task) return

      let liveTime = task.totalElapsed

      task.activeTimers.forEach((timer) => {
        const startTime = new Date(timer.startedAt).getTime()
        const elapsed = Math.floor((Date.now() - startTime) / 1000)
        liveTime += elapsed
      })

      setCurrentTime(liveTime)
    }, 100)

    return () => clearInterval(interval)
  }, [task])

  const handleToggleTimer = async () => {
    setLoading(true)
    try {
      if (isRunning) {
        await stopTimerApi(taskId)
        toast.success('Timer stopped')
      } else {
        await startTimerApi(taskId)
        toast.success('Timer started')
      }
    } catch (error: any) {
      if (error.response?.data?.error) {
        toast.error(error.response.data.error)
      } else {
        toast.error('Failed to toggle timer')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="text-5xl font-mono font-bold text-primary">
          {formatTime(currentTime)}
        </div>
        <button
          onClick={handleToggleTimer}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-semibold text-white transition disabled:opacity-50 ${
            isRunning
              ? 'bg-red-500 hover:bg-red-600'
              : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          {loading ? '...' : isRunning ? 'Stop Timer' : 'Start Timer'}
        </button>
      </div>

      {task.activeTimers.length > 0 && (
        <div className="text-sm text-gray-600">
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            {task.activeTimers.length} active timer{task.activeTimers.length > 1 ? 's' : ''} running
          </p>
        </div>
      )}
    </div>
  )
}

export default Timer
