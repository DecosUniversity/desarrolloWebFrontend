import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { useToast } from '../components/ToastProvider'
import formatDate from '../utils/formatDate'

export default function Trips(){
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [tripDetail, setTripDetail] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [view, setView] = useState('upcoming') // 'upcoming' | 'past' | 'all'
  const toast = useToast()

  useEffect(()=>{
    setLoading(true)
    axios.get('http://localhost:4000/trips')
      .then(r=> setTrips(r.data || []))
      .catch(err => {
        console.error('Error fetching trips', err)
        toast.add(err.response?.data?.message || 'Error cargando viajes', { type: 'error' })
      })
      .finally(()=> setLoading(false))
  },[])

  const filteredTrips = useMemo(()=>{
    if(!trips) return []
    const now = new Date()
    if(view === 'all') return trips.slice().sort((a,b)=> new Date(a.departAt) - new Date(b.departAt))
    if(view === 'past') return trips.filter(t => new Date(t.departAt).getTime() <= now.getTime()).slice().sort((a,b)=> new Date(b.departAt) - new Date(a.departAt))
    // upcoming
    return trips.filter(t => new Date(t.departAt).getTime() > now.getTime()).slice().sort((a,b)=> new Date(a.departAt) - new Date(b.departAt))
  }, [trips, view])

  if(loading) return <div className="text-gray-600">Cargando viajes...</div>

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Viajes disponibles</h2>
      <div className="mb-4 flex gap-2">
        <button onClick={()=>setView('upcoming')} className={`px-3 py-1 rounded ${view==='upcoming' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Futuros</button>
        <button onClick={()=>setView('past')} className={`px-3 py-1 rounded ${view==='past' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Pasados</button>
        <button onClick={()=>setView('all')} className={`px-3 py-1 rounded ${view==='all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Todos</button>
      </div>
      {filteredTrips.length === 0 ? (
        <div className="text-gray-600">No hay viajes para la vista seleccionada.</div>
      ) : (
        <div className="grid gap-4">
          {filteredTrips.map(t=> (
            <div key={t.id} className="flex items-center justify-between p-4 border rounded bg-white shadow-sm">
              <div>
                <div className="font-semibold">{t.origin} → {t.destination}</div>
                <div className="text-sm text-gray-500">
                  Salida: <b>{formatDate(t.departAt, { timeZone: 'UTC' })}</b>
                </div>
              </div>
              <div className="text-right">
                <div className="text-blue-600 font-bold">${t.price}</div>
                <div className="text-sm text-gray-500">Bus {t.busId}</div>
                <div className="mt-2">
                  <button onClick={async ()=>{
                    setSelectedTrip(t)
                    setLoadingDetail(true)
                    try{
                      const r = await axios.get(`http://localhost:4000/trips/${t.id}`)
                      setTripDetail(r.data)
                    } catch(err){
                      toast.add(err.response?.data?.error || 'Error cargando detalle', { type: 'error' })
                    } finally{ setLoadingDetail(false) }
                  }} className="px-3 py-1 bg-gray-100 rounded">Ver detalle</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTrip && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold">Detalle del viaje</h3>
              <button onClick={()=>{ setSelectedTrip(null); setTripDetail(null) }} className="px-2 py-1 bg-gray-200 rounded">Cerrar</button>
            </div>
            {loadingDetail ? (
              <div className="text-gray-600">Cargando detalle...</div>
            ) : tripDetail ? (
              <div>
                <div className="mb-2 font-semibold">{tripDetail.origin} → {tripDetail.destination}</div>
                <div className="text-sm text-gray-700">Salida: {formatDate(tripDetail.departAt)}</div>
                <div className="text-sm text-gray-700">Precio: <strong>${tripDetail.price}</strong></div>
                <div className="mt-3 p-3 border rounded bg-gray-50">
                  <h4 className="font-medium mb-2">Información del bus</h4>
                  <div><strong>Placa:</strong> {tripDetail.bus?.plate || tripDetail.busId}</div>
                  <div><strong>Capacidad:</strong> {tripDetail.bus?.capacity || 'N/A'}</div>
                  <div><strong>Asientos ocupados:</strong> {(tripDetail.reservations || []).length}</div>
                  <div><strong>Asientos disponibles:</strong> { (tripDetail.bus?.capacity || 0) - (tripDetail.reservations || []).length }</div>
                  <div className="mt-2"><strong>Asientos ocupados listados:</strong> { (tripDetail.reservations || []).map(r=> r.seat).sort((a,b)=>a-b).join(', ') || '-' }</div>
                </div>
              </div>
            ) : (
              <div className="text-gray-600">No se pudo cargar el detalle del viaje.</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
