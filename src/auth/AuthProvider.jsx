import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { setAccessToken as setClientAccessToken, registerLogoutHandler } from '../api/axiosClient'
import { registerRefreshHandler } from '../api/axiosClient'

const AuthContext = createContext(null)

function parseJwt(token){
  if(!token) return null
  try{
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decodeURIComponent(escape(json)))
  } catch(e){
    try { return JSON.parse(atob(payload)) } catch(e){ return null }
  }
}

export function AuthProvider({ children }){
  const [accessToken, setAccessToken] = useState(()=>localStorage.getItem('accessToken'))
  const [refreshToken, setRefreshToken] = useState(()=>localStorage.getItem('refreshToken'))
  const [user, setUser] = useState(() => {
    try{ const t = localStorage.getItem('accessToken'); return parseJwt(t) } catch(e){ return null }
  })
  // expose role as a convenience (mirrors payload.role)
  const [role, setRole] = useState(() => {
    try{ const t = localStorage.getItem('accessToken'); const p = parseJwt(t); return p?.role || null } catch(e){ return null }
  })
  const logoutTimer = useRef(null)

  useEffect(()=>{
    // register logout callback so axiosClient can trigger logout on failed refresh
    registerLogoutHandler(() => doLogout())
    // update local state if axiosClient obtains a refreshed access token
    registerRefreshHandler((newAccess) => {
      setAccessToken(newAccess)
      const parsed = parseJwt(newAccess)
      setUser(parsed)
      setRole(parsed?.role || null)
    })
    // apply current access token to client
    setClientAccessToken(accessToken)
    scheduleAutoLogout(accessToken)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(()=>{
    setClientAccessToken(accessToken)
    scheduleAutoLogout(accessToken)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken])

  function scheduleAutoLogout(token){
    if(logoutTimer.current) clearTimeout(logoutTimer.current)
    if(!token) return
    const payload = parseJwt(token)
    if(!payload || !payload.exp) return
    const expiresAt = payload.exp * 1000
    const now = Date.now()
    const ms = expiresAt - now
    if(ms <= 0){
      doLogout()
    } else {
      logoutTimer.current = setTimeout(()=> doLogout(), ms + 1000)
    }
  }

  async function doLogin(email, password){
    const resp = await axios.post('http://localhost:4000/auth/login', { email, password })
    const { accessToken: a, refreshToken: r } = resp.data
    localStorage.setItem('accessToken', a)
    localStorage.setItem('refreshToken', r)
    setAccessToken(a)
    setRefreshToken(r)
    const parsed = parseJwt(a)
    setUser(parsed)
    setRole(parsed?.role || null)
    return resp.data
  }

  function doLogout(){
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setAccessToken(null)
    setRefreshToken(null)
    setUser(null)
    setRole(null)
    setClientAccessToken(null)
    if(logoutTimer.current) {
      clearTimeout(logoutTimer.current); logoutTimer.current = null
    }
  }

  const value = {
    accessToken,
    refreshToken,
    user,
    role,
    login: doLogin,
    logout: doLogout,
    isAuthenticated: !!accessToken,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(){
  return useContext(AuthContext)
}
