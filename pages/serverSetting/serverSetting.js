// pages/serverSetting/serverSetting.js — 服务器地址设置（真机调试用）
// v2: 增加自动检测局域网服务功能
const STORAGE_KEY = 'aiServerIp'

Page({
  data: {
    serverIp: '',
    currentIp: '',
    statusText: '未检测',
    statusDotClass: 'status-dot-offline',
    ipModified: false,
    isScanning: false,
    scanResults: [],
    detectedIps: [],
    commonIps: [
      '192.168.1.100:3001',
      '192.168.1.101:3001',
      '192.168.1.102:3001',
      '192.168.1.103:3001',
      '192.168.1.104:3001',
      '192.168.1.105:3001',
      '192.168.0.100:3001',
      '192.168.0.101:3001',
      '10.0.0.2:3001',
      '172.16.0.2:3001'
    ]
  },

  onLoad() {
    const savedIp = wx.getStorageSync(STORAGE_KEY) || ''
    this.setData({
      serverIp: savedIp,
      currentIp: savedIp,
      ipModified: false
    })
  },

  onIpInput(e) {
    const val = e.detail.value
    this.setData({
      serverIp: val,
      ipModified: val !== this.data.currentIp
    })
  },

  saveIp() {
    const ip = this.data.serverIp.trim()
    if (!ip) {
      wx.showToast({ title: '请输入IP地址', icon: 'none' })
      return
    }
    // 简单格式校验
    if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d+$/.test(ip)) {
      wx.showToast({ title: '格式错误，示例: 192.168.1.100:3001', icon: 'none' })
      return
    }
    wx.setStorageSync(STORAGE_KEY, ip)
    this.setData({
      currentIp: ip,
      ipModified: false,
      statusText: '已保存',
      statusDotClass: 'status-dot-offline'
    })
    wx.showToast({ title: '已保存', icon: 'success' })
  },

  testConnection() {
    const ip = this.data.currentIp || this.data.serverIp
    if (!ip) {
      wx.showToast({ title: '请先设置IP地址', icon: 'none' })
      return
    }

    this.setData({ statusText: '连接中...', statusDotClass: 'status-dot-checking' })

    wx.request({
      url: `http://${ip}/api/health`,
      method: 'GET',
      timeout: 5000,
      success: (res) => {
        if (res.statusCode === 200) {
          const lanIps = res.data?.lanIps || []
          let ipInfo = `✅ 连接成功`
          if (lanIps.length > 0) {
            ipInfo += `\n本机IP: ${lanIps[0]}`
          }
          this.setData({
            statusText: '✅ 连接成功',
            statusDotClass: 'status-dot-online'
          })
          wx.showToast({ title: '连接成功！', icon: 'success' })
        } else {
          this.setData({
            statusText: `❌ 状态码: ${res.statusCode}`,
            statusDotClass: 'status-dot-offline'
          })
        }
      },
      fail: (err) => {
        this.setData({
          statusText: `❌ 连接失败: ${err.errMsg || '超时'}`,
          statusDotClass: 'status-dot-offline'
        })
        wx.showToast({ title: '连接失败，请检查IP和网络', icon: 'none' })
      }
    })
  },

  // ====== 自动检测局域网中的 AI 代理服务 ======
  autoDetect() {
    const self = this
    this.setData({
      isScanning: true,
      scanResults: [],
      statusText: '🔍 正在自动检测...',
      statusDotClass: 'status-dot-checking'
    })

    wx.showLoading({ title: '正在扫描局域网...', mask: true })

    // 常见局域网 IP 段
    const subnets = [
      { prefix: '192.168.1', start: 1, end: 10 },
      { prefix: '192.168.0', start: 1, end: 10 },
      { prefix: '192.168.2', start: 1, end: 5 },
      { prefix: '10.0.0', start: 1, end: 10 },
      { prefix: '172.16.0', start: 1, end: 5 },
      { prefix: '172.17.0', start: 1, end: 5 },
      { prefix: '172.18.0', start: 1, end: 5 },
      { prefix: '172.19.0', start: 1, end: 5 },
      { prefix: '172.20.0', start: 1, end: 5 }
    ]

    const results = []
    let completed = 0
    let total = 0

    // 计算总请求数
    subnets.forEach(s => { total += (s.end - s.start + 1) })

    subnets.forEach((subnet) => {
      for (let i = subnet.start; i <= subnet.end; i++) {
        const ip = `${subnet.prefix}.${i}`
        const url = `http://${ip}:3001/api/health`

        wx.request({
          url: url,
          method: 'GET',
          timeout: 2000,
          success: (res) => {
            if (res.statusCode === 200) {
              const address = `${ip}:3001`
              // 去重
              if (!results.find(r => r.address === address)) {
                results.push({
                  address: address,
                  hostname: res.data?.name || res.data?.hostname || `IP: ${ip}`,
                  model: res.data?.model || 'AI代理'
                })
                self.setData({
                  scanResults: [...results],
                  statusText: `🔍 已发现 ${results.length} 个服务`,
                  statusDotClass: 'status-dot-checking'
                })
              }
            }
          },
          fail: () => {
            // 忽略超时的 IP
          },
          complete: () => {
            completed++
            if (completed >= total) {
              // 扫描完成
              wx.hideLoading()
              
              if (results.length > 0) {
                self.setData({
                  isScanning: false,
                  statusText: `✅ 发现 ${results.length} 个AI服务`,
                  statusDotClass: 'status-dot-online'
                })
                wx.showToast({ 
                  title: `发现 ${results.length} 个服务，点击即可填入`, 
                  icon: 'none',
                  duration: 2500
                })
              } else {
                self.setData({
                  isScanning: false,
                  statusText: '❌ 未发现AI服务',
                  statusDotClass: 'status-dot-offline'
                })
                wx.showToast({ 
                  title: '未发现AI服务，请手动输入', 
                  icon: 'none' 
                })
              }
            }
          }
        })
      }
    })

    // 超时保护：30秒后强制结束扫描
    setTimeout(() => {
      if (self.data.isScanning) {
        wx.hideLoading()
        self.setData({
          isScanning: false,
          statusText: results.length > 0 
            ? `✅ 发现 ${results.length} 个AI服务` 
            : '⏱️ 扫描超时，请手动输入IP',
          statusDotClass: results.length > 0 ? 'status-dot-online' : 'status-dot-offline'
        })
        if (results.length > 0) {
          wx.showToast({ title: `发现 ${results.length} 个服务`, icon: 'none' })
        }
      }
    }, 30000)
  },

  // 点击扫描结果快速填入
  useDetectedIp(e) {
    const ip = e.currentTarget.dataset.ip
    this.setData({
      serverIp: ip,
      ipModified: ip !== this.data.currentIp
    })
    wx.showToast({ title: `已填入: ${ip}`, icon: 'none' })
  },

  quickFill(e) {
    const ip = e.currentTarget.dataset.ip
    this.setData({
      serverIp: ip,
      ipModified: ip !== this.data.currentIp
    })
  },

  goBack() {
    wx.navigateBack()
  }
})
