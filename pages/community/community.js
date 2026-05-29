// pages/community/community.js — v5 修复WXML编译错误 + 我的互动优化
// ============================================================
// v5 变更：
//   1. WXML: 移除 bindtap="{{...}}" 表达式（导致编译错误"u is not a function"）
//      改用静态 bindtap="onPostTap"，在 JS 中判断当前 tab
//   2. WXML: wx:for-item="post" → "postItem" 避免冲突
//   3. 我的互动：点击帖子内容 → 弹窗展示完整帖子详情
//   4. 修复 removePostImage 中的变量名错误
// ============================================================

const FORBIDDEN_WORDS = ['处方', '偏方', '神药', '根治', '包好', '秘方', '特效', '祖传', '洗脑']

const EMOJIS = ['😊','😂','🥰','😭','😤','🤗','😴','🥳','😎','🤔',
  '👍','🙏','💪','✌️','❤️','🧡','💚','💙','💜','💛',
  '🌿','🌸','🌻','🌞','🌟','☀️','🌈','🍀','🍃','💐',
  '🙌','🎉','🎊','🥺','🤲','✨','🔥','💯','👏','😌']

Page({
  data: {
    // 登录相关
    isLoggedIn: false,
    userInfo: {},
    userIdentifier: '',

    // 标签切换: 'share' | 'help' | 'mine'
    activeTab: 'share',

    // 帖子数据
    posts: [],
    filteredPosts: [],    // 按当前标签过滤后的帖子

    // ★ 我的互动数据
    myParticipatedPosts: [],
    myNewReplyCount: 0,      // 总新回复数

    // 发布弹窗
    showPublishModal: false,
    publishType: 'share',
    postContent: '',
    postImages: [],
    canSubmitPost: false,
    showEmojiPicker: false,
    showWarning: false,
    warningText: '',

    // 评论弹窗
    showCommentModal: false,
    currentPostId: null,
    replyToComment: null,
    commentText: '',
    commentImages: [],
    showCommentEmojiPicker: false,
    canSubmitComment: false,

    // ★ 帖子详情弹窗（我的互动点击后显示）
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

  // ===================== ★ 我的互动 =====================

  computeMyParticipation() {
    const myId = this.data.userIdentifier
    if (!myId) {
      this.setData({ myParticipatedPosts: [], myNewReplyCount: 0, filteredPosts: [] })
      return
    }

    const participated = []
    let totalNew = 0

    for (const post of this.data.posts) {
      // 判断我是否参与了
      const iAmAuthor = post.userId === myId
      const myComments = (post.comments || []).filter(c => c.userId === myId)
      const iCommented = myComments.length > 0

      if (!iAmAuthor && !iCommented) continue

      // 计算我的最后活动时间
      let myLastTime = post.time || '2000-01-01 00:00'
      if (iCommented) {
        const commentTimes = myComments.map(c => c.time || '2000-01-01 00:00')
        commentTimes.sort()
        if (commentTimes[commentTimes.length - 1] > myLastTime) {
          myLastTime = commentTimes[commentTimes.length - 1]
        }
      }

      // 计算别人给我的新回复数（别人在我之后的评论/回复）
      const otherComments = (post.comments || []).filter(c => c.userId !== myId && (c.time || '') > myLastTime)
      const newReplyCount = otherComments.length

      if (newReplyCount > 0) totalNew += newReplyCount

      // 最近一条新回复的预览
      let latestReplyPreview = ''
      if (otherComments.length > 0) {
        const sorted = [...otherComments].sort((a, b) => (b.time || '').localeCompare(a.time || ''))
        latestReplyPreview = sorted[0].content || ''
        if (latestReplyPreview.length > 60) latestReplyPreview = latestReplyPreview.slice(0, 60) + '…'
      }

      // ★ 生成内容预览（仅显示前80字）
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

    // 按最新回复时间排序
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
      if (tab === 'mine') {
        newData.myNewReplyCount = 0
      }
      this.setData(newData)
      this.filterPosts()
    }
  },

  // ===================== ★ 我的互动点击处理 =====================

  onPostTap(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const post = this.data.posts.find(p => p.id === id)
    if (!post) return

    if (this.data.activeTab === 'mine') {
      // ★ 我的互动模式 → 显示帖子详情弹窗
      this.setData({
        showDetailModal: true,
        detailPost: post
      })
    } else {
      // 普通模式 → 滚动到该帖子
      setTimeout(() => {
        wx.createSelectorQuery()
          .select(`.post-card[data-id="${id}"]`)
          .boundingClientRect(rect => {
            if (rect) {
              wx.pageScrollTo({ scrollTop: rect.top - 100, duration: 300 })
            }
          })
          .exec()
      }, 350)
    }
  },

  closeDetail() {
    this.setData({
      showDetailModal: false,
      detailPost: null
    })
  },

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
          if (rect) {
            wx.pageScrollTo({ scrollTop: rect.top - 100, duration: 300 })
          }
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
      postContent: '',
      postImages: [],
      canSubmitPost: false,
      showWarning: false,
      showEmojiPicker: false
    })
  },

  preventClose() {},

  onPostInput(e) {
    const val = e.detail.value
    this.setData({
      postContent: val,
      showWarning: false,
      canSubmitPost: val.trim().length > 0
    })
  },

  toggleEmojiPicker() {
    this.setData({
      showEmojiPicker: !this.data.showEmojiPicker,
      showCommentEmojiPicker: false
    })
  },

  selectEmoji(e) {
    const emoji = e.currentTarget.dataset.emoji
    const newContent = this.data.postContent + emoji
    this.setData({
      postContent: newContent,
      showEmojiPicker: false,
      canSubmitPost: newContent.trim().length > 0
    })
  },

  choosePostImage() {
    const that = this
    wx.chooseImage({
      count: Math.max(0, 9 - this.data.postImages.length),
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        that.setData({ postImages: [...that.data.postImages, ...res.tempFilePaths] })
      }
    })
  },

  removePostImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.postImages]
    images.splice(index, 1)
    this.setData({ postImages: images })
  },

  submitPost() {
    const content = this.data.postContent.trim()
    if (!content) { wx.showToast({ title: '请输入内容', icon: 'none' }); return }

    const filter = this.filterContent(content)
    if (!filter.valid) {
      this.setData({ showWarning: true, warningText: `内容包含敏感词「${filter.word}」，请修改后发布` })
      return
    }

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
      images: this.data.postImages,
      time: timeStr,
      likeCount: 0,
      liked: false,
      userId: identifier,
      solved: false,
      comments: []
    }

    this.savePosts([newPost, ...this.data.posts])
    this.closePublish()
    wx.showToast({ title: '发布成功 ✓', icon: 'success' })
  },

  // ===================== 交互 =====================

  toggleLike(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    this.savePosts(this.data.posts.map(p =>
      p.id === id ? {
        ...p,
        liked: !p.liked,
        likeCount: p.liked ? Math.max(0, (p.likeCount||0)-1) : (p.likeCount||0)+1
      } : p
    ))
  },

  markSolved(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const post = this.data.posts.find(p => p.id === id)
    if (!post || post.type !== 'help') return
    if (post.userId !== this.data.userIdentifier) {
      wx.showToast({ title: '仅作者可操作', icon: 'none' })
      return
    }
    this.savePosts(this.data.posts.map(p =>
      p.id === id ? { ...p, solved: !p.solved } : p
    ))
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
    if (post.userId !== this.data.userIdentifier) {
      wx.showToast({ title: '只能删除自己的帖子', icon: 'none' })
      return
    }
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
      commentText: '',
      commentImages: [],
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
      commentText: '',
      commentImages: [],
      showCommentEmojiPicker: false,
      canSubmitComment: false
    })
  },

  closeComment() {
    this.setData({
      showCommentModal: false,
      currentPostId: null,
      replyToComment: null,
      commentText: '',
      commentImages: [],
      showCommentEmojiPicker: false,
      canSubmitComment: false
    })
  },

  onCommentInput(e) {
    const val = e.detail.value
    this.setData({
      commentText: val,
      canSubmitComment: val.trim().length > 0
    })
  },

  toggleCommentEmojiPicker() {
    this.setData({
      showCommentEmojiPicker: !this.data.showCommentEmojiPicker,
      showEmojiPicker: false
    })
  },

  selectCommentEmoji(e) {
    const emoji = e.currentTarget.dataset.emoji
    const newText = this.data.commentText + emoji
    this.setData({
      commentText: newText,
      showCommentEmojiPicker: false,
      canSubmitComment: newText.trim().length > 0
    })
  },

  chooseCommentImage() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        that.setData({ commentImages: [...that.data.commentImages, ...res.tempFilePaths] })
      }
    })
  },

  submitComment() {
    const text = this.data.commentText.trim()
    if (!text) { wx.showToast({ title: '请输入评论内容', icon: 'none' }); return }
    if (!this.data.currentPostId) { wx.showToast({ title: '数据异常', icon: 'none' }); return }
    const filter = this.filterContent(text)
    if (!filter.valid) {
      wx.showToast({ title: `包含敏感词「${filter.word}」`, icon: 'none' }); return
    }
    const nickname = this.getDisplayName()
    const avatar = this.getUserAvatar()
    const identifier = this.getCurrentIdentifier()
    const now = new Date()
    const timeStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
    const replyTo = this.data.replyToComment
    const newComment = {
      id: Date.now(),
      nickname,
      avatar,
      content: text,
      images: this.data.commentImages,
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
