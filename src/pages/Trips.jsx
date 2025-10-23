import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Trips(){
  const [trips, setTrips] = useState([])
  useEffect(()=>{
    axios.get('http://localhost:4000/trips').then(r=>setTrips(r.data || []))
  },[])
  return (
    <div>
      <h2>Available Trips</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {trips.map(t=> (
          <div key={t.id} className="trip-item card">
            <div>
              <div style={{ fontWeight: 700 }}>{t.origin} → {t.destination}</div>
              <div className="small muted">Depart: {new Date(t.departAt).toLocaleString()}</div>
            </div>
            <div className="center">
              <div style={{ marginRight: 12 }} className="status">${t.price}</div>
              <div className="small muted">Bus {t.busId}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
