import api from './index'

export const adminUserApi = {
  getUserList: (params) => {
    return api.get('/admin/user/list', { params })
  },

  getUserInfo: (id) => {
    return api.get(`/admin/user/${id}`)
  },

  createUser: (data) => {
    return api.post('/admin/user', data)
  },

  updateUser: (id, data) => {
    return api.put(`/admin/user/${id}`, data)
  },

  deleteUser: (id) => {
    return api.delete(`/admin/user/${id}`)
  },

  toggleUserStatus: (id, status) => {
    return api.put(`/admin/user/${id}/status`, { status })
  },

  batchDelete: (ids) => {
    return api.post('/admin/user/batch-delete', { ids })
  }
}

export default adminUserApi
