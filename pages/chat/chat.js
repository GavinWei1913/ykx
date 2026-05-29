// pages/chat/chat.js — AI 生活助手（文字 + 语音输入）
// ============================================================
// 语音方案：wx.getRecorderManager() 原生录音 + 云函数百度 ASR
// 交互：touchstart（长按开始）→ touchend（松开发送）→ touchcancel（取消）
// 自动滚动：进入页面自动滚动到最新消息
// ============================================================

let recorderManager = null     // 原生录音管理器
let touchStartTime = 0        // 触摸开始时间戳（防短按）
let touchStartY = 0           // 触摸起始 Y 坐标（检测上滑取消）
let isCancelling = false      // 是否正在上滑取消
let tempFilePath = ''         // 录音临时文件路径
const CANCEL_THRESHOLD = 50   // 上滑取消阈值（像素）
const MIN_TOUCH_MS = 300      // 最短有效触摸时长（防误触）

Page({
  data: {
    messages: [],
    inputText: '',
    inputPlaceholder: '请输入你的问题...',
    isLoading: false,
    isInitialized: false,

    // 语音相关
    voiceState: 'idle',        // 'idle' | 'recording' | 'cancel'
    voiceEnabled: true,        // 语音功能是否可用
    recording: false,          // 是否正在录音中

    // 自动滚动：每次给一个新值以触发 scroll-into-view
    scrollToId: ''
  },

  // ================================================================
  // 🏁 生命周期
  // ================================================================
  onLoad() {
    this.initRecorder()
    this.loadChatHistory()
  },

  onUnload() {
    this.saveChatHistory()
  },

  // ================================================================
  // 📜 自动滚动到最新消息
  // ================================================================
  _scrollToBottom() {
    // 先清空再赋值，确保 scroll-into-view 值变化触发滚动
    this.setData({ scrollToId: '' }, () => {
      setTimeout(() => {
        this.setData({ scrollToId: 'lastMsg' })
      }, 50)
    })
  },

  // ================================================================
  // 🎤 语音输入 — 初始化原生录音管理器
  // ================================================================
  initRecorder() {
    try {
      recorderManager = wx.getRecorderManager()

      // ── 录音启动 ──
      recorderManager.onStart(() => {
        console.log('[语音] 录音已启动')
      })

      // ── 录音暂停 ──
      recorderManager.onPause(() => {
        console.log('[语音] 录音已暂停')
      })

      // ── 录音停止（获得临时文件） ──
      recorderManager.onStop((res) => {
        tempFilePath = res.tempFilePath || ''
        const duration = res.duration || 0
        console.log('[语音] 录音结束:', tempFilePath, duration + 'ms')

        this.setData({
          voiceState: 'idle',
          recording: false
        })

        // 如果是正常松手发送 → 转文字并发送
        if (!isCancelling && tempFilePath && duration > 300) {
          this._speechToText(tempFilePath)
        } else if (isCancelling) {
          wx.showToast({ title: '已取消录音', icon: 'none' })
        }
        isCancelling = false
      })

      // ── 录音错误 ──
      recorderManager.onError((err) => {
        console.error('[语音] 录音错误:', err)
        wx.showToast({ title: '录音失败，请重试', icon: 'none' })
        this.setData({ voiceState: 'idle', recording: false })
        isCancelling = false
      })

      // ── 录音帧数据（用于波形，可选） ──
      recorderManager.onFrameRecorded((res) => {
        // 可用来绘制实时波形
      })

      console.log('[语音] ✅ 录音管理器初始化成功')
    } catch (err) {
      console.error('[语音] ❌ 录音管理器初始化失败:', err)
      this.setData({
        voiceEnabled: false,
        inputPlaceholder: '请输入你的问题...（语音暂不可用）'
      })
    }
  },

  // ================================================================
  // 🎤 语音转文字（云函数百度 ASR）
  // ================================================================
  _speechToText(filePath) {
    const fs = wx.getFileSystemManager()
    let audioBase64 = ''
    try {
      audioBase64 = fs.readFileSync(filePath, 'base64')
    } catch (err) {
      console.error('[语音] 读取音频文件失败:', err)
      wx.showToast({ title: '语音处理失败，请重试', icon: 'none' })
      return
    }

    wx.showLoading({ title: '语音识别中...' })

    wx.cloud.callFunction({
      name: 'aiChat',
      data: {
        action: 'speechToText',
        audioBase64: audioBase64,
        format: 'mp3',
        rate: 16000
      },
      success: (res) => {
        wx.hideLoading()
        const result = res.result
        if (result && result.code === 200 && result.text) {
          const text = result.text.trim()
          if (text) {
            console.log('[语音] 识别文字:', text)
            this._sendUserText(text)
          } else {
            wx.showToast({ title: '未识别到语音内容', icon: 'none' })
          }
        } else {
          console.error('[语音] 识别失败:', result)
          wx.showToast({ title: result?.error || '语音识别失败', icon: 'none' })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        console.error('[语音] 云函数调用失败:', err)
        wx.showToast({ title: '网络异常，请重试', icon: 'none' })
      }
    })
  },

  // ================================================================
  // 🎤 语音输入 — 触摸事件
  // ================================================================

  // ── touchstart：长按开始录音 ──
  onVoiceTouchStart(e) {
    // 防止重复触发
    if (this.data.recording || this.data.isLoading) return

    touchStartTime = Date.now()
    touchStartY = e.touches[0].clientY
    isCancelling = false

    // 检查/申请麦克风权限
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.record'] === true) {
          // 已授权 → 直接启动
          this._startRecording()
        } else if (res.authSetting['scope.record'] === false) {
          // 已拒绝 → 引导用户去设置
          wx.showModal({
            title: '需要麦克风权限',
            content: '语音输入需要麦克风权限，请在设置中开启',
            confirmText: '去设置',
            success: (r) => {
              if (r.confirm) wx.openSetting()
            }
          })
        } else {
          // 从未申请 → 弹出授权
          wx.authorize({
            scope: 'scope.record',
            success: () => this._startRecording(),
            fail: () => {
              wx.showToast({ title: '麦克风权限被拒绝', icon: 'none' })
            }
          })
        }
      },
      fail: () => {
        // getSetting 失败时尝试直接授权
        wx.authorize({
          scope: 'scope.record',
          success: () => this._startRecording(),
          fail: () => {
            wx.showToast({ title: '麦克风权限申请失败', icon: 'none' })
          }
        })
      }
    })
  },

  // 实际启动录音
  _startRecording() {
    this.setData({
      voiceState: 'recording',
      recording: true
    })

    // 震动反馈
    wx.vibrateShort({ type: 'medium' })

    // 启动原生录音
    recorderManager.start({
      duration: 60000,        // 最长60秒
      sampleRate: 16000,      // 16kHz（百度 ASR 推荐）
      numberOfChannels: 1,    // 单声道
      encodeBitRate: 16000,
      format: 'mp3'           // mp3 格式
    })
  },

  // ── touchmove：检测上滑取消 ──
  onVoiceTouchMove(e) {
    if (!this.data.recording) return

    const moveY = e.touches[0].clientY
    const movedUp = touchStartY - moveY

    if (movedUp > CANCEL_THRESHOLD && !isCancelling) {
      // 上滑超过阈值 → 进入取消状态
      isCancelling = true
      this.setData({ voiceState: 'cancel' })
      wx.vibrateShort({ type: 'light' })
    } else if (movedUp <= CANCEL_THRESHOLD && isCancelling) {
      // 滑回阈值内 → 恢复录音状态
      isCancelling = false
      this.setData({ voiceState: 'recording' })
    }
  },

  // ── touchend：松开手指 ──
  onVoiceTouchEnd() {
    if (!this.data.recording) return

    const duration = Date.now() - touchStartTime

    // 短按（<300ms）→ 忽略，不录音不发送
    if (duration < MIN_TOUCH_MS) {
      recorderManager.stop()
      this.setData({ voiceState: 'idle', recording: false })
      isCancelling = false
      return
    }

    // 停止录音（触发 onStop 回调）
    recorderManager.stop()
  },

  // ── touchcancel：系统中断（来电、下拉通知栏等） ──
  onVoiceTouchCancel() {
    if (!this.data.recording) return
    isCancelling = true  // 标记为取消
    recorderManager.stop()
  },

  // ================================================================
  // 💾 聊天历史
  // ================================================================
  loadChatHistory() {
    try {
      const openid = wx.getStorageSync('openid') || 'default'
      const saved = wx.getStorageSync(`chat_history_${openid}`)
      if (saved && Array.isArray(saved) && saved.length > 0) {
        this.setData({ messages: saved, isInitialized: true }, () => {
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
      this._scrollToBottom()
    })
  },

  saveChatHistory() {
    try {
      const openid = wx.getStorageSync('openid') || 'default'
      const msgs = this.data.messages
      wx.setStorageSync(`chat_history_${openid}`, msgs.length > 1800 ? msgs.slice(-1800) : msgs)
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

  // ================================================================
  // ⌨️ 文字输入
  // ================================================================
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
  // 🚀 发送消息（文字 / 语音共用）
  // ================================================================

  // 点击发送按钮（文字输入）
  sendMessage() {
    const text = this.data.inputText.trim()
    if (!text || this.data.isLoading) return
    this._sendUserText(text)
  },

  // 统一发送入口
  _sendUserText(text) {
    const userMsg = { role: 'user', type: 'text', content: text }
    const messages = [...this.data.messages, userMsg]
    this.setData({ messages, inputText: '', isLoading: true }, () => {
      this._scrollToBottom()
    })

    // 预留 AI 回复占位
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
        } else {
          last.content = '抱歉，' + (result?.error || 'AI服务暂不可用')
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
        this.setData({ messages: msgs, isLoading: false }, () => {
          this._scrollToBottom()
        })
        this.saveChatHistory()
      }
    })
  }
})
