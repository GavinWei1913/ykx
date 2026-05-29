Page({
  data: {
    articles: [
      { id: 6, title: '与银屑病和解：接纳是最好的治愈', summary: '学会接纳自己的身体状况，是迈向康复的第一步…' },
      { id: 7, title: '正念呼吸法：3分钟缓解焦虑', summary: '简单易行的呼吸练习，随时随地舒缓情绪…' },
      { id: 8, title: '写给银屑病患者的自愈日记', summary: '多位患者的真实康复故事与心路历程…' },
      { id: 9, title: '建立健康的心理边界', summary: '学会说"不"，保护自己的情绪能量…' }
    ]
  },
  goBack() { wx.navigateBack() },
  playMusic() { wx.showToast({ title: '建议使用网易云/QQ音乐等App', icon: 'none' }) },
  goOutdoor() { wx.showToast({ title: '建议每日户外散步30分钟+晒太阳补VD', icon: 'none' }) },
  doExercise() { wx.showToast({ title: '推荐瑜伽、游泳、快走等适度运动', icon: 'none' }) },
  doMeditation() { wx.showToast({ title: '可尝试「呼吸法」深呼吸5-10分钟', icon: 'none' }) },
  goRoutine() { wx.showToast({ title: '建议22:30前入睡，保证7-8小时睡眠', icon: 'none' }) },
  goDetail(e) {
    wx.navigateTo({ url: `/pages/articleDetail/articleDetail?id=${e.currentTarget.dataset.id}` })
  }
})