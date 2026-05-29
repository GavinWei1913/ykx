// pages/login/login.js — v6 去除游客模式，仅保留登录注册
Page({
  data: {
    loginMode: 'code',   // 'code' | 'pwd'
    phone: '',
    code: '',
    password: '',
    showPassword: false,
    codeSending: false,
    codeDisabled: false,
    countdown: 60,
    verified: false,
    showDevCode: false,
    devCode: ''
  },

  onShow() {
    // 已登录用户不跳转，让用户手动操作
  },

  switchToCode() { this.setData({ loginMode: 'code', password: '' }) },
  switchToPwd() { this.setData({ loginMode: 'pwd', code: '' }) },

  onPhoneInput(e) {
    let v = e.detail.value.replace(/\D/g, '')
    if (v.length > 11) v = v.slice(0, 11)
    this.setData({ phone: v })
  },
  onCodeInput(e) {
    let v = e.detail.value.replace(/\D/g, '')
    if (v.length > 6) v = v.slice(0, 6)
    this.setData({ code: v })
  },
  onPasswordInput(e) { this.setData({ password: e.detail.value }) },
  togglePassword() { this.setData({ showPassword: !this.data.showPassword }) },

  sendCode() {
    if (!/^1\d{10}$/.test(this.data.phone)) { wx.showToast({ title: '请输入正确手机号', icon: 'none' }); return }
    this.setData({ codeSending: true })
    const mockCode = String(Math.floor(100000 + Math.random() * 900000))
    wx.setStorageSync('smsCode_' + this.data.phone, { code: mockCode, expire: Date.now() + 300000 })
    this.setData({ showDevCode: true, devCode: mockCode, codeSending: false })
    console.log('验证码:', mockCode)
    wx.showToast({ title: '验证码已发送（见上方提示）', icon: 'none', duration: 2000 })
    this.setData({ codeDisabled: true, countdown: 60 })
    const t = setInterval(() => {
      let c = this.data.countdown - 1
      if (c <= 0) { clearInterval(t); this.setData({ codeDisabled: false, countdown: 60 }) }
      else { this.setData({ countdown: c }) }
    }, 1000)
  },

  doLogin() {
    if (this.data.loginMode === 'code') {
      this.codeLogin()
    } else {
      this.pwdLogin()
    }
  },

  // 验证码登录
  codeLogin() {
    const { phone, code, password } = this.data
    if (!/^1\d{10}$/.test(phone)) { wx.showToast({ title: '请输入正确手机号', icon: 'none' }); return }
    if (!code || code.length < 6) { wx.showToast({ title: '请输入6位验证码', icon: 'none' }); return }
    const stored = wx.getStorageSync('smsCode_' + phone)
    if (!stored) { wx.showToast({ title: '请先获取验证码', icon: 'none' }); return }
    if (stored.code !== code) { wx.showToast({ title: '验证码错误', icon: 'none' }); return }
    if (Date.now() > stored.expire) { wx.showToast({ title: '验证码已过期', icon: 'none' }); return }
    wx.removeStorageSync('smsCode_' + phone)
    if (password && password.length >= 6) wx.setStorageSync('pwd_' + phone, password)

    const app = getApp()
    app.globalData.userInfo = { nickname: '用户' + phone.slice(-4), avatar: '', phone }
    app.globalData.isGuest = false
    app.setLogin(phone)
    app.globalData.points = wx.getStorageSync('userPoints') || 0
    wx.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => { wx.switchTab({ url: '/pages/profile/profile' }) }, 800)
  },

  // 密码登录
  pwdLogin() {
    const { phone, password } = this.data
    if (!/^1\d{10}$/.test(phone)) { wx.showToast({ title: '请输入正确手机号', icon: 'none' }); return }
    if (!password || password.length < 6) { wx.showToast({ title: '请输入6-20位密码', icon: 'none' }); return }
    const storedPwd = wx.getStorageSync('pwd_' + phone)
    if (!storedPwd) {
      wx.showToast({ title: '该账号未设置密码，请用验证码登录', icon: 'none', duration: 2500 })
      return
    }
    if (storedPwd !== password) {
      wx.showToast({ title: '密码错误，请重试', icon: 'none' })
      return
    }

    const app = getApp()
    const storedNickname = wx.getStorageSync('userNickname_' + phone) || ''
    app.globalData.userInfo = {
      nickname: storedNickname || '用户' + phone.slice(-4),
      avatar: wx.getStorageSync('userAvatar') || '',
      phone
    }
    app.globalData.isGuest = false
    app.setLogin(phone)
    app.globalData.points = wx.getStorageSync('userPoints') || 0
    wx.showToast({ title: '密码登录成功', icon: 'success' })
    setTimeout(() => { wx.switchTab({ url: '/pages/profile/profile' }) }, 800)
  },

  goAgreement() { wx.navigateTo({ url: '/pages/agreement/agreement' }) },
  goPrivacy() { wx.navigateTo({ url: '/pages/privacy/privacy' }) }
})
