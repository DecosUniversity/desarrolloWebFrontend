import React, { useEffect, useState } from 'react'
import api from '../api/axiosClient'
import { useToast } from '../components/ToastProvider'

export default function AdminPanel(){
  const toast = useToast()
  const [buses, setBuses] = useState([])
  const [trips, setTrips] = useState([])
  const [activeTab, setActiveTab] = useState('buses') // 'buses' | 'trips'
  const [users, setUsers] = useState([])
  const [queues, setQueues] = useState(['emails','reservations'])
  const [selectedQueue, setSelectedQueue] = useState('emails')
  const [queueCounts, setQueueCounts] = useState(null)
  const [queueJobs, setQueueJobs] = useState([])
  const [queueStatus, setQueueStatus] = useState('waiting')
  const [queuePage, setQueuePage] = useState(0)
  const [queuePageSize, setQueuePageSize] = useState(10)
  const [jobDetail, setJobDetail] = useState(null)
  // normalize jobs for rendering: API may return an array or an object { jobs: [...] }
  const jobsToRender = Array.isArray(queueJobs) ? queueJobs : (queueJobs && Array.isArray(queueJobs.jobs) ? queueJobs.jobs : [])

  // bus form
  const [plate, setPlate] = useState('')
  const [capacity, setCapacity] = useState(40)

  // trip form
  const [busId, setBusId] = useState('')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [departAt, setDepartAt] = useState('')
  const [price, setPrice] = useState(10)

  useEffect(()=>{
    let mounted = true
    async function load(){
      try{
        const resp = await api.get('/admin/buses')
        if(!mounted) return
        setBuses(resp.data || [])
      } catch(e){
        // ignore
      }
    }
    load()
    return ()=> { mounted = false }
  }, [])

  // load available queues from backend
  useEffect(()=>{
    let mounted = true
    async function loadQueues(){
      try{
        const resp = await api.get('/admin/queues')
        if(!mounted) return
        setQueues(Array.isArray(resp.data) ? resp.data : ['emails','reservations'])
      } catch(e){
        // fallback to default
        setQueues(['emails','reservations'])
      }
    }
    loadQueues()
    return ()=>{ mounted = false }
  }, [])

  useEffect(()=>{
    let mounted = true
    async function load(){
      try{
        const resp = await api.get('/admin/trips')
        if(!mounted) return
        setTrips(resp.data || [])
      } catch(e){
        // ignore
      }
    }
    load()
    return ()=> { mounted = false }
  }, [])

  useEffect(()=>{
    let mounted = true
    async function load(){
      try{
        const resp = await api.get('/admin/users')
        if(!mounted) return
        setUsers(resp.data || [])
      } catch(e){
        // ignore
      }
    }
    load()
    return ()=> { mounted = false }
  }, [])

  // load queues when tab active or selectedQueue/status/page changes
  useEffect(()=>{
    if(activeTab !== 'queues') return
    let mounted = true
    ;(async ()=>{
      const counts = await loadQueueCounts(selectedQueue)
      const jobs = await loadQueueJobs(selectedQueue, { status: queueStatus, page: queuePage, pageSize: queuePageSize })
      if(!mounted) return
      setQueueCounts(counts)
      setQueueJobs(jobs || [])
    })()
    return ()=>{ mounted = false }
  }, [activeTab, selectedQueue, queueStatus, queuePage, queuePageSize])

  async function handleCreateBus(e){
    e.preventDefault()
    if(!plate || !capacity) return toast.add('Placa y capacidad requeridas', { type: 'error' })
    try{
      const resp = await api.post('/admin/buses', { plate, capacity })
      toast.add('Bus creado', { type: 'success' })
      await reloadBuses()
      setPlate('')
      setCapacity(40)
    } catch(err){
      const msg = err?.response?.data?.error || err.message || 'Error'
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  async function handleCreateTrip(e){
    e.preventDefault()
    if(!busId || !origin || !destination || !departAt || !price) return toast.add('Todos los campos son obligatorios', { type: 'error' })
    try{
      const resp = await api.post('/admin/trips', { busId, origin, destination, departAt, price })
      toast.add('Viaje creado', { type: 'success' })
      // reset
      setBusId('')
      setOrigin('')
      setDestination('')
      setDepartAt('')
      setPrice(10)
      await reloadTrips()
    } catch(err){
      const msg = err?.response?.data?.error || err.message || 'Error'
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  async function reloadBuses(){
    try{
      const resp = await api.get('/admin/buses')
      setBuses(resp.data || [])
    } catch(e){ /* ignore */ }
  }

  async function reloadTrips(){
    try{
      const resp = await api.get('/admin/trips')
      setTrips(resp.data || [])
    } catch(e){ /* ignore */ }
  }

  // Bus update/delete
  async function handleUpdateBus(id, updates){
    try{
      await api.put(`/admin/buses/${id}`, updates)
      toast.add('Bus actualizado', { type: 'success' })
      await reloadBuses()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  async function handleDeleteBus(id){
    if(!confirm('Eliminar bus?')) return
    try{
      await api.delete(`/admin/buses/${id}`)
      toast.add('Bus eliminado', { type: 'success' })
      await reloadBuses()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  // Users
  async function reloadUsers(){
    try{
      const resp = await api.get('/admin/users')
      setUsers(resp.data || [])
    } catch(e){ /* ignore */ }
  }

  async function handleCreateUser(payload){
    try{
      await api.post('/admin/users', payload)
      toast.add('Usuario creado', { type: 'success' })
      await reloadUsers()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  async function handleUpdateUser(id, updates){
    try{
      await api.put(`/admin/users/${id}`, updates)
      toast.add('Usuario actualizado', { type: 'success' })
      await reloadUsers()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  async function handleDeleteUser(id){
    if(!confirm('Eliminar usuario?')) return
    try{
      await api.delete(`/admin/users/${id}`)
      toast.add('Usuario eliminado', { type: 'success' })
      await reloadUsers()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  // Trip update/delete
  async function handleUpdateTrip(id, updates){
    try{
      await api.put(`/admin/trips/${id}`, updates)
      toast.add('Viaje actualizado', { type: 'success' })
      await reloadTrips()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  async function handleDeleteTrip(id){
    if(!confirm('Eliminar viaje?')) return
    try{
      await api.delete(`/admin/trips/${id}`)
      toast.add('Viaje eliminado', { type: 'success' })
      await reloadTrips()
    } catch(e){
      const msg = e?.response?.data?.error || e.message
      toast.add(`Error: ${msg}`, { type: 'error' })
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Panel de administración</h2>

      {/* Tabs */}
      <div className="mb-6">
        <div className="inline-flex rounded bg-gray-100 p-1">
          <button type="button" onClick={()=>setActiveTab('buses')} className={`px-4 py-2 rounded ${activeTab==='buses' ? 'bg-white shadow' : 'text-gray-600'}`}>Buses</button>
          <button type="button" onClick={()=>setActiveTab('trips')} className={`px-4 py-2 rounded ${activeTab==='trips' ? 'bg-white shadow' : 'text-gray-600'}`}>Viajes</button>
          <button type="button" onClick={()=>setActiveTab('users')} className={`px-4 py-2 rounded ${activeTab==='users' ? 'bg-white shadow' : 'text-gray-600'}`}>Usuarios</button>
          <button type="button" onClick={()=>setActiveTab('queues')} className={`px-4 py-2 rounded ${activeTab==='queues' ? 'bg-white shadow' : 'text-gray-600'}`}>Colas</button>
        </div>
      </div>

      {activeTab === 'buses' && (
        <section className="mb-8">
          <h3 className="font-semibold mb-2">Crear Bus</h3>
          <form onSubmit={handleCreateBus} className="space-y-2">
          <div>
            <label className="block text-sm">Placa</label>
            <input value={plate} onChange={e=>setPlate(e.target.value)} className="border px-2 py-1 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm">Capacidad</label>
            <input type="number" value={capacity} onChange={e=>setCapacity(Number(e.target.value))} className="border px-2 py-1 rounded w-full" />
          </div>
          <div>
            <button className="px-4 py-2 bg-blue-600 text-white rounded">Crear Bus</button>
          </div>
          </form>
          <div className="mt-4">
          <h4 className="font-medium">Buses existentes</h4>
          <div className="space-y-2 mt-2">
            {buses.map(b => (
              <div key={b.id} className="border rounded p-2 flex justify-between items-center">
                <div>
                  <div className="font-semibold">{b.plate}</div>
                  <div className="text-sm text-gray-600">Capacidad: {b.capacity}</div>
                </div>
                <div className="space-x-2">
                  <button onClick={()=>{
                    const newPlate = prompt('Nueva placa', b.plate)
                    if(newPlate !== null) handleUpdateBus(b.id, { plate: newPlate })
                  }} className="px-2 py-1 bg-yellow-500 text-white rounded">Editar</button>
                  <button onClick={()=>handleDeleteBus(b.id)} className="px-2 py-1 bg-red-600 text-white rounded">Eliminar</button>
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>
      )}

      {activeTab === 'trips' && (
        <section>
          <h3 className="font-semibold mb-2">Crear Viaje</h3>
          <form onSubmit={handleCreateTrip} className="space-y-2">
          <div>
            <label className="block text-sm">Bus</label>
            <select value={busId} onChange={e=>setBusId(e.target.value)} className="border px-2 py-1 rounded w-full">
              <option value="">-- seleccionar --</option>
              {buses.map(b => <option key={b.id} value={b.id}>{b.plate} (cap {b.capacity})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm">Origen</label>
            <input value={origin} onChange={e=>setOrigin(e.target.value)} className="border px-2 py-1 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm">Destino</label>
            <input value={destination} onChange={e=>setDestination(e.target.value)} className="border px-2 py-1 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm">Fecha y hora de salida</label>
            <input type="datetime-local" value={departAt} onChange={e=>setDepartAt(e.target.value)} className="border px-2 py-1 rounded w-full" />
          </div>
          <div>
            <label className="block text-sm">Precio</label>
            <input type="number" value={price} onChange={e=>setPrice(Number(e.target.value))} className="border px-2 py-1 rounded w-full" />
          </div>
          <div>
            <button className="px-4 py-2 bg-green-600 text-white rounded">Crear Viaje</button>
          </div>
          </form>
          <div className="mt-4">
            <h4 className="font-medium">Viajes existentes</h4>
            <div className="space-y-2 mt-2">
              {trips.map(t => (
                <div key={t.id} className="border rounded p-2">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-semibold">{t.origin} → {t.destination}</div>
                      <div className="text-sm text-gray-600">Bus: {t.bus?.plate || t.busId} — Precio: {t.price} — Salida: {new Date(t.departAt).toLocaleString()}</div>
                    </div>
                    <div className="space-x-2">
                      <button onClick={()=>{
                        const newPrice = prompt('Nuevo precio', t.price)
                        if(newPrice !== null) handleUpdateTrip(t.id, { price: Number(newPrice) })
                      }} className="px-2 py-1 bg-yellow-500 text-white rounded">Editar</button>
                      <button onClick={()=>handleDeleteTrip(t.id)} className="px-2 py-1 bg-red-600 text-white rounded">Eliminar</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'users' && (
        <section>
          <h3 className="font-semibold mb-2">Usuarios</h3>
          <div className="mb-4">
            <h4 className="font-medium">Crear usuario</h4>
            <UserCreateForm onCreate={handleCreateUser} />
          </div>
          <div>
            <h4 className="font-medium mb-2">Usuarios existentes</h4>
            <div className="space-y-2">
              {users.map(u => (
                <div key={u.id} className="border rounded p-2 flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{u.email}</div>
                    <div className="text-sm text-gray-600">{u.name || '-'} — {u.role} — {new Date(u.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="space-x-2">
                    <button onClick={()=>{
                      const newName = prompt('Nuevo nombre', u.name || '')
                      const newRole = prompt('Nuevo role (ADMIN o TRAVELER)', u.role)
                      if(newRole && newName !== null) handleUpdateUser(u.id, { name: newName, role: newRole })
                    }} className="px-2 py-1 bg-yellow-500 text-white rounded">Editar</button>
                    <button onClick={()=>handleDeleteUser(u.id)} className="px-2 py-1 bg-red-600 text-white rounded">Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'queues' && (
        <section>
          <h3 className="font-semibold mb-2">Colas de trabajo</h3>
          <div className="mb-4 flex gap-4">
            {queues.map(q => (
              <button key={q} onClick={()=>setSelectedQueue(q)} className={`px-3 py-1 rounded ${selectedQueue===q ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>{q}</button>
            ))}
            <button onClick={async ()=>{ await loadQueueCounts(selectedQueue); const jobs = await loadQueueJobs(selectedQueue, { status: queueStatus, page: queuePage, pageSize: queuePageSize }); setQueueJobs(jobs || []) }} className="px-3 py-1 bg-gray-100 rounded">Refrescar</button>
          </div>
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div>
              <strong>Counts:</strong>
              <pre className="bg-gray-50 p-2 rounded mt-2">{queueCounts ? JSON.stringify(queueCounts, null, 2) : 'No data'}</pre>
            </div>
            <div>
              <label className="block text-sm">Estado</label>
              <select value={queueStatus} onChange={e=>{ setQueueStatus(e.target.value); setQueuePage(0) }} className="border px-2 py-1 rounded w-full">
                <option value="waiting">waiting</option>
                <option value="active">active</option>
                <option value="failed">failed</option>
                <option value="completed">completed</option>
                <option value="delayed">delayed</option>
              </select>
              <div className="mt-2 flex gap-2">
                <label className="text-sm">Tamaño página</label>
                <select value={queuePageSize} onChange={e=>{ setQueuePageSize(Number(e.target.value)); setQueuePage(0) }} className="border px-2 py-1 rounded">
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                </select>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-2">Jobs (page {queuePage + 1})</h4>
            <div className="space-y-2">
              {jobsToRender.length === 0 ? (
                <div className="p-2 text-gray-600">No jobs</div>
              ) : (
                jobsToRender.map(j => (
                  <div key={j.id} className="border rounded p-2 flex justify-between items-start">
                    <div style={{maxWidth: '70%'}}>
                      <div className="font-semibold">{j.name} — id: {j.id}</div>
                      <div className="text-sm text-gray-600">{j.failedReason || ''}</div>
                      <pre className="text-xs bg-white p-1 rounded mt-2 overflow-auto">{JSON.stringify(j.data, null, 2)}</pre>
                    </div>
                    <div className="space-y-2">
                      <button onClick={async ()=>{ const d = await api.get(`/admin/queues/${selectedQueue}/jobs/${j.id}`); setJobDetail(d.data) }} className="px-2 py-1 bg-blue-500 text-white rounded">Detalle</button>
                      <button onClick={()=>retryJob(selectedQueue, j.id)} className="px-2 py-1 bg-yellow-500 text-white rounded">Reintentar</button>
                      <button onClick={()=>removeJob(selectedQueue, j.id)} className="px-2 py-1 bg-red-600 text-white rounded">Eliminar</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <button onClick={()=>{ if(queuePage>0) setQueuePage(p=>p-1) }} className="px-2 py-1 bg-gray-200 rounded">Anterior</button>
              <button onClick={()=>setQueuePage(p=>p+1)} className="px-2 py-1 bg-gray-200 rounded">Siguiente</button>
            </div>
          </div>
          {jobDetail && (
            <div className="mt-4 border rounded p-3 bg-white">
              <h4 className="font-semibold">Detalle job {jobDetail.id}</h4>
              <div className="text-sm text-gray-600">Nombre: {jobDetail.name}</div>
              <div className="mt-2"><strong>Failed reason:</strong> {jobDetail.failedReason || '-'}</div>
              <div className="mt-2"><strong>Stacktrace:</strong><pre className="text-xs bg-gray-100 p-2 rounded max-h-48 overflow-auto">{(jobDetail.stacktrace || []).join('\n')}</pre></div>
              <div className="mt-2"><strong>Data:</strong><pre className="text-xs bg-gray-100 p-2 rounded max-h-48 overflow-auto">{JSON.stringify(jobDetail.data, null, 2)}</pre></div>
              <div className="mt-2"><button onClick={()=>setJobDetail(null)} className="px-2 py-1 bg-gray-200 rounded">Cerrar</button></div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

// Queue helpers
async function loadQueueCounts(queueName){
  try{
    const resp = await api.get(`/admin/queues/${queueName}/counts`)
    return resp.data
  } catch(e){ return null }
}
async function loadQueueJobs(queueName, { status = 'waiting', page = 0, pageSize = 50 } = {}){
  try{
    const offset = page * pageSize
    const resp = await api.get(`/admin/queues/${queueName}/jobs?status=${encodeURIComponent(status)}&limit=${pageSize}&offset=${offset}`)
    const d = resp.data
    if (Array.isArray(d)) return d
    if (d && Array.isArray(d.jobs)) return d.jobs
    if (d && Array.isArray(d.data)) return d.data
    return []
  } catch(e){ return [] }
}

async function retryJob(queueName, jobId){
  try{
    const resp = await api.post(`/admin/queues/${queueName}/jobs/${jobId}/retry`)
    if(resp.status === 200) alert('Reintento solicitado')
    else alert('Error al reintentar')
  } catch(e){ alert('Error') }
}

async function removeJob(queueName, jobId){
  try{
    const resp = await api.delete(`/admin/queues/${queueName}/jobs/${jobId}`)
    if(resp.status === 200) alert('El job fue eliminado')
    else alert('Error al eliminar')
  } catch(e){ alert('Error') }
}

function UserCreateForm({ onCreate }){
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('TRAVELER')
  return (
    <form onSubmit={e=>{ e.preventDefault(); onCreate({ email, name, password, role }); setEmail(''); setName(''); setPassword(''); setRole('TRAVELER') }} className="space-y-2">
      <div>
        <label className="text-sm">Correo</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} className="border px-2 py-1 rounded w-full" />
      </div>
      <div>
        <label className="text-sm">Nombre</label>
        <input value={name} onChange={e=>setName(e.target.value)} className="border px-2 py-1 rounded w-full" />
      </div>
      <div>
        <label className="text-sm">Contraseña</label>
        <input value={password} onChange={e=>setPassword(e.target.value)} type="password" className="border px-2 py-1 rounded w-full" />
      </div>
      <div>
        <label className="text-sm">Role</label>
        <select value={role} onChange={e=>setRole(e.target.value)} className="border px-2 py-1 rounded w-full">
          <option value="TRAVELER">TRAVELER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </div>
      <div>
        <button className="px-3 py-1 bg-blue-600 text-white rounded">Crear usuario</button>
      </div>
    </form>
  )
}
