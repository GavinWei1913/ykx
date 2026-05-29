Page({
  data: {
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    calendar: { year: 0, month: 0, days: [] },
    records: [],
    stats: { totalDays: 0, streakDays: 0, thisMonthDays: 0 },
    selectedDate: '',
    selectedRecords: []
  },
  goBack() { wx.navigateBack() },
  onLoad() {
    const now = new Date()
    this.setData({ 'calendar.year': now.getFullYear(), 'calendar.month': now.getMonth() + 1 })
    this.loadData()
  },
  onShow() { this.loadData() },
  loadData() {
    const records = wx.getStorageSync('checkRecords') || []
    // 预处理每条记录的补剂显示文本（避免 WXML 中调用 .join()）
    const formatted = records.map(r => ({
      ...r,
      suppsText: r.supplements && r.supplements.length ? r.supplements.join('、') : '',
      // 预处理详情摘要
      summaryText: this.makeSummary(r)
    }))
    this.setData({ records: formatted })
    this.calcStats(records)
    this.buildCalendar(records)
  },
  // 生成一条记录的摘要文本
  makeSummary(r) {
    const parts = []
    if (r.skinPhoto) parts.push('📷')
    if (r.sportPhoto) parts.push('🏃')
    if (r.dietPhoto) parts.push('🍽️')
    if (r.sleepScore) parts.push('😴' + r.sleepScore + '星')
    if (r.supplements && r.supplements.length) parts.push('💊' + r.supplements.join('、'))
    return parts.join(' ')
  },
  calcStats(records) {
    const totalDays = records.length
    let streakDays = 0
    if (records.length > 0) {
      const dateSet = new Set()
      records.forEach(r => {
        const parts = r.date ? r.date.split('/') : []
        if (parts.length === 3) {
          dateSet.add(`${parts[0]}-${String(parts[1]).padStart(2,'0')}-${String(parts[2]).padStart(2,'0')}`)
        }
      })
      const sorted = Array.from(dateSet).sort()
      if (sorted.length > 0) {
        streakDays = 1
        for (let i = sorted.length - 1; i > 0; i--) {
          const diff = Math.round((new Date(sorted[i]) - new Date(sorted[i-1])) / (1000*60*60*24))
          if (diff === 1) streakDays++; else break
        }
      }
    }
    const now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1
    let thisMonthDays = 0
    records.forEach(r => {
      const d = new Date(r.date)
      if (d.getFullYear() === y && d.getMonth() + 1 === m) thisMonthDays++
    })
    this.setData({ stats: { totalDays, streakDays, thisMonthDays } })
  },
  buildCalendar(records) {
    const { year, month } = this.data.calendar
    const checkedDates = new Set()
    records.forEach(r => {
      const d = new Date(r.date)
      checkedDates.add(`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`)
    })
    const firstDay = new Date(year, month-1, 1).getDay()
    const daysInMonth = new Date(year, month, 0).getDate()
    const today = new Date()
    const todayKey = `${today.getFullYear()}-${today.getMonth()+1}-${today.getDate()}`
    const days = []
    for (let i = 0; i < firstDay; i++) days.push({ isEmpty: true, day: '', isToday: false, checked: false })
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${month}-${d}`
      days.push({ isEmpty: false, day: d, isToday: key === todayKey, checked: checkedDates.has(key) })
    }
    this.setData({ 'calendar.days': days })
  },
  prevMonth() {
    let y = this.data.calendar.year, m = this.data.calendar.month
    m--; if (m < 1) { m = 12; y-- }
    this.setData({ 'calendar.year': y, 'calendar.month': m, selectedRecords: [] })
    this.buildCalendar(this.data.records)
  },
  nextMonth() {
    let y = this.data.calendar.year, m = this.data.calendar.month
    m++; if (m > 12) { m = 1; y++ }
    this.setData({ 'calendar.year': y, 'calendar.month': m, selectedRecords: [] })
    this.buildCalendar(this.data.records)
  },
  // 点击日期查看详情
  onDayTap(e) {
    const day = e.currentTarget.dataset.day
    const isEmpty = e.currentTarget.dataset.empty === 'true'
    if (isEmpty || !day) return
    const { year, month } = this.data.calendar
    const dateStr = `${year}/${String(month).padStart(2,'0')}/${String(day).padStart(2,'0')}`
    const rawRecords = wx.getStorageSync('checkRecords') || []
    const records = rawRecords.filter(r => r.date === dateStr)
    // 预处理选中的记录
    const formatted = records.map(r => ({
      ...r,
      suppsText: r.supplements && r.supplements.length ? r.supplements.join('、') : '',
      summaryText: this.makeSummary(r)
    }))
    this.setData({
      selectedDate: `${year}年${month}月${day}日`,
      selectedRecords: formatted
    })
  }
})
