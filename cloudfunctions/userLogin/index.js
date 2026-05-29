// 云函数：用户登录/注册
const cloud = require('wx-server-sdk')
cloud.init({
  env: 'yxbshzs-d9g9t3hrwb73c98ba'
})
const db = cloud.database()
const users = db.collection('users')

exports.main = async (event, context) => {
  const { phone, code, password, type } = event

  // type: 'register' | 'login' | 'codeLogin'

  if (!/^1\d{10}$/.test(phone)) {
    return { code: 400, msg: '手机号格式不正确' }
  }

  const { data: userList } = await users.where({ phone }).get()
  const user = userList.length > 0 ? userList[0] : null

  // 验证码登录/注册
  if (type === 'codeLogin' || type === 'register') {
    if (!code || code.length !== 6) {
      return { code: 400, msg: '验证码错误' }
    }

    if (!user) {
      // 新用户注册
      const result = await users.add({
        data: {
          phone,
          nickname: '用户' + phone.slice(-4),
          avatar: '',
          points: 0,
          createdAt: db.serverDate(),
          lastLogin: db.serverDate()
        }
      })
      return {
        code: 200,
        msg: '注册成功',
        data: {
          phone,
          isNewUser: true,
          id: result._id
        }
      }
    } else {
      // 老用户登录
      await users.doc(user._id).update({
        data: { lastLogin: db.serverDate() }
      })
      return {
        code: 200,
        msg: '登录成功',
        data: {
          phone,
          isNewUser: false,
          nickname: user.nickname,
          points: user.points,
          id: user._id
        }
      }
    }
  }

  // 密码登录
  if (type === 'login' && password) {
    if (!user) {
      return { code: 400, msg: '该手机号未注册' }
    }
    if (user.password !== password) {
      return { code: 400, msg: '密码错误' }
    }

    await users.doc(user._id).update({
      data: { lastLogin: db.serverDate() }
    })

    return {
      code: 200,
      msg: '登录成功',
      data: {
        phone,
        isNewUser: false,
        nickname: user.nickname,
        points: user.points,
        id: user._id
      }
    }
  }

  return { code: 400, msg: '参数错误' }
}
