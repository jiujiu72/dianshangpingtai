import api from './index'

export const userApi = {
  login: (data) => {
    return api.post('/user/login', data)
  },

  register: (data) => {
    return api.post('/user/register', data)
  },

  getUserInfo: () => {
    return api.get('/user/info')
  },

  logout: () => {
    return api.post('/user/logout')
  },

  updatePassword: (data) => {
    return api.put('/user/password', data)
  },

  checkUsername: (username) => {
    return api.get('/user/check-username', {
      params: { username }
    })
  },

  checkEmail: (email) => {
    return api.get('/user/check-email', {
      params: { email }
    })
  },

  sendCode: (email) => {
    return api.post('/user/send-code', { email })
  }
}

export default userApi
