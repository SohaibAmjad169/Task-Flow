import React, { createContext, useContext, useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

const SocketContext = createContext<Socket | null>(null)

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      console.log('No token found, skipping socket connection')
      return
    }

    console.log('Connecting to socket...')
    const s = io(import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    })

    s.on('connect', () => {
      console.log('✅ Socket connected, ID:', s.id)
    })

    s.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err.message)
    })

    s.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason)
    })

    setSocket(s)

    return () => {
      console.log('Disconnecting socket...')
      s.disconnect()
    }
  }, [])

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
}

export const useSocket = () => useContext(SocketContext)
