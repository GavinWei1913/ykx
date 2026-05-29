// pages/index/index.js — v9 新增快捷问题入口
Page({
  data: {
    articles: [
      { id: 1, title: '银屑病基础认知：正确认识疾病', summary: '了解银屑病的本质，破除常见误解…', date: '2025-06-10', readCount: 1286, isNew: true },
      { id: 2, title: '日常护理指南：洗澡与保湿', summary: '正确的洗浴习惯能有效缓解症状…', date: '2025-06-08', readCount: 954, isNew: true },
      { id: 3, title: '饮食调理：抗炎食物清单', summary: '哪些食物有助于减轻炎症反应？…', date: '2025-06-05', readCount: 2103, isNew: false },
      { id: 4, title: '情绪管理：压力与银屑病的关系', summary: '研究发现压力会诱发和加重病情…', date: '2025-06-02', readCount: 756, isNew: false },
      { id: 5, title: '治疗常识：外用药使用规范', summary: '正确使用外用药物的注意事项…', date: '2025-05-28', readCount: 1432, isNew: false }
    ]
  },

  onShow() {},

  goHealthCheck() { wx.navigateTo({ url: '/pages/healthCheck/healthCheck' }) },
  goDietAdvice() { wx.navigateTo({ url: '/pages/diet/diet' }) },
  goEmotionSooth() { wx.navigateTo({ url: '/pages/emotionSooth/emotionSooth' }) },
  goAvoidPitfalls() { wx.navigateTo({ url: '/pages/avoidPitfalls/avoidPitfalls' }) },
  goCommunity() { wx.navigateTo({ url: '/pages/community/community' }) },
  goArticles() { wx.navigateTo({ url: '/pages/articles/articles' }) },

  goArticleDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/articleDetail/articleDetail?id=${id}` })
  },

  goToChat() {
    wx.navigateTo({ url: '/pages/chat/chat' })
  },

  // 快捷问题 → 跳转 chat 并传入问题
  quickQ(e) {
    const q = e.currentTarget.dataset.q
    if (!q) return
    // 通过全局变量传递快捷问题
    getApp().globalData.quickQuestion = q
    wx.navigateTo({ url: '/pages/chat/chat' })
  }
})
