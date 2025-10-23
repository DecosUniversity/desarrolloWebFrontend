import React from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'

export default function Login(){
  const { register, handleSubmit } = useForm()
  const onSubmit = async data => {
    try {
      const resp = await axios.post('http://localhost:4000/auth/login', data)
      const { accessToken, refreshToken } = resp.data
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
      alert('Logged in')
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="field">
          <label>Email</label>
          <input {...register('email', { required: true })} />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" {...register('password', { required: true })} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" type="submit">Login</button>
          <button type="button" className="btn secondary" onClick={()=>{localStorage.clear(); alert('Cleared tokens')}}>Clear Tokens</button>
        </div>
      </form>
    </div>
  )
}
