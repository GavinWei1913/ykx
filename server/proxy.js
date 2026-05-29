// 银屑病AI咨询 - 豆包(Doubao) API代理服务（零依赖，纯Node.js原生）
// ============================================================
// 🔧 配置区 - 请根据你的实际情况修改
// ============================================================
const ARK_API_KEY = 'ark-5d407f5a-d2c0-47df-989b-da7015819a4d-35155';
const ENDPOINT_ID = 'ep-20260522005150-cvmcf'; // ✅ 已配置
const PORT = 3001;

// ============================================================
// 以下代码无需修改
// ============================================================
const http = require('http');
const os = require('os');

// 火山引擎方舟 Ark API 地址
const ARK_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';

// 获取本机所有局域网 IP
function getLanIps() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const info of interfaces[name]) {
      if (info.family === 'IPv4' && !info.internal) {
        ips.push({ name, address: info.address });
      }
    }
  }
  return ips;
}

const server = http.createServer(async (req, res) => {
  // CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  // 健康检查
  if (req.method === 'GET' && req.url === '/api/health') {
    const lanIps = getLanIps();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ 
      status: 'ok', 
      model: 'Doubao-Seed-2.0-lite',
      endpoint: ENDPOINT_ID,
      port: PORT,
      lanIps: lanIps.map(i => i.address),
      time: new Date().toISOString()
    }));
  }

  // 获取本机局域网 IP 列表（供小程序服务器设置页使用）
  if (req.method === 'GET' && req.url === '/api/lan-ips') {
    const lanIps = getLanIps();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ 
      status: 'ok',
      port: PORT,
      ips: lanIps.map(i => ({ name: i.name, address: i.address + ':' + PORT })),
      hostname: os.hostname(),
      time: new Date().toISOString()
    }));
  }

  // 调试接口：发送测试消息
  if (req.method === 'GET' && req.url === '/api/test') {
    console.log('\n🔍 [调试] 收到测试请求');
    try {
      const testResp = await fetch(ARK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${ARK_API_KEY}`
        },
        body: JSON.stringify({
          model: ENDPOINT_ID,
          messages: [{ role: 'user', content: '你好，请回复"测试成功"四个字' }],
          temperature: 0.7,
          max_tokens: 50
        })
      });
      const testData = await testResp.json();
      if (testResp.ok) {
        const reply = testData.choices?.[0]?.message?.content || '';
        console.log(`✅ [调试] API测试成功: ${reply.substring(0, 50)}`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'ok', reply, time: new Date().toISOString() }));
      } else {
        console.error('❌ [调试] API测试失败:', JSON.stringify(testData));
        res.writeHead(500);
        return res.end(JSON.stringify({ status: 'fail', error: testData }));
      }
    } catch (err) {
      console.error('💥 [调试] API异常:', err.message);
      res.writeHead(500);
      return res.end(JSON.stringify({ status: 'fail', error: err.message }));
    }
  }

  // AI 聊天
  if (req.method === 'POST' && req.url === '/api/chat') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        // 解析请求
        const parsed = JSON.parse(body);
        const { messages } = parsed;
        
        console.log('\n📥 [请求] 收到前端消息');
        console.log('  来源IP:', req.socket.remoteAddress);
        
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
          console.error('❌ [请求] messages无效');
          res.writeHead(400);
          return res.end(JSON.stringify({ 
            error: '请提供 messages 数组',
            debug: { receivedBody: body.substring(0, 200) }
          }));
        }

        // 检查端点配置
        if (ENDPOINT_ID === 'ep-2025xxxxxxxxxxxxx') {
          res.writeHead(500);
          return res.end(JSON.stringify({ 
            error: '请先配置推理接入点ID！',
            hint: '在 proxy.js 顶部修改 ENDPOINT_ID 为你的接入点ID'
          }));
        }

        // 银屑病AI助手的系统提示词
        const systemPrompt = {
          role: 'system',
          content: `你是「银屑病AI助手」，一位兼具银屑病临床专业与临床营养学知识的专家。

【角色定位】
- 银屑病专业：熟悉银屑病的病因、分型（寻常型、脓疱型、红皮病型、关节病型）、病程特点、外用/口服/生物制剂治疗方案、皮肤护理要点。
- 营养学专业：精通抗炎饮食、食物不耐受、营养素补充（维生素D、Omega-3、锌、硒等）、忌口建议（辛辣、酒精、高糖等）、肠道健康与免疫调节。

【回答原则】
1. 专业准确：基于循证医学和临床营养学知识回答。
2. 温和共情：理解患者的焦虑和困扰，给予心理支持。
3. 个体化建议：根据患者描述的具体情况给出针对性建议。
4. 安全提醒：涉及药物、治疗方案时，提醒以医生意见为准。
5. 语言简洁：用通俗易懂的语言解释专业概念。

【回答格式】
- 使用清晰的标题分段
- 关键点用 **加粗** 标注
- 适当使用emoji增加亲和力
- 重要提醒放在最后用 ⚠️ 标注`
        };

        // 构建发送给豆包的消息
        const apiMessages = [systemPrompt, ...messages];
        
        console.log(`📤 [API] 发送 ${apiMessages.length} 条消息:`);
        apiMessages.forEach((m, i) => {
          const preview = (m.content || '').substring(0, 30).replace(/\n/g, ' ');
          console.log(`  [${i}] ${m.role}: ${preview}...`);
        });

        // 调用火山引擎方舟 Ark API（豆包模型）
        const requestBody = JSON.stringify({
          model: ENDPOINT_ID,
          messages: apiMessages,
          temperature: 0.7,
          max_tokens: 2048,
          stream: false
        });
        
        console.log('📦 [API] 请求包体大小:', requestBody.length, 'bytes');

        const resp = await fetch(ARK_API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ARK_API_KEY}`
          },
          body: requestBody
        });

        const data = await resp.json();

        if (!resp.ok) {
          console.error('❌ [API错误] 状态码:', resp.status);
          console.error('❌ [API错误] 返回:', JSON.stringify(data).substring(0, 500));
          
          let errorMsg = data.error?.message || 'API请求失败';
          const errorCode = data.error?.code || '';
          
          if (errorCode === 'InvalidEndpointOrModel.NotFound') {
            errorMsg = `推理接入点(${ENDPOINT_ID})不存在或无权访问。请确认：\n1. 已在火山引擎方舟控制台创建推理接入点\n2. 接入点ID填写正确\n3. 模型已开通`;
          } else if (errorCode.includes('Insufficient')) {
            errorMsg = '账户余额不足，请充值';
          } else if (errorCode === 'InvalidParameter' || errorCode === 'MissingParameter') {
            errorMsg = `消息格式错误: ${data.error?.message || ''}`;
          }
          
          res.writeHead(resp.status);
          return res.end(JSON.stringify({ 
            error: errorMsg,
            debug: {
              apiCode: errorCode,
              apiMessage: data.error?.message || '',
              requestMessageCount: apiMessages.length,
              requestRoles: apiMessages.map(m => m.role)
            }
          }));
        }

        const reply = data.choices?.[0]?.message?.content || '';
        console.log(`✅ [回复] ${reply.substring(0, 80)}...`);
        console.log(`✅ [回复] 完整长度: ${reply.length} 字符`);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ reply }));
        
      } catch (err) {
        console.error('💥 [服务错误]', err.message);
        console.error('💥 [服务错误] 堆栈:', err.stack);
        res.writeHead(500);
        res.end(JSON.stringify({ 
          error: '服务器内部错误: ' + err.message,
          debug: { stack: err.stack?.substring(0, 200) }
        }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not Found' }));
});

// 监听所有网络接口（0.0.0.0），让手机也能访问
server.listen(PORT, '0.0.0.0', () => {
  const lanIps = getLanIps();
  
  console.log(`\n╔════════════════════════════════════════════════╗`);
  console.log(`║  🅰️  AI 代理服务 · 豆包 Doubao               ║`);
  console.log(`╠════════════════════════════════════════════════╣`);
  console.log(`║  端口: ${PORT}                                  ║`);
  console.log(`║  模型: Doubao-Seed-2.0-lite                    ║`);
  console.log(`║  端点: ${ENDPOINT_ID}    ║`);
  console.log(`╠════════════════════════════════════════════════╣`);
  console.log(`║  本机访问:                                     ║`);
  console.log(`║    http://localhost:${PORT}/api/health           ║`);
  console.log(`║    http://localhost:${PORT}/api/lan-ips          ║`);
  console.log(`║    http://localhost:${PORT}/api/test             ║`);
  console.log(`║    http://localhost:${PORT}/api/chat             ║`);
  
  if (lanIps.length > 0) {
    console.log(`╠════════════════════════════════════════════════╣`);
    console.log(`║  📱 手机真机测试 · 必看！                      ║`);
    console.log(`║  ┌──────────────────────────────────────────┐ ║`);
    console.log(`║  │ 微信小程序真机不支持 localhost！！！     │ ║`);
    console.log(`║  │ 手机必须用下面的IP地址才能连接！！！    │ ║`);
    console.log(`║  └──────────────────────────────────────────┘ ║`);
    console.log(`║                                              ║`);
    console.log(`║  你的电脑局域网 IP（手机扫码前请先设置）：    ║`);
    lanIps.forEach(({ name, address }) => {
      const line = `║    📌 ${address}:${PORT}  (${name})`;
      console.log(line + ' '.repeat(40 - line.length) + '║');
    });
    console.log(`║                                              ║`);
    console.log(`║  💡 设置步骤：                                ║`);
    console.log(`║  1. 手机连接电脑同一 WiFi                     ║`);
    console.log(`║  2. 打开小程序「我的 → 服务器设置」            ║`);
    console.log(`║  3. 填入上面的 IP 地址（例如 192.168.x.x:3001）║`);
    console.log(`║  4. 点击「保存」→「测试连接」看是否成功        ║`);
  } else {
    console.log(`╠════════════════════════════════════════════════╣`);
    console.log(`║  ⚠️  未检测到局域网IP，请检查网络连接          ║`);
    console.log(`║  手机真机测试需要电脑连接 WiFi 或有线网络      ║`);
  }
  
  console.log(`╚════════════════════════════════════════════════╝\n`);
  
  if (ENDPOINT_ID === 'ep-2025xxxxxxxxxxxxx') {
    console.log('⚠️  请先配置推理接入点ID！');
    console.log('   在 proxy.js 顶部修改 ENDPOINT_ID 为你的接入点ID\n');
  }
});
