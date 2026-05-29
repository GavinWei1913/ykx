// app.js — 银屑病生活助手 v8（退出时清聊天记录）
App({
  globalData: {
    userInfo: null,
    hasLogin: false,
    isGuest: false,
    phoneNumber: '',
    points: 0,
    envId: 'yxbshzs-d9g9t3hrwb73c98ba',
    systemInfo: null,
    safeArea: { top: 20, bottom: 0 }
  },

  onLaunch() {
    // ===== 初始化云开发 =====
    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    })

    // 获取系统安全区域信息
    try {
      const systemInfo = wx.getSystemInfoSync()
      this.globalData.systemInfo = systemInfo
      if (systemInfo.safeArea) {
        this.globalData.safeArea = {
          top: systemInfo.safeArea.top || 20,
          bottom: (systemInfo.windowHeight - systemInfo.safeArea.bottom) || 0
        }
      }
      this.setSafeAreaVars(systemInfo)
    } catch (e) {
      console.warn('无法获取系统信息:', e)
    }

    // 读取本地登录状态
    const phone = wx.getStorageSync('phoneNumber')
    const points = wx.getStorageSync('userPoints') || 0

    if (phone) {
      this.globalData.hasLogin = true
      this.globalData.isGuest = false
      this.globalData.phoneNumber = phone
      this.globalData.points = points
      const lastNickname = wx.getStorageSync('userNickname_' + phone)
      this.globalData.userInfo = {
        nickname: lastNickname || '用户' + phone.slice(-4),
        avatar: wx.getStorageSync('userAvatar') || '',
        phone: phone
      }
    }
  },

  setSafeAreaVars(systemInfo) {
    const safeTop = systemInfo.safeArea ? systemInfo.safeArea.top : 20
    const safeBottom = systemInfo.windowHeight - (systemInfo.safeArea ? systemInfo.safeArea.bottom : 0)
    wx.setStorageSync('safeAreaTop', safeTop)
    wx.setStorageSync('safeAreaBottom', Math.max(safeBottom, 0))
  },

  getPoints() {
    return this.globalData.points
  },

  addPoints(num = 1) {
    this.globalData.points += num
    wx.setStorageSync('userPoints', this.globalData.points)
    return this.globalData.points
  },

  setLogin(phone) {
    this.globalData.hasLogin = true
    this.globalData.isGuest = false
    this.globalData.phoneNumber = phone
    wx.setStorageSync('phoneNumber', phone)
    wx.removeStorageSync('guestId')
  },

  logout() {
    this.globalData.hasLogin = false
    this.globalData.isGuest = false
    this.globalData.phoneNumber = ''
    this.globalData.userInfo = null
    wx.removeStorageSync('phoneNumber')
    wx.removeStorageSync('userPoints')
    wx.removeStorageSync('guestId')

    // 清空聊天记录
    try {
      const openid = wx.getStorageSync('openid') || 'default'
      wx.removeStorageSync(`chat_history_${openid}`)
    } catch (e) {}
  }
})
