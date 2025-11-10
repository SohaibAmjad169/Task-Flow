import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar: React.FC = () => {
  const { user, logout } = useAuth()

  return (
    <nav className="glass shadow-xl px-8 py-4 flex justify-between items-center border-b-2 border-white/20">
      <Link to="/" className="flex items-center gap-3 group">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-2xl transition-all group-hover:scale-110 flex items-center justify-center">
          <span className="text-white font-bold text-xl">T</span>
        </div>
        <span className="text-2xl font-bold gradient-text group-hover:scale-105 transition-transform">
          TaskFlow
        </span>
      </Link>
      <div className="flex items-center gap-4">
        {user && (
          <div className="text-sm font-medium text-slate-700 px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg">
            👋 <span className="font-bold text-indigo-600">{user.name}</span>
          </div>
        )}
        {user ? (
          <button 
            onClick={logout} 
            className="btn-primary text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-2xl hover:scale-105 transition-all"
          >
            Logout
          </button>
        ) : (
          <Link 
            to="/login" 
            className="btn-primary text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-2xl hover:scale-105 transition-all inline-block"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navbar
