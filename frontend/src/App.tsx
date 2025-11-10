import React from 'react'
import AppRoutes from './routes/AppRoutes'
import Navbar from './components/Navbar'

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-6 py-8">
        <AppRoutes />
      </main>
    </div>
  )
}

export default App
