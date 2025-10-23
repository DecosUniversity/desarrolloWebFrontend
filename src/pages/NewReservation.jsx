import React from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'

export default function NewReservation(){
  const { register, handleSubmit } = useForm()
  const onSubmit = async data => {
    try {
      const token = localStorage.getItem('accessToken')
      const resp = await axios.post('http://localhost:4000/reservations', data, { headers: { Authorization: `Bearer ${token}` }})
      alert('Reservation enqueued: ' + JSON.stringify(resp.data))
    } catch (err) {
      alert(err.response?.data?.message || 'Reservation failed')
    }
  }
  return (
    <div className="card" style={{ maxWidth: 520 }}>
      <h2>New Reservation</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="field">
          <label>Trip ID</label>
          <input type="number" {...register('tripId', { valueAsNumber: true })} />
        </div>
        <div className="field">
          <label>Seat</label>
          <input type="number" {...register('seat', { valueAsNumber: true })} />
        </div>
        <div>
          <button className="btn" type="submit">Reserve</button>
        </div>
      </form>
    </div>
  )
}
