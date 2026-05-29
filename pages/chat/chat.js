// pages/chat/chat.js — AI 生活助手（仅文字输入）
// ============================================================
// v2 变更：
//   1. 彻底移除语音输入功能（录音管理器 + 百度ASR + 触摸事件）
//   2. 新增 Markdown → HTML 渲染，AI回复支持粗体/列表/换行
//   3. 退出登录时自动清聊天记录
//   4. 支持首页快捷问题（globalData.quickQuestion）
// ============================================================

// 简单的 Markdown → HTML 转换器
function markdownToHtml(text) {
  if (!text) return ''
  let html = text
    // 转义 HTML 特殊字符
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // 换行转 <br/>
    .replace(/\n/g, '<br/>')
    // **粗体**
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // *斜体*
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // 行首 - 列表项
    .replace(/^(?:<br\/>)*[-•]\s+(.+)$/gm, '<li>$1</li>')
    // 包裹连续的 li
    .replace(/((?:<li>.*?<\/li>)+)/g, '<ul>$1</ul>')

  return html
}

Page({
  data: {
    messages: [],
    inputText: '',
    inputPlaceholder: '请输入你的问题...',
    isLoading: false,
    isInitialized: false,
    scrollToId: ''
  },

  // ================================================================
  // 🏁 生命周期
  // ================================================================
  onLoad() {
    this.loadChatHistory()

    // 检查是否有快捷问题
    const app = getApp()
    const quickQ = app.globalData.quickQuestion
    if (quickQ) {
      app.globalData.quickQuestion = ''
      // 等待初始化完成后再发送
      setTimeout(() => this._sendUserText(quickQ), 500)
    }
  },

  onUnload() {
    this.saveChatHistory()
  },

  _scrollToBottom() {
    this.setData({ scrollToId: '' }, () => {
      setTimeout(() => {
        this.setData({ scrollToId: 'lastMsg' })
      }, 50)
    })
  },

  // ================================================================
  // 💾 聊天历史
  // ================================================================
  loadChatHistory() {
    try {
      const openid = wx.getStorageSync('openid') || 'default'
      const saved = wx.getStorageSync(`chat_history_${openid}`)
      if (saved && Array.isArray(saved) && saved.length > 0) {
        const enriched = saved.map(m => {
          if (m.role === 'assistant') {
            return { ...m, html: markdownToHtml(m.content) }
          }
          return m
        })
        this.setData({ messages: enriched, isInitialized: true }, () => {
          this._scrollToBottom()
        })
        return
      }
    } catch (e) {}

    this.setData({
      messages: [{
        role: 'assistant',
        content: '你好！我是你的 **AI生活助手** 🌿\n\n我可以帮你解答：\n\n• 银屑病病因、分型、治疗方案\n• 药物使用注意事项\n• 日常皮肤护理建议\n• 饮食营养调理与忌口\n• 抗炎饮食与营养素补充\n• 生活方式改善建议\n• 情绪管理与心理支持\n\n**请告诉我你的问题，我会尽力提供专业、温和的建议。**\n\n⚠️ 我的建议仅供参考，不能替代医生诊疗。'
      }],
      isInitialized: true
    }, () => {
      this._updateAIMessagesHtml()
      this._scrollToBottom()
    })
  },

  _updateAIMessagesHtml() {
    const msgs = this.data.messages.map(m => {
      if (m.role === 'assistant' && !m.html) {
        return { ...m, html: markdownToHtml(m.content) }
      }
      return m
    })
    this.setData({ messages: msgs })
  },

  saveChatHistory() {
    try {
      const openid = wx.getStorageSync('openid') || 'default'
      const msgs = this.data.messages
      const clean = msgs.map(m => {
        const { html, ...rest } = m
        return rest
      })
      wx.setStorageSync(`chat_history_${openid}`, clean.length > 1800 ? clean.slice(-1800) : clean)
    } catch (e) {}
  },

  clearChatHistory() {
    try {
      const openid = wx.getStorageSync('openid') || 'default'
      wx.removeStorageSync(`chat_history_${openid}`)
    } catch (e) {}
  },

  goBack() {
    this.saveChatHistory()
    wx.navigateBack()
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value })
  },

  clearChat() {
    wx.showModal({
      title: '清空对话',
      content: '确定清空所有聊天记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.clearChatHistory()
          this.setData({ messages: [] })
          this.loadChatHistory()
        }
      }
    })
  },

  // ================================================================
  // 🚀 发送消息
  // ================================================================
  sendMessage() {
    const text = this.data.inputText.trim()
    if (!text || this.data.isLoading) return
    this._sendUserText(text)
  },

  _sendUserText(text) {
    const userMsg = { role: 'user', type: 'text', content: text }
    const messages = [...this.data.messages, userMsg]
    this.setData({ messages, inputText: '', isLoading: true }, () => {
      this._scrollToBottom()
    })

    messages.push({ role: 'assistant', type: 'text', content: '' })
    this.setData({ messages }, () => {
      this._scrollToBottom()
    })

    this._callAI(messages.slice(0, -1))
  },

  // ================================================================
  // 🤖 AI 调用（云函数）
  // ================================================================
  _callAI(messages) {
    wx.cloud.callFunction({
      name: 'aiChat',
      data: {
        action: 'chat',
        messages: messages.map(m => ({ role: m.role, content: m.content }))
      },
      success: (res) => {
        const result = res.result
        const msgs = this.data.messages
        const last = msgs[msgs.length - 1]
        if (result && result.code === 200 && result.reply) {
          last.content = result.reply
          last.html = markdownToHtml(result.reply)
        } else {
          last.content = '抱歉，' + (result?.error || 'AI服务暂不可用')
          last.html = markdownToHtml(last.content)
        }
        this.setData({ messages: msgs, isLoading: false }, () => {
          this._scrollToBottom()
        })
        this.saveChatHistory()
      },
      fail: (err) => {
        console.error('[AI] 失败:', err)
        const msgs = this.data.messages
        msgs[msgs.length - 1].content = '网络连接失败，请检查网络后重试。'
        msgs[msgs.length - 1].html = markdownToHtml(msgs[msgs.length - 1].content)
        this.setData({ messages: msgs, isLoading: false }, () => {
          this._scrollToBottom()
        })
        this.saveChatHistory()
      }
    })
  }
})
