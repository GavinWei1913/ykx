// 云函数：aiChat — AI 聊天 + 百度语音识别
// ============================================================
// action: chat          → 火山引擎方舟(豆包)AI 聊天
// action: speechToText  → 百度语音识别 ASR
// ============================================================

const cloud = require('wx-server-sdk')
cloud.init({
  env: 'yxbshzs-d9g9t3hrwb73c98ba'
})

// ===== 火山引擎 AI 聊天配置 =====
const ARK_API_KEY = 'ark-5d407f5a-d2c0-47df-989b-da7015819a4d-35155'
const ENDPOINT_ID = 'ep-20260522005150-cvmcf'
const ARK_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
const MAX_HISTORY_ROUNDS = 4

// ===== 百度语音识别配置 =====
// ⚠️ 请替换成你自己的百度智能云 API Key 和 Secret Key
// 获取地址：https://console.bce.baidu.com/ai/#/ai/speech/overview
const BAIDU_API_KEY = 'YOUR_BAIDU_API_KEY'
const BAIDU_SECRET_KEY = 'YOUR_BAIDU_SECRET_KEY'

exports.main = async (event, context) => {
  const { action } = event

  switch (action) {
    case 'chat':
      return await handleChat(event)
    case 'speechToText':
      return await handleSpeechToText(event)
    default:
      return { code: 400, error: '未知 action: ' + action }
  }
}

// ===== 🤖 AI 聊天 =====
async function handleChat(event) {
  const startTime = Date.now()
  const { messages } = event

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return { code: 400, error: '请提供 messages 数组' }
  }

  const trimmed = messages.length > MAX_HISTORY_ROUNDS * 2
    ? messages.slice(-MAX_HISTORY_ROUNDS * 2)
    : messages

  console.log(`[aiChat] 消息: ${messages.length}→${trimmed.length}`)

  const systemMsg = {
    role: 'system',
    content: `你是AI生活助手，银屑病患者的生活健康伴侣。回答简洁实用不超过200字。涉及用药或诊断时提醒以医生意见为准。风格温和专业。`
  }

  try {
    const result = await httpsRequest(ARK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_API_KEY}`
      },
      body: JSON.stringify({
        model: ENDPOINT_ID,
        messages: [systemMsg, ...trimmed],
        temperature: 0.4,
        max_tokens: 200,
        stream: false
      }),
      timeout: 6000
    })

    console.log(`[aiChat] API响应: ${Date.now() - startTime}ms, 状态: ${result.statusCode}`)

    if (result.statusCode === 200) {
      const data = JSON.parse(result.body)
      const reply = data.choices?.[0]?.message?.content || ''
      if (!reply) {
        return { code: 500, error: 'AI 返回内容为空' }
      }
      console.log(`[aiChat] ✅ 完成, ${reply.length}字, ${Date.now() - startTime}ms`)
      return { code: 200, reply: reply }
    } else {
      let errorData
      try { errorData = JSON.parse(result.body) } catch (e) { errorData = {} }
      let errorMsg = errorData.error?.message || `API错误 ${result.statusCode}`
      if (errorData.error?.code === 'InvalidEndpointOrModel.NotFound') {
        errorMsg = `推理接入点(${ENDPOINT_ID})不存在或无权访问`
      } else if (errorData.error?.code === 'Insufficient' || result.statusCode === 402) {
        errorMsg = '账户余额不足'
      } else if (errorData.error?.code === 'RateLimit') {
        errorMsg = 'API请求频率过高'
      }
      return { code: result.statusCode, error: errorMsg }
    }
  } catch (err) {
    console.error('[aiChat] 💥 异常:', err.message)
    return { code: 500, error: 'AI 服务请求异常: ' + err.message }
  }
}

// ===== 🎤 百度语音识别 (ASR) =====
async function handleSpeechToText(event) {
  const startTime = Date.now()
  const { audioBase64, format = 'mp3', rate = 16000 } = event

  if (!audioBase64) {
    return { code: 400, error: '请提供音频数据' }
  }

  try {
    // 1. 获取百度 access_token
    const tokenRes = await getBaiduToken()
    if (!tokenRes.access_token) {
      return { code: 500, error: '百度语音识别授权失败: ' + (tokenRes.error || '') }
    }
    const accessToken = tokenRes.access_token
    console.log(`[ASR] 获取token成功, ${Date.now() - startTime}ms`)

    // 2. 调用百度语音识别 API
    // 百度语音识别 API 文档：https://ai.baidu.com/ai-doc/SPEECH/Vk38lxily
    const asrUrl = `https://vop.baidu.com/server_api?dev_pid=1537&cuid=weapp_ai_life&token=${accessToken}`

    // 计算音频大小（字节）
    const audioBytes = Buffer.from(audioBase64, 'base64').length
    console.log(`[ASR] 音频大小: ${(audioBytes / 1024).toFixed(1)}KB, 格式: ${format}, 采样率: ${rate}`)

    const asrResult = await httpsRequest(asrUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        format: format,
        rate: rate,
        channel: 1,
        cuid: 'weapp_ai_life',
        token: accessToken,
        speech: audioBase64,  // base64 编码的音频数据
        len: audioBytes
      }),
      timeout: 15000
    })

    const asrData = JSON.parse(asrResult.body)
    console.log(`[ASR] 结果: ${JSON.stringify(asrData)}, ${Date.now() - startTime}ms`)

    if (asrData.err_no === 0 && asrData.result && asrData.result.length > 0) {
      const text = asrData.result[0]
      console.log(`[ASR] ✅ 识别成功: "${text}", ${Date.now() - startTime}ms`)
      return { code: 200, text: text }
    } else {
      let errorMsg = `语音识别失败 (err_no: ${asrData.err_no})`
      const errMap = {
        3300: '音频质量差，请重新录音',
        3301: '音频过长（超过60秒）',
        3302: '音频格式错误',
        3303: '服务端请求超时',
        3304: '音频长度过短',
        3305: '语音识别服务异常',
        3307: '语音识别服务内部错误',
        3308: '音频解码失败',
        3309: '音频采样率不匹配',
        3310: '音频数据为空',
        3311: '无声音或音量过低',
        3312: '语音识别结果为空',
        3313: '并发数超限'
      }
      if (errMap[asrData.err_no]) {
        errorMsg = errMap[asrData.err_no]
      }
      console.error(`[ASR] ❌ 失败:`, asrData)
      return { code: 500, error: errorMsg }
    }
  } catch (err) {
    console.error('[ASR] 💥 异常:', err.message)
    return { code: 500, error: '语音识别服务请求异常: ' + err.message }
  }
}

// ===== 🔑 获取百度 access_token =====
let cachedToken = null
let tokenExpireTime = 0

async function getBaiduToken() {
  // 使用缓存 token（有效期约30天）
  if (cachedToken && Date.now() < tokenExpireTime) {
    return { access_token: cachedToken }
  }

  const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${BAIDU_API_KEY}&client_secret=${BAIDU_SECRET_KEY}`

  const result = await httpsRequest(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    timeout: 5000
  })

  const data = JSON.parse(result.body)
  if (data.access_token) {
    cachedToken = data.access_token
    // 过期时间设为获取到的 expires_in 的 80%，留余量
    tokenExpireTime = Date.now() + (data.expires_in || 2592000) * 800
    console.log(`[ASR] token 已刷新, 有效期 ${data.expires_in || 2592000}s`)
  }
  return data
}

// ===== 🌐 HTTPS请求工具 =====
function httpsRequest(url, options) {
  return new Promise((resolve, reject) => {
    const https = require('https')
    const urlObj = new URL(url)
    const timeout = options.timeout || 10000

    const req = https.request({
      hostname: urlObj.hostname,
      port: urlObj.port || 443,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'POST',
      headers: options.headers || {},
      timeout: timeout
    }, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body: data }))
    })
    req.on('error', err => reject(err))
    req.on('timeout', () => {
      req.destroy()
      reject(new Error(`请求超时(${timeout}ms)`))
    })
    if (options.body) req.write(options.body)
    req.end()
  })
}
