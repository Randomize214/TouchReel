import api from './index'

export const register = (data)    => api.post('/auth/register', data)
export const login    = (data)    => api.post('/auth/login', data)
export const refresh  = (token)   => api.post('/auth/refresh', { refreshToken: token })
export const logout   = (token)   => api.post('/auth/logout', { refreshToken: token })
export const me       = ()        => api.get('/auth/me')
