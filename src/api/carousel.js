import api from './index'

export const carouselApi = {
  getCarouselList: (params) => {
    return api.get('/carousel/list', { params })
  },

  getCarouselInfo: (id) => {
    return api.get(`/carousel/${id}`)
  },

  createCarousel: (data) => {
    return api.post('/carousel', data)
  },

  updateCarousel: (id, data) => {
    return api.put(`/carousel/${id}`, data)
  },

  deleteCarousel: (id) => {
    return api.delete(`/carousel/${id}`)
  },

  toggleCarouselStatus: (id, status) => {
    return api.put(`/carousel/${id}/status`, { status })
  },

  uploadImage: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/carousel/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  getPreviewUrl: (id) => {
    return api.get(`/carousel/${id}/preview`)
  }
}

export default carouselApi
