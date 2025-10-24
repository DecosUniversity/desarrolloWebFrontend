import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '../auth/AuthProvider'
import { useToast } from '../components/ToastProvider'
import api from '../api/axiosClient'

export default function Login(){
  const { register, handleSubmit } = useForm()
  const auth = useAuth()
  const toast = useToast()
  const [mode, setMode] = useState('login') // 'login' | 'register'

  const onSubmit = async data => {
    try {
      if(mode === 'login'){
        await auth.login(data.email, data.password)
        toast.add('Has iniciado sesión', { type: 'success' })
        window.location.href = '/'
      } else {
        // register
        await api.post('/auth/register', { email: data.email, password: data.password, name: data.name })
        toast.add('Usuario creado, iniciando sesión...', { type: 'success' })
        // auto login
        await auth.login(data.email, data.password)
        window.location.href = '/'
      }
    } catch (err) {
      toast.add(err.response?.data?.error || err.message || 'Error', { type: 'error' })
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 max-w-md">
      <h2 className="text-2xl font-semibold mb-4">{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h2>
      <div className="mb-4">
        <button className={`px-3 py-1 rounded ${mode==='login' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`} onClick={()=>setMode('login')}>Entrar</button>
        <button className={`ml-2 px-3 py-1 rounded ${mode==='register' ? 'bg-green-600 text-white' : 'bg-gray-200'}`} onClick={()=>setMode('register')}>Crear cuenta</button>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3">
          <label className="text-sm text-gray-600">Correo</label>
          <input className="w-full mt-1 p-2 border rounded" {...register('email', { required: true })} />
        </div>
        {mode === 'register' && (
          <div className="mb-3">
            <label className="text-sm text-gray-600">Nombre</label>
            <input className="w-full mt-1 p-2 border rounded" {...register('name')} />
          </div>
        )}
        <div className="mb-3">
          <label className="text-sm text-gray-600">Contraseña</label>
          <input type="password" className="w-full mt-1 p-2 border rounded" {...register('password', { required: true, minLength: 6 })} />
        </div>
        <div className="flex gap-2">
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">{mode === 'login' ? 'Entrar' : 'Crear cuenta'}</button>
          <button type="button" className="bg-gray-200 px-4 py-2 rounded" onClick={()=>{localStorage.clear(); alert('Tokens eliminados')}}>Limpiar</button>
        </div>
      </form>
    </div>
  )
}
