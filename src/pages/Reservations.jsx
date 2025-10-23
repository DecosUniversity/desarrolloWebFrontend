import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Reservations(){
  const [reservations, setReservations] = useState([])
  useEffect(()=>{
    const token = localStorage.getItem('accessToken')
    axios.get('http://localhost:4000/reservations', { headers: { Authorization: `Bearer ${token}` }}).then(r=>setReservations(r.data || []))
  },[])
  return (
    <div>
      <h2>My Reservations</h2>
      <div style={{ display: 'grid', gap: 8 }}>
        {reservations.map(r=> (
          <div key={r.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>Trip {r.tripId} - Seat {r.seat}</div>
              <div className="small muted">{new Date(r.createdAt).toLocaleString()}</div>
            </div>
            <div className="small muted">Status: {r.status || 'confirmed'}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
