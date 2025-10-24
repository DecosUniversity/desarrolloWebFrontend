import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export default function RequireRole({ children, roles }){
  const auth = useAuth()
  if(!auth.isAuthenticated) return <Navigate to="/login" replace />
  const userRole = auth.role || auth.user?.role
  if(!userRole) return <Navigate to="/" replace />
  if(!roles.includes(userRole)) return <Navigate to="/" replace />
  return children
}
