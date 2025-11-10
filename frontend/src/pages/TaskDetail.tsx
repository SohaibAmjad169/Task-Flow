import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Timer from '../components/Timer'
import { getTaskApi, deleteTaskApi } from '../api/authApi'
import { useSocket } from '../context/SocketContext'

interface Task {
  _id: string
  title: string
  description?: string
  totalElapsed: number
  activeTimers: Array<{ userId: string; startedAt: string }>
  members: string[]
}

const TaskDetail: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const socket = useSocket()
  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    loadTask()
  }, [id])

  useEffect(() => {
    if (!socket || !id) return

    socket.emit('join:task', { taskId: id })

    socket.on('task:timers:update', (data: any) => {
      if (data.taskId === id) {
        setTask((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            totalElapsed: data.totalElapsed,
            activeTimers: data.activeTimers
          }
        })
      }
    })

    socket.on('task:updated', (updatedTask: Task) => {
      if (updatedTask._id === id) {
        setTask(updatedTask)
      }
    })

    socket.on('task:deleted', ({ taskId }: { taskId: string }) => {
      if (taskId === id) {
        toast.success('Task was deleted')
        navigate('/')
      }
    })

    return () => {
      socket.emit('leave:task', { taskId: id })
      socket.off('task:timers:update')
      socket.off('task:updated')
      socket.off('task:deleted')
    }
  }, [socket, id])

  const loadTask = async () => {
    try {
      const response = await getTaskApi(id!)
      setTask(response.data.task)
    } catch (error: any) {
      toast.error('Failed to load task')
      if (error.response?.status === 404) {
        navigate('/')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      await deleteTaskApi(id!)
      toast.success('Task deleted successfully')
      navigate('/')
    } catch (error) {
      toast.error('Failed to delete task')
    }
  }

  if (loading) {
    return <div className="text-center py-20">Loading task...</div>
  }

  if (!task) {
    return <div className="text-center py-20">Task not found</div>
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white p-6 shadow-lg rounded-xl">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h2 className="text-3xl font-semibold">{task.title}</h2>
            {task.description && (
              <p className="text-gray-600 mt-2">{task.description}</p>
            )}
          </div>
          <button
            onClick={handleDelete}
            className="ml-4 text-red-500 hover:text-red-700 font-semibold"
          >
            Delete
          </button>
        </div>

        <div className="border-t pt-4">
          <Timer taskId={id!} task={task} />
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold mb-2">Statistics</h3>
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-gray-600">Total Time:</span>{' '}
              <span className="font-semibold">
                {Math.floor(task.totalElapsed / 3600)}h {Math.floor((task.totalElapsed % 3600) / 60)}m
              </span>
            </p>
            <p>
              <span className="text-gray-600">Active Timers:</span>{' '}
              <span className="font-semibold">{task.activeTimers.length}</span>
            </p>
            <p>
              <span className="text-gray-600">Collaborators:</span>{' '}
              <span className="font-semibold">{task.members.length}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskDetail
