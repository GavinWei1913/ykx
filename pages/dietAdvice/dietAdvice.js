Page({
  data: {
    tabIndex: 0,
    searchKey: '',
    foods: [[], []],
    filteredFoods: [],
    postContent: '',
    posts: []
  },
  goBack() { wx.navigateBack() },
  onLoad() {
    this.setData({
      foods: [
        [
          { id: 1, name: '三文鱼', desc: '富含Omega-3脂肪酸，具有天然抗炎作用', reason: '研究显示Omega-3有助于减轻银屑病炎症反应' },
          { id: 2, name: '西兰花', desc: '富含维生素C、维生素K和膳食纤维', reason: '十字花科蔬菜含有硫代葡萄糖苷，有助肝脏解毒' },
          { id: 3, name: '蓝莓', desc: '高抗氧化水果，富含花青素', reason: '花青素能有效清除自由基，减轻氧化应激反应' },
          { id: 4, name: '姜黄', desc: '天然抗炎香料，含姜黄素', reason: '姜黄素可抑制炎症因子，减轻皮肤炎症' },
          { id: 5, name: '绿茶', desc: '富含茶多酚和儿茶素', reason: '儿茶素具有抗氧化和免疫调节作用' },
          { id: 6, name: '菠菜', desc: '铁和叶酸的优质来源', reason: '丰富的维生素和矿物质有助于维持皮肤健康' },
          { id: 7, name: '红薯', desc: '富含β-胡萝卜素和维生素A', reason: '维生素A对皮肤细胞更新和修复至关重要' }
        ],
        [
          { id: 8, name: '辛辣食物', desc: '辣椒、花椒、大蒜等刺激性食物', reason: '可能刺激免疫系统反应，加重炎症症状' },
          { id: 9, name: '酒精饮品', desc: '啤酒、白酒、红酒等所有含酒精饮料', reason: '酒精会扩张血管、加重炎症，影响药效' },
          { id: 10, name: '高糖食品', desc: '甜点、含糖饮料、糖果等', reason: '高血糖会导致炎症因子增加，加重症状' },
          { id: 11, name: '加工肉制品', desc: '香肠、培根、火腿等', reason: '含亚硝酸盐和饱和脂肪，可能诱发炎症' },
          { id: 12, name: '油炸食品', desc: '炸鸡、薯条等高温油炸食物', reason: '富含促炎性反式脂肪酸和AGEs' },
          { id: 13, name: '乳制品（部分）', desc: '牛奶、奶酪等（因人而异）', reason: '部分患者对乳清蛋白敏感，建议尝试忌口观察' }
        ]
      ]
    })
    this.filterFoods()
    this.loadPosts()
  },
  onShow() { this.loadPosts() },
  switchTab(e) {
    this.setData({ tabIndex: e.currentTarget.dataset.index })
    this.filterFoods()
  },
  onSearch(e) {
    this.setData({ searchKey: e.detail.value })
    this.filterFoods()
  },
  filterFoods() {
    const foods = this.data.foods[this.data.tabIndex]
    const key = this.data.searchKey.toLowerCase()
    this.setData({ filteredFoods: key ? foods.filter(f => f.name.includes(key) || f.desc.includes(key)) : foods })
  },
  onPostInput(e) { this.setData({ postContent: e.detail.value }) },
  loadPosts() { this.setData({ posts: wx.getStorageSync('dietPosts') || [] }) },
  savePosts(p) { wx.setStorageSync('dietPosts', p); this.setData({ posts: p }) },
  submitPost() {
    const c = this.data.postContent.trim()
    if (!c) { wx.showToast({ title: '请输入内容', icon: 'none' }); return }
    const p = [{ id: Date.now(), user: '用户', time: new Date().toLocaleDateString('zh-CN'), content: c, likes: 0, liked: false, favs: 0, faved: false }, ...this.data.posts]
    this.savePosts(p); this.setData({ postContent: '' })
    wx.showToast({ title: '分享成功', icon: 'success' })
  },
  toggleLike(e) {
    const id = e.currentTarget.dataset.id
    this.savePosts(this.data.posts.map(p => p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p))
  },
  toggleFav(e) {
    const id = e.currentTarget.dataset.id
    this.savePosts(this.data.posts.map(p => p.id === id ? { ...p, faved: !p.faved, favs: p.faved ? p.favs - 1 : p.favs + 1 } : p))
  }
})