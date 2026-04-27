import api from './index'

export const couponApi = {
  getCouponList: (params) => {
    return api.get('/coupon/list', { params })
  },

  getCouponInfo: (id) => {
    return api.get(`/coupon/${id}`)
  },

  createCoupon: (data) => {
    return api.post('/coupon', data)
  },

  updateCoupon: (id, data) => {
    return api.put(`/coupon/${id}`, data)
  },

  deleteCoupon: (id) => {
    return api.delete(`/coupon/${id}`)
  },

  batchDelete: (ids) => {
    return api.post('/coupon/batch-delete', { ids })
  },

  toggleCouponStatus: (id, status) => {
    return api.put(`/coupon/${id}/status`, { status })
  },

  getCouponRecords: (id) => {
    return api.get(`/coupon/${id}/records`)
  },

  getAvailableCoupons: () => {
    return api.get('/coupon/available')
  },

  claimCoupon: (id) => {
    return api.post(`/coupon/${id}/claim`)
  },

  getMyCoupons: (params) => {
    return api.get('/coupon/my', { params })
  },

  getUserCouponInfo: (id) => {
    return api.get(`/coupon/my/${id}`)
  },

  useCoupon: (id, orderId) => {
    return api.put(`/coupon/my/${id}/use`, { orderId })
  }
}

export default couponApi
