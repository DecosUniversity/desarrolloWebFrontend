import axios from 'axios'

let accessToken = null
let logoutHandler = null
let refreshHandler = null

export function registerLogoutHandler(fn){ logoutHandler = fn }
export function registerRefreshHandler(fn){ refreshHandler = fn }
export function setAccessToken(token){ accessToken = token }

const instance = axios.create({ baseURL: 'http://localhost:4000' })

instance.interceptors.request.use(cfg => {
  if(accessToken) cfg.headers = { ...(cfg.headers||{}), Authorization: `Bearer ${accessToken}` }
  return cfg
})

let isRefreshing = false
let refreshQueue = []

async function doRefresh(){
  if(isRefreshing) return new Promise((res, rej)=> refreshQueue.push({ res, rej }))
  isRefreshing = true
  try{
    const refreshToken = localStorage.getItem('refreshToken')
    if(!refreshToken) throw new Error('no refresh token')
    const resp = await axios.post('http://localhost:4000/auth/refresh', { refreshToken })
  const { accessToken: newAccess } = resp.data
  accessToken = newAccess
  localStorage.setItem('accessToken', newAccess)
  // notify any listener (AuthProvider) that a new access token exists
  try{ if(typeof refreshHandler === 'function') refreshHandler(newAccess) } catch(e){ /* ignore */ }
    refreshQueue.forEach(q=>q.res(newAccess)); refreshQueue = []
    return newAccess
  } catch (err){
    refreshQueue.forEach(q=>q.rej(err)); refreshQueue = []
    if(logoutHandler) logoutHandler()
    throw err
  } finally{ isRefreshing = false }
}

instance.interceptors.response.use(r => r, async err => {
  const orig = err.config
  if(err.response && err.response.status === 401 && !orig._retry){
    orig._retry = true
    try{
      const newAccess = await doRefresh()
      orig.headers['Authorization'] = `Bearer ${newAccess}`
      return instance(orig)
    } catch (e){
      return Promise.reject(e)
    }
  }
  return Promise.reject(err)
})

export default instance
