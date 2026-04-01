import api from './index'

export const checkFavorite    = (videoId) => api.get(`/videos/${videoId}/favorite`)
export const favoriteVideo    = (videoId) => api.post(`/videos/${videoId}/favorite`)
export const unfavoriteVideo  = (videoId) => api.delete(`/videos/${videoId}/favorite`)
export const getMyFavorites   = (params)  => api.get('/favorites', { params })
