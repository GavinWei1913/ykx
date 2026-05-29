// pages/profile/profile.js — v15 新增昵称编辑 + 退出清聊天记录
Page({
  data: {
    isLoggedIn: false,
    avatar: '', nickname: '', phone: '',
    points: 0, favCount: 0,
    totalCheckDays: 0, continuousDays: 0,
    // 本周打卡：周一到周日
    weekDays: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    weekChecked: [false, false, false, false, false, false, false],
    weekCheckedCount: 0,
    // 昵称编辑
    showNicknameModal: false,
    editNicknameVal: ''
  },

  getLocalDateStr(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  },

  // 获取本周一 ~ 周日的日期
  getWeekDates() {
    const now = new Date()
    const dayOfWeek = now.getDay() // 0=周日, 1=周一 ...
    const monOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const dates = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(now)
      d.setDate(now.getDate() + monOffset + i)
      dates.push(this.getLocalDateStr(d))
    }
    return dates
  },

  // 判断本周是否需要重置（周日午夜逻辑）
  checkWeekReset() {
    const lastReset = wx.getStorageSync('weekResetDate') || ''
    const today = this.getLocalDateStr(new Date())
    if (lastReset !== today) {
      const todayDate = new Date()
      if (todayDate.getDay() === 0) {
        wx.setStorageSync('weekCheckRecords', {})
        wx.setStorageSync('weekResetDate', today)
        return true
      }
    }
    return false
  },

  loadWeekProgress() {
    this.checkWeekReset()
    const weekDates = this.getWeekDates()
    const weekRecords = wx.getStorageSync('weekCheckRecords') || {}
    const checked = weekDates.map(d => !!weekRecords[d])
    const count = checked.filter(Boolean).length
    this.setData({ weekChecked: checked, weekCheckedCount: count })
  },

  // 计算连续打卡天数
  calcContinuousDays(records) {
    if (records && records.length > 0) {
      const dateSet = new Set()
      records.forEach(r => {
        if (r.date) {
          let d = r.date
          if (d.includes('/')) {
            const parts = d.split('/')
            if (parts.length === 3) {
              d = `${parts[0]}-${String(parts[1]).padStart(2,'0')}-${String(parts[2]).padStart(2,'0')}`
            }
          }
          dateSet.add(d)
        }
      })
      const sorted = Array.from(dateSet).sort()
      if (sorted.length > 0) {
        let streak = 1
        for (let i = sorted.length - 1; i > 0; i--) {
          const curr = new Date(sorted[i] + 'T10:00:00')
          const prev = new Date(sorted[i - 1] + 'T10:00:00')
          const diff = Math.round((curr - prev) / (1000 * 60 * 60 * 24))
          if (diff === 1) streak++
          else break
        }
        return streak
      }
    }
    const streak = wx.getStorageSync('continuousStreak') || 0
    return streak
  },

  onShow() {
    const app = getApp()
    const isLogin = app.globalData.hasLogin

    if (!isLogin) {
      this.setData({
        isLoggedIn: false, points: 0, favCount: 0,
        totalCheckDays: 0, continuousDays: 0,
        weekChecked: [false, false, false, false, false, false, false],
        weekCheckedCount: 0
      })
      return
    }

    // 已登录
    const favIds = wx.getStorageSync('favArticles') || []
    const healthRecords = wx.getStorageSync('healthRecords') || []
    const storedNickname = wx.getStorageSync('userNickname') || ''
    const storedAvatar = wx.getStorageSync('userAvatar') || ''
    const phone = app.globalData.phoneNumber || ''
    const points = app.globalData.points || 0

    const continuousDays = this.calcContinuousDays(healthRecords)

    let displayName = storedNickname || ''
    if (!displayName) {
      displayName = '用户' + (phone ? phone.slice(-4) : '')
    }

    this.setData({
      isLoggedIn: true,
      phone: phone || '',
      points: points,
      avatar: storedAvatar || '',
      nickname: displayName,
      favCount: favIds.length,
      totalCheckDays: healthRecords.length,
      continuousDays: continuousDays
    })

    this.loadWeekProgress()
  },

  goLogin() { wx.navigateTo({ url: '/pages/login/login' }) },

  changeAvatar() {
    if (!this.data.isLoggedIn) { this.goLogin(); return }
    wx.chooseImage({
      count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'],
      success: (res) => {
        const path = res.tempFilePaths[0]
        this.setData({ avatar: path })
        wx.setStorageSync('userAvatar', path)
        const app = getApp()
        if (app.globalData.userInfo) app.globalData.userInfo.avatar = path
        wx.showToast({ title: '头像已更新', icon: 'success' })
      }
    })
  },

  // ===== 昵称编辑 =====
  editNickname() {
    this.setData({
      showNicknameModal: true,
      editNicknameVal: this.data.nickname || ''
    })
  },

  onNicknameInput(e) {
    this.setData({ editNicknameVal: e.detail.value })
  },

  cancelEditNickname() {
    this.setData({ showNicknameModal: false, editNicknameVal: '' })
  },

  saveNickname() {
    const val = this.data.editNicknameVal.trim()
    if (!val) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' })
      return
    }
    if (val.length > 20) {
      wx.showToast({ title: '昵称不能超过20个字', icon: 'none' })
      return
    }

    this.setData({ nickname: val, showNicknameModal: false })
    wx.setStorageSync('userNickname', val)

    // 同步到 app.globalData
    const app = getApp()
    if (app.globalData.userInfo) {
      app.globalData.userInfo.nickname = val
    }

    wx.showToast({ title: '昵称已更新 ✓', icon: 'success' })
  },

  goFavorites() { if (!this.data.isLoggedIn) { this.goLogin(); return } wx.navigateTo({ url: '/pages/favorites/favorites' }) },
  goCalendar() { if (!this.data.isLoggedIn) { this.goLogin(); return } wx.navigateTo({ url: '/pages/calendar/calendar' }) },
  goPhoneSetting() { if (!this.data.isLoggedIn) { this.goLogin(); return } wx.navigateTo({ url: '/pages/phoneSetting/phoneSetting' }) },
  goAgreement() { wx.navigateTo({ url: '/pages/agreement/agreement' }) },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy/privacy' }) },
  goFeedback() { wx.navigateTo({ url: '/pages/feedback/feedback' }) },
  goAbout() { wx.navigateTo({ url: '/pages/about/about' }) },

  doLogout() {
    wx.showModal({
      title: '确认退出',
      content: '退出登录后需重新登录才能发布交流、健康打卡',
      success: (res) => {
        if (res.confirm) {
          const app = getApp()
          app.logout()
          // 清除聊天历史
          try {
            const openid = wx.getStorageSync('openid') || 'default'
            wx.removeStorageSync(`chat_history_${openid}`)
            wx.removeStorageSync('openid')
          } catch (e) {}
          this.onShow()
          wx.showToast({ title: '已退出', icon: 'success' })
        }
      }
    })
  }
})
