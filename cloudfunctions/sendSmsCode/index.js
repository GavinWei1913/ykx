// 云函数：发送短信验证码
// 开发阶段：验证码直接返回（控制台查看）
// 正式上线：接入腾讯云短信服务

const cloud = require('wx-server-sdk')
cloud.init({
  env: 'yxbshzs-d9g9t3hrwb73c98ba'
})

// 腾讯云短信 SDK（正式上线时解注释）
// const tencentcloud = require("tencentcloud-sdk-nodejs")
// const SmsClient = tencentcloud.sms.v20210111.Client

exports.main = async (event, context) => {
  const { phone } = event

  if (!/^1\d{10}$/.test(phone)) {
    return { code: 400, msg: '手机号格式不正确' }
  }

  // 生成6位验证码
  const code = String(Math.floor(100000 + Math.random() * 900000))

  // 开发模式：直接返回验证码
  console.log('【短信验证码】手机号:', phone, '验证码:', code)

  // ===== 正式上线时启用以下代码 =====
  // const client = new SmsClient({
  //   credential: {
  //     secretId: process.env.SECRET_ID,
  //     secretKey: process.env.SECRET_KEY,
  //   },
  //   region: "ap-guangzhou",
  // })
  // await client.SendSms({
  //   PhoneNumberSet: [`+86${phone}`],
  //   TemplateID: "你的短信模板ID",
  //   TemplateParamSet: [code, "5"],
  //   SmsSdkAppId: "你的SmsSdkAppId",
  //   SignName: "你的签名",
  // })

  // 存储验证码（带过期时间5分钟）
  const expireAt = Date.now() + 300000

  return {
    code: 200,
    msg: '验证码已发送',
    data: {
      // 开发模式返回验证码（正式上线时删除这行）
      devCode: code,
      expireAt
    }
  }
}
