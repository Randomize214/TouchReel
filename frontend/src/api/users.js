import api from './index'

export const getProfile    = (id)    => api.get(`/users/${id}`)
export const updateMe      = (data)  => api.put('/users/me', data)
export const uploadAvatar  = (form)  => api.post('/users/me/avatar', form)
export const follow        = (id)    => api.post(`/users/${id}/follow`)
export const unfollow      = (id)    => api.delete(`/users/${id}/follow`)
export const getFollowers  = (id)    => api.get(`/users/${id}/followers`)
export const getFollowing  = (id)    => api.get(`/users/${id}/following`)
