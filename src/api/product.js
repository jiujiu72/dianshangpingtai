import api from './index'

export const productApi = {
  getProductList: (params) => {
    return api.get('/product/list', { params })
  },

  getProductInfo: (id) => {
    return api.get(`/product/${id}`)
  },

  createProduct: (data) => {
    return api.post('/product', data)
  },

  updateProduct: (id, data) => {
    return api.put(`/product/${id}`, data)
  },

  deleteProduct: (id) => {
    return api.delete(`/product/${id}`)
  },

  batchDelete: (ids) => {
    return api.post('/product/batch-delete', { ids })
  },

  toggleProductStatus: (id, status) => {
    return api.put(`/product/${id}/status`, { status })
  },

  getCategoryList: () => {
    return api.get('/product/categories')
  },

  updatePrice: (id, price) => {
    return api.put(`/product/${id}/price`, { price })
  },

  updateStock: (id, stock) => {
    return api.put(`/product/${id}/stock`, { stock })
  },

  uploadProductImage: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/product/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}

export default productApi
