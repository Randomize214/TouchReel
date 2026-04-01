import api from './index'

export const checkLike  = (videoId) => api.get(`/videos/${videoId}/like`)
export const likeVideo  = (videoId) => api.post(`/videos/${videoId}/like`)
export const unlikeVideo= (videoId) => api.delete(`/videos/${videoId}/like`)
