import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Login from './pages/Login'
import Trips from './pages/Trips'
import Reservations from './pages/Reservations'
import NewReservation from './pages/NewReservation'

export default function App(){
  return (
    <div>
      <div className="container">
        <nav className="appbar card">
          <div>
            <Link to="/">Trips</Link>
            <Link to="/reservations">My Reservations</Link>
            <Link to="/reserve">New Reservation</Link>
          </div>
          <div>
            <Link to="/login" className="small muted">Login</Link>
          </div>
        </nav>

        <main style={{ marginTop: 16 }}>
          <Routes>
            <Route path="/" element={<Trips/>} />
            <Route path="/login" element={<Login/>} />
            <Route path="/reservations" element={<Reservations/>} />
            <Route path="/reserve" element={<NewReservation/>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
