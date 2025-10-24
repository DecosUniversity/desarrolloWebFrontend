import React, { useEffect, useState } from 'react'
import axios from 'axios'
import formatDate from '../utils/formatDate'
import ReservationReceipt from '../components/ReservationReceipt'

export default function Reservations(){
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedReservation, setSelectedReservation] = useState(null)
  useEffect(()=>{
    const token = localStorage.getItem('accessToken')
    axios.get('http://localhost:4000/reservations', { headers: { Authorization: `Bearer ${token}` }})
      .then(r=> setReservations(r.data || []))
      .catch(()=> setReservations([]))
      .finally(()=> setLoading(false))
  },[])

  const statusText = (status) => {
    if (!status) return 'confirmado'
    const s = String(status).toLowerCase()
    if (s === 'confirmed') return 'confirmado'
    if (s === 'pending') return 'pendiente'
    if (s === 'cancelled' || s === 'canceled') return 'cancelado'
    return status
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Mis Reservas</h2>
      <div className="grid gap-3">
        {loading ? (
          <div className="text-gray-600">Cargando...</div>
        ) : reservations.length === 0 ? (
          <div className="p-4 text-center text-gray-600">Sin reservas</div>
        ) : (
          reservations.map(r=> (
            <div key={r.id} className="p-4 border rounded bg-white shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">{r.trip ? `${r.trip.origin} → ${r.trip.destination}` : `Viaje ${r.tripId}`}</div>
                  <div className="text-sm">Asiento {r.seat}</div>
                </div>
                <div className="text-sm text-gray-500">{formatDate(r.createdAt)}</div>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="text-sm text-gray-600">Estado: {statusText(r.status)}</div>
                <div>
                  <button onClick={()=>setSelectedReservation(r)} className="px-3 py-1 bg-blue-600 text-white rounded">Ver</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedReservation && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-gray-100 p-4 rounded w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold">Detalle de reserva</h3>
              <button onClick={()=>setSelectedReservation(null)} className="px-2 py-1 bg-gray-300 rounded">Cerrar</button>
            </div>
            <ReservationReceipt reservation={selectedReservation} />
          </div>
        </div>
      )}
    </div>
  )
}
