import React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Trips from './pages/Trips'
import Reservations from './pages/Reservations'
import NewReservation from './pages/NewReservation'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import RequireRole from './auth/RequireRole'
import AdminPanel from './pages/AdminPanel'
import { ToastProvider } from './components/ToastProvider'
import ProtectedRoute from './auth/ProtectedRoute'

export default function App(){
  return (
    <div>
      <div className="max-w-4xl mx-auto mt-6 px-4">
        <AuthProvider>
          <ToastProvider>
            <Nav />

            <main className="mt-4">
              <Routes>
                <Route path="/" element={<Trips/>} />
                <Route path="/login" element={<Login/>} />
                <Route path="/reservations" element={<ProtectedRoute><Reservations/></ProtectedRoute>} />
                <Route path="/reserve" element={<ProtectedRoute><NewReservation/></ProtectedRoute>} />
                <Route path="/admin" element={<RequireRole roles={["ADMIN"]}><AdminPanel/></RequireRole>} />
              </Routes>
            </main>
          </ToastProvider>
        </AuthProvider>
      </div>
    </div>
  )
}

function Nav(){
  const auth = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    auth.logout()
    navigate('/login')
  }

  return (
  <nav className="rounded-lg shadow p-4 flex justify-between items-center bg-gradient-to-r from-purple-700 via-purple-600 to-purple-500 text-white">
      <div className="space-x-4">
        <Link to="/" className="text-white font-semibold">Viajes</Link>
        <Link to="/reservations" className="text-white font-semibold">Mis Reservas</Link>
        <Link to="/reserve" className="text-white font-semibold">Nueva Reserva</Link>
      </div>
      <div>
        {auth.isAuthenticated ? (
          <div className="flex items-center gap-4">
            <div className="text-sm text-white">{auth.user?.name || auth.user?.email || 'Usuario'}</div>
            {auth.role === 'ADMIN' && (
              <Link to="/admin" className="text-sm text-white font-semibold">Admin</Link>
            )}
            <button onClick={handleLogout} className="text-sm text-white">Cerrar sesión</button>
          </div>
        ) : (
          <Link to="/login" className="text-sm text-gray-600">Iniciar sesión</Link>
        )}
      </div>
    </nav>
  )
}
