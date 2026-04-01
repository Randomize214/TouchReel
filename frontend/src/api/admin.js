import api from './index'

export const getStats       = ()         => api.get('/admin/stats')
export const getUsers       = (params)   => api.get('/admin/users', { params })
export const setUserStatus  = (id, s)    => api.put(`/admin/users/${id}/status`, { status: s })
export const deleteUser     = (id)       => api.delete(`/admin/users/${id}`)
export const getVideos      = (params)   => api.get('/admin/videos', { params })
export const setVideoStatus = (id, s)    => api.put(`/admin/videos/${id}/status`, { status: s })
export const deleteVideo    = (id)       => api.delete(`/admin/videos/${id}`)
