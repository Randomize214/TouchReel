import api from './index'

export const getFeed        = (params)         => api.get('/videos', { params })
export const search         = (params)         => api.get('/videos/search', { params })
export const getVideo       = (id)             => api.get(`/videos/${id}`)
export const getMyVideos    = (params)         => api.get('/videos/my', { params })
export const uploadVideo    = (formData, cfg)  => api.post('/videos', formData, cfg)
export const updateVideo    = (id, data)       => api.put(`/videos/${id}`, data)
export const deleteVideo    = (id)             => api.delete(`/videos/${id}`)
export const getUserVideos  = (userId, params) => api.get(`/users/${userId}/videos`, { params })
