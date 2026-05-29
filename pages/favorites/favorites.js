const allArticles = {
  1:{title:'银屑病基础认知',summary:'了解银屑病的本质，破除常见误解…',date:'2025-06-10'},
  2:{title:'日常护理指南：洗澡与保湿',summary:'正确的洗浴习惯能有效缓解症状…',date:'2025-06-08'},
  3:{title:'饮食调理：抗炎食物清单',summary:'哪些食物有助于减轻炎症反应？…',date:'2025-06-05'},
  4:{title:'情绪管理：压力与银屑病的关系',summary:'研究发现压力会诱发和加重病情…',date:'2025-06-02'},
  5:{title:'治疗常识：外用药使用规范',summary:'正确使用外用药物的注意事项…',date:'2025-05-28'},
  6:{title:'与银屑病和解：接纳是最好的治愈',summary:'学会接纳自己的身体状况…',date:'2025-05-25'},
  7:{title:'正念呼吸法：3分钟缓解焦虑',summary:'简单易行的呼吸练习…',date:'2025-05-22'},
  8:{title:'写给银屑病患者的自愈日记',summary:'多位患者的真实康复故事…',date:'2025-05-18'},
  9:{title:'建立健康的心理边界',summary:'学会保护自己的情绪能量…',date:'2025-05-15'},
  10:{title:'银屑病与共病管理',summary:'了解银屑病相关的其他健康风险…',date:'2025-05-12'}
}
Page({
  data: { articles: [] },
  goBack() { wx.navigateBack() },
  onShow() {
    const favIds = wx.getStorageSync('favArticles') || []
    const articles = favIds.map(id => ({ id, ...allArticles[id] })).filter(a => a.title)
    this.setData({ articles })
  },
  removeFav(e) {
    const id = e.currentTarget.dataset.id
    let favIds = wx.getStorageSync('favArticles') || []
    favIds = favIds.filter(i => i !== id)
    wx.setStorageSync('favArticles', favIds)
    this.setData({ articles: this.data.articles.filter(a => a.id !== id) })
    wx.showToast({ title: '已取消收藏', icon: 'none' })
  },
  goDetail(e) {
    wx.navigateTo({ url: `/pages/articleDetail/articleDetail?id=${e.currentTarget.dataset.id}` })
  }
})