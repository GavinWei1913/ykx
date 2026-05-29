// pages/phoneSetting/phoneSetting.js — v5 修复昵称输入框+新增密码修改
Page({
  data: {
    isLoggedIn: false,
    isGuest: false,
    currentPhone: '',
    // 头像和昵称
    avatar: '',
    nickname: '',
    editingNickname: false,
    newNickname: '',
    // 修改手机号
    newPhone: '',
    code: '',
    codeSending: false,
    codeDisabled: false,
    countdown: 60,
    showDevCode: false,
    devCode: '',
    showChangeForm: false,
    // 密码修改
    showPwdForm: false,
    newPassword: '',
    confirmPassword: '',
    showNewPwd: false,
    showConfirmPwd: false
  },

  onShow() {
    this.loadUserInfo()
  },

  loadUserInfo() {
    const app = getApp()
    const phone = app.globalData.phoneNumber || ''
    const isGuest = !!app.globalData.isGuest
    const hasLogin = !!app.globalData.hasLogin
    const storedNickname = wx.getStorageSync('userNickname') || ''
    const storedAvatar = wx.getStorageSync('userAvatar') || ''

    this.setData({
      isLoggedIn: hasLogin,
      isGuest: isGuest,
      currentPhone: phone || '未绑定',
      avatar: storedAvatar || '',
      nickname: storedNickname || (phone && phone !== '游客' ? '用户' + phone.slice(-4) : '用户'),
      newPhone: '',
      code: '',
      showChangeForm: false,
      editingNickname: false,
      showPwdForm: false,
      newPassword: '',
      confirmPassword: ''
    })

    // 如果是游客或未登录，提示跳转
    if (!hasLogin || isGuest) {
      wx.showModal({
        title: '未登录',
        content: '请先登录后再管理账号',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/login/login' })
          }
        }
      })
    }
  },

  goBack() { wx.navigateBack() },

  // ===== 头像修改 =====
  changeAvatar() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const path = res.tempFilePaths[0]
        that.setData({ avatar: path })
        wx.setStorageSync('userAvatar', path)
        const app = getApp()
        if (app.globalData.userInfo) {
          app.globalData.userInfo.avatar = path
        }
        wx.showToast({ title: '头像已更新 ✓', icon: 'success' })
      }
    })
  },

  // ===== 昵称修改 (修复: 输入框高度) =====
  startEditNickname() {
    this.setData({
      editingNickname: true,
      newNickname: this.data.nickname
    })
  },

  onNicknameInput(e) {
    let val = e.detail.value
    if (val.length > 20) val = val.slice(0, 20)
    this.setData({ newNickname: val })
  },

  saveNickname() {
    const name = this.data.newNickname.trim()
    if (!name) {
      wx.showToast({ title: '昵称不能为空', icon: 'none' })
      return
    }
    if (name.length > 20) {
      wx.showToast({ title: '昵称不超过20字', icon: 'none' })
      return
    }

    this.setData({ nickname: name, editingNickname: false })
    wx.setStorageSync('userNickname', name)

    const app = getApp()
    if (app.globalData.userInfo) {
      app.globalData.userInfo.nickname = name
    }
    if (this.data.currentPhone && this.data.currentPhone !== '游客') {
      wx.setStorageSync('userNickname_' + this.data.currentPhone, name)
    }

    wx.showToast({ title: '昵称已更新 ✓', icon: 'success' })
  },

  cancelEditNickname() {
    this.setData({
      editingNickname: false,
      newNickname: this.data.nickname
    })
  },

  // ===== 密码修改 =====
  showPwdForm() {
    this.setData({
      showPwdForm: true,
      newPassword: '',
      confirmPassword: ''
    })
  },

  hidePwdForm() {
    this.setData({
      showPwdForm: false,
      newPassword: '',
      confirmPassword: ''
    })
  },

  onNewPwdInput(e) {
    let val = e.detail.value
    if (val.length > 20) val = val.slice(0, 20)
    this.setData({ newPassword: val })
  },

  onConfirmPwdInput(e) {
    let val = e.detail.value
    if (val.length > 20) val = val.slice(0, 20)
    this.setData({ confirmPassword: val })
  },

  savePassword() {
    const { newPassword, confirmPassword, currentPhone } = this.data
    if (!newPassword || newPassword.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' })
      return
    }
    if (newPassword !== confirmPassword) {
      wx.showToast({ title: '两次密码输入不一致', icon: 'none' })
      return
    }
    if (!/^[a-zA-Z0-9]{6,20}$/.test(newPassword)) {
      wx.showToast({ title: '密码仅支持字母和数字', icon: 'none' })
      return
    }

    // 按手机号存储密码
    wx.setStorageSync('pwd_' + currentPhone, newPassword)
    this.setData({
      showPwdForm: false,
      newPassword: '',
      confirmPassword: ''
    })
    wx.showToast({ title: '密码设置成功 ✓', icon: 'success' })
  },

  // ===== 手机号修改 =====
  showChangeForm() {
    this.setData({
      showChangeForm: true,
      newPhone: '',
      code: ''
    })
  },

  hideChangeForm() {
    this.setData({
      showChangeForm: false,
      newPhone: '',
      code: ''
    })
  },

  onNewPhoneInput(e) {
    let val = e.detail.value.replace(/\D/g, '')
    if (val.length > 11) val = val.slice(0, 11)
    this.setData({ newPhone: val })
  },

  onCodeInput(e) {
    let val = e.detail.value.replace(/\D/g, '')
    if (val.length > 6) val = val.slice(0, 6)
    this.setData({ code: val })
  },

  sendCode() {
    const { newPhone } = this.data
    if (!/^1\d{10}$/.test(newPhone)) {
      wx.showToast({ title: '请输入正确手机号', icon: 'none' })
      return
    }
    this.setData({ codeSending: true })
    const mockCode = String(Math.floor(100000 + Math.random() * 900000))
    wx.setStorageSync('smsCode_' + newPhone, {
      code: mockCode,
      expire: Date.now() + 300000
    })
    this.setData({
      showDevCode: true,
      devCode: mockCode,
      codeSending: false
    })
    console.log('【修改手机号】验证码:', mockCode)
    wx.showToast({ title: '验证码已发送（见上方提示）', icon: 'none', duration: 2000 })
    this.startCountdown()
  },

  startCountdown() {
    this.setData({ codeDisabled: true, countdown: 60 })
    const timer = setInterval(() => {
      let count = this.data.countdown - 1
      if (count <= 0) {
        clearInterval(timer)
        this.setData({ codeDisabled: false, countdown: 60 })
      } else {
        this.setData({ countdown: count })
      }
    }, 1000)
  },

  confirmChange() {
    const { newPhone, code } = this.data
    if (!/^1\d{10}$/.test(newPhone)) {
      wx.showToast({ title: '请输入正确手机号', icon: 'none' })
      return
    }
    if (!code || code.length < 6) {
      wx.showToast({ title: '请输入6位验证码', icon: 'none' })
      return
    }
    const stored = wx.getStorageSync('smsCode_' + newPhone)
    if (!stored) {
      wx.showToast({ title: '请先获取验证码', icon: 'none' })
      return
    }
    if (stored.code !== code) {
      wx.showToast({ title: '验证码错误，请检查', icon: 'none' })
      return
    }
    if (Date.now() > stored.expire) {
      wx.showToast({ title: '验证码已过期，请重新获取', icon: 'none' })
      return
    }
    wx.removeStorageSync('smsCode_' + newPhone)

    const app = getApp()
    const oldPhone = app.globalData.phoneNumber || ''

    // 转存密码
    const oldPwd = wx.getStorageSync('pwd_' + oldPhone)
    if (oldPwd) {
      wx.setStorageSync('pwd_' + newPhone, oldPwd)
      wx.removeStorageSync('pwd_' + oldPhone)
    }
    // 转存昵称
    const oldNickKey = 'userNickname_' + oldPhone
    const oldNick = wx.getStorageSync(oldNickKey)
    if (oldNick) {
      wx.setStorageSync('userNickname_' + newPhone, oldNick)
      wx.removeStorageSync(oldNickKey)
    }

    app.globalData.phoneNumber = newPhone
    if (app.globalData.userInfo) {
      app.globalData.userInfo.phone = newPhone
    }
    wx.setStorageSync('phoneNumber', newPhone)

    this.setData({
      currentPhone: newPhone,
      showChangeForm: false,
      newPhone: '',
      code: ''
    })
    wx.showToast({ title: '手机号修改成功', icon: 'success' })
  }
})
