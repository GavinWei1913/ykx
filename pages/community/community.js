// pages/community/community.js — v6 帖子图片上传云存储 + 优化
// ============================================================
// v6 变更：
//   1. 发布帖子时自动上传图片到云存储（cloud storage）
//   2. 创建评论时自动上传图片到云存储
//   3. 上传失败时优雅降级保留本地路径
// ============================================================

const FORBIDDEN_WORDS = ['处方', '偏方', '神药', '根治', '包好', '秘方', '特效', '祖传', '洗脑']

const EMOJIS = ['😊','😂','🥰','😭','😤','🤗','😴','🥳','😎','🤔',
  '👍','🙏','💪','✌️','❤️','🧡','💚','💙','💜','💛',
  '🌿','🌸','🌻','🌞','🌟','☀️','🌈','🍀','🍃','💐',
  '🙌','🎉','🎊','🥺','🤲','✨','🔥','💯','👏','😌'
]

Page({
  data: {
    isLoggedIn: false,
    userInfo: {},
    userIdentifier: '',
    activeTab: 'share',
    posts: [],
    filteredPosts: [],
    myParticipatedPosts: [],
    myNewReplyCount: 0,
    showPublishModal: false,
    publishType: 'share',
    postContent: '',
    postImages: [],
    canSubmitPost: false,
    showEmojiPicker: false,
    showWarning: false,
    warningText: '',
    showCommentModal: false,
    currentPostId: null,
    replyToComment: null,
    commentText: '',
    commentImages: [],
    showCommentEmojiPicker: false,
    canSubmitComment: false,
    showDetailModal: false,
    detailPost: null,
    emojis: EMOJIS,
    safeTop: 44
  },

  // ===================== 基础 =====================

  goBack() { wx.navigateBack() },

  onShow() {
    this.checkLoginState()
    this.loadPosts()
    const st = wx.getStorageSync('safeAreaTop') || 44
    this.setData({ safeTop: st })
  },

  checkLoginState() {
    const app = getApp()
    const hasLogin = !!app.globalData.hasLogin
    const phone = app.globalData.phoneNumber || ''
    const userInfo = JSON.parse(JSON.stringify(app.globalData.userInfo || {}))
    if (!userInfo.phone && phone) userInfo.phone = phone
    if (!userInfo.nickname && phone) userInfo.nickname = '用户' + phone.slice(-4)
    if (!userInfo.avatar) userInfo.avatar = wx.getStorageSync('userAvatar') || ''
    this.setData({
      isLoggedIn: hasLogin,
      userInfo,
      userIdentifier: phone || ''
    })
  },

  goLogin() { wx.navigateTo({ url: '/pages/login/login' }) },

  // ===================== 数据 =====================

  loadPosts() {
    const posts = wx.getStorageSync('community_posts_v2') || []
    this.setData({ posts })
    this.filterPosts()
    this.computeMyParticipation()
  },

  savePosts(posts) {
    wx.setStorageSync('community_posts_v2', posts)
    this.setData({ posts })
    this.filterPosts()
    this.computeMyParticipation()
  },

  filterPosts() {
    const tab = this.data.activeTab
    if (tab === 'mine') {
      this.computeMyParticipation()
      return
    }
    const filtered = this.data.posts.filter(p => p.type === tab)
    this.setData({ filteredPosts: filtered })
  },

  // ===================== 上传图片到云存储 =====================

  async uploadImages(localPaths, folder) {
    if (!localPaths || localPaths.length === 0) return []
    const cloudPaths = []
    for (const localPath of localPaths) {
      try {
        const cloudPath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`
        const res = await wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: localPath
        })
        cloudPaths.push(res.fileID)
      } catch (err) {
        console.warn('[社区] 云上传失败，保留本地路径:', err)
        cloudPaths.push(localPath)
      }
    }
    return cloudPaths
  },

  // ===================== 我的互动 =====================

  computeMyParticipation() {
    const myId = this.data.userIdentifier
    if (!myId) {
      this.setData({ myParticipatedPosts: [], myNewReplyCount: 0, filteredPosts: [] })
      return
    }
    const participated = []
    let totalNew = 0
    for (const post of this.data.posts) {
      const iAmAuthor = post.userId === myId
      const myComments = (post.comments || []).filter(c => c.userId === myId)
      const iCommented = myComments.length > 0
      if (!iAmAuthor && !iCommented) continue
      let myLastTime = post.time || '2000-01-01 00:00'
      if (iCommented) {
        const commentTimes = myComments.map(c => c.time || '2000-01-01 00:00')
        commentTimes.sort()
        if (commentTimes[commentTimes.length - 1] > myLastTime) {
          myLastTime = commentTimes[commentTimes.length - 1]
        }
      }
      const otherComments = (post.comments || []).filter(c => c.userId !== myId && (c.time || '') > myLastTime)
      const newReplyCount = otherComments.length
      if (newReplyCount > 0) totalNew += newReplyCount
      let latestReplyPreview = ''
      if (otherComments.length > 0) {
        const sorted = [...otherComments].sort((a, b) => (b.time || '').localeCompare(a.time || ''))
        latestReplyPreview = sorted[0].content || ''
        if (latestReplyPreview.length > 60) latestReplyPreview = latestReplyPreview.slice(0, 60) + '…'
      }
      let preview = post.content || ''
      const hasMore = preview.length > 80
      if (hasMore) preview = preview.slice(0, 80) + '…'
      participated.push({
        ...post,
        _preview: preview,
        _hasMore: hasMore,
        _myRole: iAmAuthor ? 'author' : 'commenter',
        _newReplyCount: newReplyCount,
        _latestReplyPreview: latestReplyPreview,
        _myLastTime: myLastTime
      })
    }
    participated.sort((a, b) => {
      const getLatest = (p) => {
        if (p._newReplyCount > 0) {
          const others = (p.comments || []).filter(c => c.userId !== myId && (c.time || '') > p._myLastTime)
          const times = others.map(c => c.time || '').sort()
          return times[times.length - 1] || p.time || ''
        }
        return p.time || ''
      }
      return (getLatest(b) || '').localeCompare(getLatest(a) || '')
    })
    this.setData({
      myParticipatedPosts: participated,
      myNewReplyCount: totalNew,
      filteredPosts: this.data.activeTab === 'mine' ? participated : this.data.filteredPosts
    })
  },

  // ===================== 获取用户信息 =====================

  getDisplayName() {
    const app = getApp()
    if (!app.globalData.hasLogin) return ''
    const ui = app.globalData.userInfo || {}
    let name = ui.nickname || ''
    if (!name) {
      const phone = app.globalData.phoneNumber || ''
      name = phone ? '用户' + phone.slice(-4) : ''
    }
    return name
  },

  getUserAvatar() {
    return getApp().globalData.userInfo?.avatar || wx.getStorageSync('userAvatar') || ''
  },

  getCurrentIdentifier() {
    const app = getApp()
    return app.globalData.phoneNumber || ''
  },

  filterContent(text) {
    const lower = text.toLowerCase()
    for (const word of FORBIDDEN_WORDS) {
      if (lower.includes(word)) return { valid: false, word }
    }
    return { valid: true, word: '' }
  },

  // ===================== 标签切换 =====================

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    if (tab && tab !== this.data.activeTab) {
      const newData = { activeTab: tab }
      if (tab === 'mine') { newData.myNewReplyCount = 0 }
      this.setData(newData)
      this.filterPosts()
    }
  },

  // ===================== 帖子点击 =====================

  onPostTap(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const post = this.data.posts.find(p => p.id === id)
    if (!post) return
    if (this.data.activeTab === 'mine') {
      this.setData({ showDetailModal: true, detailPost: post })
    } else {
      setTimeout(() => {
        wx.createSelectorQuery()
          .select(`.post-card[data-id="${id}"]`)
          .boundingClientRect(rect => {
            if (rect) wx.pageScrollTo({ scrollTop: rect.top - 100, duration: 300 })
          })
          .exec()
      }, 350)
    }
  },

  closeDetail() { this.setData({ showDetailModal: false, detailPost: null }) },

  goToPostInTab(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const post = this.data.posts.find(p => p.id === id)
    if (!post) return
    this.closeDetail()
    this.setData({ activeTab: post.type })
    this.filterPosts()
    setTimeout(() => {
      wx.createSelectorQuery()
        .select(`.post-card[data-id="${id}"]`)
        .boundingClientRect(rect => {
          if (rect) wx.pageScrollTo({ scrollTop: rect.top - 100, duration: 300 })
        })
        .exec()
    }, 350)
  },

  // ===================== 发布 =====================

  openPublish(e) {
    const type = e.currentTarget.dataset.type || 'share'
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 800)
      return
    }
    this.setData({
      showPublishModal: true,
      publishType: type,
      postContent: '',
      postImages: [],
      canSubmitPost: false,
      showWarning: false,
      showEmojiPicker: false
    })
  },

  closePublish() {
    this.setData({
      showPublishModal: false,
      postContent: '', postImages: [],
      canSubmitPost: false, showWarning: false, showEmojiPicker: false
    })
  },

  preventClose() {},

  onPostInput(e) {
    const val = e.detail.value
    this.setData({ postContent: val, showWarning: false, canSubmitPost: val.trim().length > 0 })
  },

  toggleEmojiPicker() {
    this.setData({ showEmojiPicker: !this.data.showEmojiPicker, showCommentEmojiPicker: false })
  },

  selectEmoji(e) {
    const emoji = e.currentTarget.dataset.emoji
    const newContent = this.data.postContent + emoji
    this.setData({ postContent: newContent, showEmojiPicker: false, canSubmitPost: newContent.trim().length > 0 })
  },

  choosePostImage() {
    wx.chooseImage({
      count: Math.max(0, 9 - this.data.postImages.length),
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ postImages: [...this.data.postImages, ...res.tempFilePaths] })
      }
    })
  },

  removePostImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.postImages]
    images.splice(index, 1)
    this.setData({ postImages: images })
  },

  async submitPost() {
    const content = this.data.postContent.trim()
    if (!content) { wx.showToast({ title: '请输入内容', icon: 'none' }); return }
    const filter = this.filterContent(content)
    if (!filter.valid) {
      this.setData({ showWarning: true, warningText: `内容包含敏感词「${filter.word}」，请修改后发布` })
      return
    }

    wx.showLoading({ title: '发布中...' })

    // 上传图片到云存储
    const cloudImages = await this.uploadImages(this.data.postImages, 'community/posts')

    const nickname = this.getDisplayName()
    const avatar = this.getUserAvatar()
    const identifier = this.getCurrentIdentifier()
    const now = new Date()
    const timeStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`

    const newPost = {
      id: Date.now(),
      type: this.data.publishType,
      nickname,
      avatar,
      content,
      images: cloudImages,
      time: timeStr,
      likeCount: 0,
      liked: false,
      userId: identifier,
      solved: false,
      comments: []
    }

    this.savePosts([newPost, ...this.data.posts])
    this.closePublish()
    wx.hideLoading()
    wx.showToast({ title: '发布成功 ✓', icon: 'success' })
  },

  // ===================== 交互 =====================

  toggleLike(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    this.savePosts(this.data.posts.map(p =>
      p.id === id ? { ...p, liked: !p.liked, likeCount: p.liked ? Math.max(0, (p.likeCount||0)-1) : (p.likeCount||0)+1 } : p
    ))
  },

  markSolved(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const post = this.data.posts.find(p => p.id === id)
    if (!post || post.type !== 'help') return
    if (post.userId !== this.data.userIdentifier) { wx.showToast({ title: '仅作者可操作', icon: 'none' }); return }
    this.savePosts(this.data.posts.map(p => p.id === id ? { ...p, solved: !p.solved } : p))
    wx.showToast({ title: post.solved ? '已取消解决' : '已标记为已解决', icon: 'success' })
  },

  previewImage(e) {
    const url = e.currentTarget.dataset.url
    if (!url) return
    wx.previewImage({ urls: [url], current: url })
  },

  deletePost(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const post = this.data.posts.find(p => p.id === id)
    if (!post) return
    if (post.userId !== this.data.userIdentifier) { wx.showToast({ title: '只能删除自己的帖子', icon: 'none' }); return }
    wx.showModal({
      title: '删除帖子',
      content: '确定要删除吗？',
      success: (res) => {
        if (!res.confirm) return
        this.savePosts(this.data.posts.filter(p => p.id !== id))
        wx.showToast({ title: '已删除', icon: 'success' })
      }
    })
  },

  // ===================== 评论 =====================

  openComment(e) {
    const id = e.currentTarget.dataset.id
    if (!id) { wx.showToast({ title: '数据异常', icon: 'none' }); return }
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 800)
      return
    }
    this.setData({
      showCommentModal: true,
      currentPostId: id,
      replyToComment: null,
      commentText: '', commentImages: [],
      showCommentEmojiPicker: false,
      canSubmitComment: false
    })
  },

  replyToComment(e) {
    const postId = e.currentTarget.dataset.postid
    const commentId = e.currentTarget.dataset.commentid
    const commentNick = e.currentTarget.dataset.nick || '用户'
    if (!postId || !commentId) return
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => wx.navigateTo({ url: '/pages/login/login' }), 800)
      return
    }
    this.setData({
      showCommentModal: true,
      currentPostId: postId,
      replyToComment: { id: commentId, nickname: commentNick },
      commentText: '', commentImages: [],
      showCommentEmojiPicker: false,
      canSubmitComment: false
    })
  },

  closeComment() {
    this.setData({
      showCommentModal: false, currentPostId: null,
      replyToComment: null, commentText: '', commentImages: [],
      showCommentEmojiPicker: false, canSubmitComment: false
    })
  },

  onCommentInput(e) {
    const val = e.detail.value
    this.setData({ commentText: val, canSubmitComment: val.trim().length > 0 })
  },

  toggleCommentEmojiPicker() {
    this.setData({ showCommentEmojiPicker: !this.data.showCommentEmojiPicker, showEmojiPicker: false })
  },

  selectCommentEmoji(e) {
    const emoji = e.currentTarget.dataset.emoji
    const newText = this.data.commentText + emoji
    this.setData({ commentText: newText, showCommentEmojiPicker: false, canSubmitComment: newText.trim().length > 0 })
  },

  chooseCommentImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ commentImages: [...this.data.commentImages, ...res.tempFilePaths] })
      }
    })
  },

  async submitComment() {
    const text = this.data.commentText.trim()
    if (!text) { wx.showToast({ title: '请输入评论内容', icon: 'none' }); return }
    if (!this.data.currentPostId) { wx.showToast({ title: '数据异常', icon: 'none' }); return }
    const filter = this.filterContent(text)
    if (!filter.valid) { wx.showToast({ title: `包含敏感词「${filter.word}」`, icon: 'none' }); return }

    wx.showLoading({ title: '发送中...' })

    // 上传评论图片到云存储
    const cloudImages = await this.uploadImages(this.data.commentImages, 'community/comments')

    const nickname = this.getDisplayName()
    const avatar = this.getUserAvatar()
    const identifier = this.getCurrentIdentifier()
    const now = new Date()
    const timeStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
    const replyTo = this.data.replyToComment
    const newComment = {
      id: Date.now(),
      nickname, avatar,
      content: text,
      images: cloudImages,
      time: timeStr,
      userId: identifier,
      replyTo: replyTo ? { id: replyTo.id, nickname: replyTo.nickname } : null
    }
    const updatedPosts = this.data.posts.map(p => {
      if (p.id === this.data.currentPostId) {
        const comments = p.comments || []
        return { ...p, comments: [...comments, newComment] }
      }
      return p
    })
    this.savePosts(updatedPosts)
    this.closeComment()
    wx.hideLoading()
    wx.showToast({ title: replyTo ? '回复成功 ✓' : '评论成功 ✓', icon: 'success' })
  },

  deleteComment(e) {
    const postId = e.currentTarget.dataset.postid
    const commentId = e.currentTarget.dataset.commentid
    if (!postId || !commentId) return
    wx.showModal({
      title: '删除评论',
      content: '确定要删除吗？',
      success: (res) => {
        if (!res.confirm) return
        const updatedPosts = this.data.posts.map(p => {
          if (p.id === postId) {
            const comments = (p.comments || []).filter(c => c.id !== commentId)
            return { ...p, comments }
          }
          return p
        })
        this.savePosts(updatedPosts)
        wx.showToast({ title: '已删除', icon: 'success' })
      }
    })
  }
})
