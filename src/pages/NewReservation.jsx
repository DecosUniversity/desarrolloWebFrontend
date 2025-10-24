import React, { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import { useToast } from '../components/ToastProvider'
import formatDate from '../utils/formatDate'

export default function NewReservation(){
  const { register, handleSubmit, setValue } = useForm()
  const toast = useToast()

  const [trips, setTrips] = useState([])
  const [loadingTrips, setLoadingTrips] = useState(true)
  const [selectedTripId, setSelectedTripId] = useState(null)
  const [tripDetail, setTripDetail] = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  useEffect(()=>{
    setLoadingTrips(true)
    axios.get('http://localhost:4000/trips')
      .then(r=> {
        const all = r.data || []
        // filter out trips that have already departed
        const now = new Date()
        const upcoming = all.filter(t => {
          const d = new Date(t.departAt)
          return d.getTime() > now.getTime()
        })
        setTrips(upcoming)
      })
      .catch(err => toast.add(err.response?.data?.message || 'Error cargando viajes', { type: 'error' }))
      .finally(()=> setLoadingTrips(false))
  },[])

  useEffect(()=>{
    if(!selectedTripId) { setTripDetail(null); return }
    setLoadingDetail(true)
    axios.get(`http://localhost:4000/trips/${selectedTripId}`)
      .then(r=> setTripDetail(r.data))
      .catch(err => toast.add(err.response?.data?.message || 'Error cargando viaje', { type: 'error' }))
      .finally(()=> setLoadingDetail(false))
  },[selectedTripId, toast])

  // compute reserved seats set and available seats array
  const reservedSeats = useMemo(()=>{
    if(!tripDetail) return new Set()
    return new Set((tripDetail.reservations || []).map(r=> r.seat))
  },[tripDetail])

  const availableSeats = useMemo(()=>{
    if(!tripDetail) return []
    const capacity = tripDetail.bus?.capacity || 0
    const arr = []
    for(let s=1;s<=capacity;s++) if(!reservedSeats.has(s)) arr.push(s)
    return arr
  },[tripDetail, reservedSeats])

  useEffect(()=>{
    // when detail loads, prefill tripId field
    if(tripDetail) setValue('tripId', tripDetail.id)
  },[tripDetail, setValue])

  const onSubmit = async data => {
    try {
      const token = localStorage.getItem('accessToken')
      const payload = { tripId: Number(data.tripId), seat: Number(data.seat) }
      const resp = await axios.post('http://localhost:4000/reservations', payload, { headers: { Authorization: `Bearer ${token}` }})
      toast.add('Reserva enviada: ' + (resp.data?.jobId ? `job ${resp.data.jobId}` : 'OK'), { type: 'success' })
    } catch (err) {
      toast.add(err.response?.data?.error || err.response?.data?.message || 'Error al reservar', { type: 'error' })
    }
  }

  return (
    <div className="bg-white rounded p-4 max-w-lg shadow-sm">
      <h2 className="text-xl font-semibold mb-3">Nueva Reservación</h2>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3">
          <label className="text-sm text-gray-600">Viaje</label>
          {loadingTrips ? (
            <div className="text-gray-600">Cargando viajes...</div>
          ) : (
            <select className="w-full mt-1 p-2 border rounded" {...register('tripId', { valueAsNumber: true })} onChange={e=> setSelectedTripId(Number(e.target.value))}>
              <option value="">-- Selecciona un viaje --</option>
              {trips.map(t=> (
                <option key={t.id} value={t.id}>{t.origin} → {t.destination} — {formatDate(t.departAt, { timeZone: 'UTC' })} (${t.price})</option>
              ))}
            </select>
          )}
        </div>

        {selectedTripId && (
          <div className="mb-3 p-3 border rounded bg-gray-50">
            {loadingDetail ? (
              <div className="text-gray-600">Cargando información del viaje...</div>
            ) : tripDetail ? (
              <div>
                <div className="font-semibold">{tripDetail.origin} → {tripDetail.destination}</div>
                <div className="text-sm text-gray-500">Salida: {formatDate(tripDetail.departAt, { timeZone: 'UTC' })}</div>
                <div className="text-sm text-gray-700 mt-2">Precio: <span className="font-bold">${tripDetail.price}</span></div>
                <div className="text-sm text-gray-700">Bus: {tripDetail.bus?.plate || tripDetail.busId} (asientos: {tripDetail.bus?.capacity || 'N/A'})</div>
                <div className="text-sm text-gray-700 mt-2">Asientos disponibles: {availableSeats.length}</div>

                <div className="mt-3">
                  <label className="text-sm text-gray-600">Asiento</label>
                  {availableSeats.length === 0 ? (
                    <div className="text-red-600">No hay asientos disponibles</div>
                  ) : (
                    <select className="w-full mt-1 p-2 border rounded" {...register('seat', { valueAsNumber: true })}>
                      <option value="">-- Selecciona asiento --</option>
                      {availableSeats.map(s=> <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-gray-600">No se encontró información del viaje.</div>
            )}
          </div>
        )}

        <div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">Reservar</button>
        </div>
      </form>
    </div>
  )
}
