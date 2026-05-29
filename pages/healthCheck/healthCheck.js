// pages/healthCheck/healthCheck.js — v14 5分制：皮损+运动+饮食照片各1分，心情+睡眠各1分，全部含选填输入框
const app = getApp()

Page({
  data: {
    isLoggedIn: false,
    // 皮损照片（最多6张）
    photos: [],
    // 运动照片（最多6张）
    sportPhotos: [],
    // 饮食照片（最多6张）
    dietPhotos: [],
    // 心情5级
    moods: [
      { emoji: '😊', label: '非常好', score: 5 },
      { emoji: '🙂', label: '还不错', score: 4 },
      { emoji: '😐', label: '一般', score: 3 },
      { emoji: '😔', label: '不太好', score: 2 },
      { emoji: '😢', label: '很差', score: 1 }
    ],
    selectedMood: 0,
    // 心情备注（选填）
    moodNote: '',
    // 皮损面积（滑块）
    skinArea: '5-10%',
    skinAreaValue: 2,
    // 运动记录（选填）放照片下方
    sportNote: '',
    // 饮食记录（选填）放照片下方
    dietNote: '',
    // 睡眠
    sleepScore: 0,
    // 睡眠备注（选填）
    sleepNote: '',
    // 通用备注
    note: '',
    // 积分（5分制）
    earnedPoints: 0,
    // 打卡明细
    showHistory: false,
    historyRecords: [],
    // 记录详情弹窗
    showDetail: false,
    detailRecord: null,
    detailImageIndex: 0,
    // 连续打卡
    streak: 0,
    // 星星
    starList: [1, 2, 3, 4, 5]
  },

  getLocalDateStr() {
    const d = new Date()
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  },

  checkLogin() {
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录后再打卡', icon: 'none' })
      setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 800)
      return false
    }
    return true
  },

  onShow() {
    this.setData({ isLoggedIn: !!app.globalData.hasLogin })
    this.loadHistory()
    this.loadStreak()
  },

  goBack() { wx.navigateBack() },
  goCalendar() { wx.navigateTo({ url: '/pages/calendar/calendar' }) },
  goLogin() { wx.navigateTo({ url: '/pages/login/login' }) },

  // ===== 连续打卡 =====
  loadStreak() {
    const streak = wx.getStorageSync('continuousStreak') || 0
    this.setData({ streak })
  },

  // ===== 皮损照片上传（最多6张）=====
  uploadPhotos() {
    if (!this.checkLogin()) return
    const remain = 6 - this.data.photos.length
    if (remain <= 0) { wx.showToast({ title: '最多上传6张照片', icon: 'none' }); return }
    wx.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const photos = [...this.data.photos, ...res.tempFilePaths]
        this.setData({ photos })
        this.calcPoints()
      }
    })
  },
  deletePhoto(e) {
    const idx = e.currentTarget.dataset.index
    const photos = this.data.photos.filter((_, i) => i !== idx)
    this.setData({ photos })
    this.calcPoints()
  },
  previewPhoto(e) {
    const idx = e.currentTarget.dataset.index
    wx.previewImage({ current: this.data.photos[idx], urls: this.data.photos })
  },

  // ===== 运动照片上传（最多6张）=====
  uploadSportPhotos() {
    if (!this.checkLogin()) return
    const remain = 6 - this.data.sportPhotos.length
    if (remain <= 0) { wx.showToast({ title: '最多上传6张照片', icon: 'none' }); return }
    wx.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const sportPhotos = [...this.data.sportPhotos, ...res.tempFilePaths]
        this.setData({ sportPhotos })
        this.calcPoints()
      }
    })
  },
  deleteSportPhoto(e) {
    const idx = e.currentTarget.dataset.index
    const sportPhotos = this.data.sportPhotos.filter((_, i) => i !== idx)
    this.setData({ sportPhotos })
    this.calcPoints()
  },
  previewSportPhoto(e) {
    const idx = e.currentTarget.dataset.index
    wx.previewImage({ current: this.data.sportPhotos[idx], urls: this.data.sportPhotos })
  },

  // ===== 饮食照片上传（最多6张）=====
  uploadDietPhotos() {
    if (!this.checkLogin()) return
    const remain = 6 - this.data.dietPhotos.length
    if (remain <= 0) { wx.showToast({ title: '最多上传6张照片', icon: 'none' }); return }
    wx.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const dietPhotos = [...this.data.dietPhotos, ...res.tempFilePaths]
        this.setData({ dietPhotos })
        this.calcPoints()
      }
    })
  },
  deleteDietPhoto(e) {
    const idx = e.currentTarget.dataset.index
    const dietPhotos = this.data.dietPhotos.filter((_, i) => i !== idx)
    this.setData({ dietPhotos })
    this.calcPoints()
  },
  previewDietPhoto(e) {
    const idx = e.currentTarget.dataset.index
    wx.previewImage({ current: this.data.dietPhotos[idx], urls: this.data.dietPhotos })
  },

  // ===== 心情选择 =====
  selectMood(e) {
    this.setData({ selectedMood: e.currentTarget.dataset.score })
    this.calcPoints()
  },
  onMoodNoteInput(e) { this.setData({ moodNote: e.detail.value }) },

  // ===== 皮损面积滑条 =====
  onSkinAreaChange(e) {
    const val = e.detail.value
    const labels = ['<5%', '5-10%', '10-20%', '20-30%', '30-50%', '>50%']
    this.setData({ skinArea: labels[val] || '5-10%', skinAreaValue: val })
  },

  // ===== 运动备注（选填）=====
  onSportNoteInput(e) { this.setData({ sportNote: e.detail.value }) },

  // ===== 饮食备注（选填）=====
  onDietNoteInput(e) { this.setData({ dietNote: e.detail.value }) },

  // ===== 睡眠 =====
  setSleep(e) { this.setData({ sleepScore: e.currentTarget.dataset.score }); this.calcPoints() },
  onSleepNoteInput(e) { this.setData({ sleepNote: e.detail.value }) },

  // ===== 备注 =====
  onNoteInput(e) { this.setData({ note: e.detail.value }) },

  // ===== 5分制积分计算 =====
  calcPoints() {
    let p = 0
    if (this.data.photos.length > 0) p += 1      // 皮损照片 1分
    if (this.data.sportPhotos.length > 0) p += 1  // 运动照片 1分
    if (this.data.dietPhotos.length > 0) p += 1   // 饮食照片 1分
    if (this.data.selectedMood > 0) p += 1        // 心情 1分
    if (this.data.sleepScore > 0) p += 1          // 睡眠 1分
    this.setData({ earnedPoints: Math.min(p, 5) })
  },

  // ===== 提交打卡 =====
  submitCheck() {
    if (!this.checkLogin()) return
    const dateStr = this.getLocalDateStr()
    const now = new Date()

    const record = {
      date: dateStr,
      time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      points: this.data.earnedPoints,
      photos: this.data.photos,
      sportPhotos: this.data.sportPhotos,
      dietPhotos: this.data.dietPhotos,
      mood: this.data.selectedMood,
      moodEmoji: this.data.selectedMood > 0 ? this.data.moods.find(m => m.score === this.data.selectedMood)?.emoji || '' : '',
      moodLabel: this.data.selectedMood > 0 ? this.data.moods.find(m => m.score === this.data.selectedMood)?.label || '' : '',
      moodNote: this.data.moodNote,
      skinArea: this.data.skinArea,
      sportNote: this.data.sportNote,
      dietNote: this.data.dietNote,
      sleepScore: this.data.sleepScore,
      sleepNote: this.data.sleepNote,
      note: this.data.note
    }

    // 保存记录
    const records = wx.getStorageSync('healthRecords') || []
    records.unshift(record)
    wx.setStorageSync('healthRecords', records)

    // 连续打卡逻辑（使用本地日期字符串比较）
    const lastDate = wx.getStorageSync('lastCheckDate') || ''
    let streak = wx.getStorageSync('continuousStreak') || 0
    if (lastDate !== dateStr) {
      if (lastDate) {
        const prev = new Date(lastDate + 'T10:00:00')
        const curr = new Date(dateStr + 'T10:00:00')
        const diff = Math.round((curr - prev) / (1000 * 60 * 60 * 24))
        if (diff === 1) {
          streak += 1
        } else if (diff > 1) {
          streak = 1
        }
      } else {
        streak = 1
      }
      wx.setStorageSync('lastCheckDate', dateStr)
      wx.setStorageSync('continuousStreak', streak)
    }

    // 添加积分
    if (app.addPoints) app.addPoints(this.data.earnedPoints)
    if (app.globalData) app.globalData.points = (app.globalData.points || 0) + this.data.earnedPoints

    // 本周打卡记录
    this.updateWeekRecord(dateStr)

    wx.showToast({ title: `打卡成功 +${this.data.earnedPoints}分 (🔥${streak}天)`, icon: 'success' })

    // 重置表单
    this.setData({
      photos: [], sportPhotos: [], dietPhotos: [],
      selectedMood: 0, moodNote: '',
      skinArea: '5-10%', skinAreaValue: 2,
      sportNote: '', dietNote: '',
      sleepScore: 0, sleepNote: '', note: '',
      earnedPoints: 0, streak
    })
    this.loadHistory()
  },

  // ===== 本周打卡记录 =====
  updateWeekRecord(dateStr) {
    const weekRecords = wx.getStorageSync('weekCheckRecords') || {}
    weekRecords[dateStr] = true
    wx.setStorageSync('weekCheckRecords', weekRecords)
  },

  // ===== 打卡明细 =====
  toggleHistory() {
    this.setData({ showHistory: !this.data.showHistory })
  },

  loadHistory() {
    const records = wx.getStorageSync('healthRecords') || []
    const formatted = records.slice(0, 50).map((r, i) => ({
      ...r,
      _index: i,
      starsDisplay: r.sleepScore ? '★'.repeat(r.sleepScore) + '☆'.repeat(5 - r.sleepScore) : '',
      photoCount: (r.photos ? r.photos.length : 0) + (r.sportPhotos ? r.sportPhotos.length : 0) + (r.dietPhotos ? r.dietPhotos.length : 0),
      moodDisplay: r.mood && r.mood > 0 ? (r.moodEmoji || '') + ' ' + (r.moodLabel || '') : ''
    }))
    this.setData({ historyRecords: formatted })
  },

  // ===== 查看打卡详情 =====
  showRecordDetail(e) {
    const idx = e.currentTarget.dataset.index
    const records = wx.getStorageSync('healthRecords') || []
    if (idx >= 0 && idx < records.length) {
      const r = records[idx]
      const moodObj = this.data.moods.find(m => m.score === r.mood)
      this.setData({
        showDetail: true,
        detailRecord: {
          ...r,
          starsDisplay: r.sleepScore ? '★'.repeat(r.sleepScore) + '☆'.repeat(5 - r.sleepScore) : '未记录',
          moodDisplay: r.mood > 0 && moodObj ? moodObj.emoji + ' ' + moodObj.label : '未记录',
          photoCount: (r.photos ? r.photos.length : 0) + (r.sportPhotos ? r.sportPhotos.length : 0) + (r.dietPhotos ? r.dietPhotos.length : 0)
        },
        detailImageIndex: 0
      })
    } else {
      wx.showToast({ title: '记录数据异常', icon: 'none' })
    }
  },

  closeDetail() {
    this.setData({ showDetail: false, detailRecord: null })
  },

  previewDetailImage(e) {
    const idx = e.currentTarget.dataset.index
    const record = this.data.detailRecord
    if (record) {
      const allPhotos = []
      if (record.photos) allPhotos.push(...record.photos)
      if (record.sportPhotos) allPhotos.push(...record.sportPhotos)
      if (record.dietPhotos) allPhotos.push(...record.dietPhotos)
      if (allPhotos.length > 0) {
        wx.previewImage({ current: allPhotos[idx], urls: allPhotos })
      }
    }
  },

  formatDate(dateStr) {
    if (!dateStr) return ''
    const parts = dateStr.split('-')
    if (parts.length === 3) return `${parts[0]}年${parseInt(parts[1])}月${parseInt(parts[2])}日`
    return dateStr
  }
})
