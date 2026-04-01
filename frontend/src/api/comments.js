import api from './index'

export const getComments   = (videoId, params) => api.get(`/videos/${videoId}/comments`, { params })
export const postComment   = (videoId, data)   => api.post(`/videos/${videoId}/comments`, data)
export const deleteComment = (id)              => api.delete(`/comments/${id}`)
