Page({
  data: {
    tags: ['全部', '病因科普', '日常护理', '治疗常识', '避坑指南', '生活须知'],
    currentTag: '全部',
    searchKey: '',
    allArticles: [
      { id: 1, title: '银屑病基础认知：正确认识疾病', summary: '了解银屑病的本质，破除常见误解…', date: '2025-06-10', readCount: 1286, isNew: true, tag: '病因科普' },
      { id: 2, title: '日常护理指南：洗澡与保湿', summary: '正确的洗浴习惯能有效缓解症状…', date: '2025-06-08', readCount: 954, isNew: true, tag: '日常护理' },
      { id: 3, title: '饮食调理：抗炎食物清单', summary: '哪些食物有助于减轻炎症反应？…', date: '2025-06-05', readCount: 2103, isNew: false, tag: '生活须知' },
      { id: 4, title: '情绪管理：压力与银屑病的关系', summary: '研究发现压力会诱发和加重病情…', date: '2025-06-02', readCount: 756, isNew: false, tag: '生活须知' },
      { id: 5, title: '治疗常识：外用药使用规范', summary: '正确使用外用药物的注意事项…', date: '2025-05-28', readCount: 1432, isNew: false, tag: '治疗常识' },
      { id: 6, title: '与银屑病和解：接纳是最好的治愈', summary: '学会接纳自己的身体状况…', date: '2025-05-25', readCount: 889, isNew: false, tag: '日常护理' },
      { id: 7, title: '正念呼吸法：3分钟缓解焦虑', summary: '简单易行的呼吸练习…', date: '2025-05-22', readCount: 654, isNew: false, tag: '避坑指南' },
      { id: 8, title: '写给银屑病患者的自愈日记', summary: '多位患者的真实康复故事…', date: '2025-05-18', readCount: 1120, isNew: false, tag: '日常护理' },
      { id: 9, title: '建立健康的心理边界', summary: '学会保护自己的情绪能量…', date: '2025-05-15', readCount: 543, isNew: false, tag: '避坑指南' },
      { id: 10, title: '银屑病与共病管理', summary: '了解银屑病相关的其他健康风险…', date: '2025-05-12', readCount: 876, isNew: false, tag: '病因科普' }
    ],
    filteredArticles: [],
    favIds: []
  },
  goBack() { wx.navigateBack() },
  onLoad() {
    this.loadFavs()
    this.filterArticles()
  },
  onShow() {
    this.loadFavs()
    this.filterArticles()
  },
  loadFavs() {
    const favIds = wx.getStorageSync('favArticles') || []
    this.setData({ favIds })
  },
  onSearch(e) {
    this.setData({ searchKey: e.detail.value })
    this.filterArticles()
  },
  switchTag(e) {
    this.setData({ currentTag: e.currentTarget.dataset.tag })
    this.filterArticles()
  },
  filterArticles() {
    let list = this.data.allArticles
    if (this.data.currentTag !== '全部') {
      list = list.filter(a => a.tag === this.data.currentTag)
    }
    if (this.data.searchKey) {
      const k = this.data.searchKey.toLowerCase()
      list = list.filter(a => a.title.toLowerCase().includes(k) || a.summary.toLowerCase().includes(k))
    }
    list = list.map(a => ({ ...a, faved: this.data.favIds.includes(a.id) }))
    this.setData({ filteredArticles: list })
  },
  toggleFav(e) {
    const id = e.currentTarget.dataset.id
    let favIds = [...this.data.favIds]
    if (favIds.includes(id)) {
      favIds = favIds.filter(i => i !== id)
    } else {
      favIds.push(id)
    }
    wx.setStorageSync('favArticles', favIds)
    this.setData({ favIds })
    this.filterArticles()
    wx.showToast({ title: favIds.includes(id) ? '已收藏' : '已取消收藏', icon: 'none' })
  },
  goDetail(e) {
    wx.navigateTo({ url: `/pages/articleDetail/articleDetail?id=${e.currentTarget.dataset.id}` })
  }
})