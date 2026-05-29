// pages/feedback/feedback.js
const app = getApp();

// 管理员密码
const ADMIN_PWD = '123456';

Page({
  data: {
    activeTab: 'submit',
    // 表单
    typeList: ['🐛 BUG报告', '💡 功能建议', '🎨 界面优化', '📖 内容纠错', '其他'],
    typeIndex: 0,
    title: '',
    desc: '',
    images: [],
    contact: '',
    submitting: false,
    // 反馈列表
    feedbackList: [],
    // 管理员
    showAdmin: false,
    adminPwd: '',
    pwdError: false,
    adminActive: false,
    adminList: []
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  // ===== 返回上一页 =====
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail() {
        // 如果没有上一页，则跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        });
      }
    });
  },

  // ===== 数据加载 =====
  loadData() {
    const feedbackList = wx.getStorageSync('feedback_list') || [];
    // 预处理数据，避免WXML中写复杂表达式
    const processed = feedbackList.map(item => this._processItem(item));
    this.setData({
      feedbackList: processed
    });
  },

  // 预处理单条反馈数据（避免WXML中使用方法调用和嵌套三元）
  _processItem(item) {
    const itemCopy = { ...item };
    // 用户端状态文本
    if (itemCopy.status === 'pending') {
      itemCopy.statusText = '⏳ 待审核';
      itemCopy.statusClass = 'status-pending';
    } else if (itemCopy.status === 'adopted') {
      itemCopy.statusText = '🎉 已采纳';
      itemCopy.statusClass = 'status-adopted';
    } else {
      itemCopy.statusText = '❌ 已拒绝';
      itemCopy.statusClass = 'status-rejected';
    }
    // 管理员端状态文本
    if (itemCopy.status === 'pending') {
      itemCopy.adminStatusText = '待审核';
    } else if (itemCopy.status === 'adopted') {
      itemCopy.adminStatusText = '已采纳';
    } else {
      itemCopy.adminStatusText = '已拒绝';
    }
    // 截断描述
    const desc = itemCopy.desc || '';
    if (desc.length > 80) {
      itemCopy.descShort = desc.slice(0, 80) + '...';
    } else {
      itemCopy.descShort = desc;
    }
    if (desc.length > 60) {
      itemCopy.descShort60 = desc.slice(0, 60);
      itemCopy.descOver60 = '...';
    } else {
      itemCopy.descShort60 = desc;
      itemCopy.descOver60 = '';
    }
    // 是否有图片
    itemCopy.hasImages = itemCopy.images && itemCopy.images.length > 0;
    return itemCopy;
  },

  // ===== Tab 切换 =====
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  // ===== 表单输入 =====
  onTypeChange(e) {
    this.setData({ typeIndex: e.detail.value });
  },
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },
  onDescInput(e) {
    this.setData({ desc: e.detail.value });
  },
  onContactInput(e) {
    this.setData({ contact: e.detail.value });
  },

  // ===== 图片上传 =====
  chooseImage() {
    const remain = 3 - this.data.images.length;
    if (remain <= 0) return;
    wx.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImgs = this.data.images.concat(res.tempFilePaths);
        this.setData({ images: newImgs });
      }
    });
  },
  previewImage(e) {
    const idx = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.images[idx],
      urls: this.data.images
    });
  },
  delImage(e) {
    const idx = e.currentTarget.dataset.index;
    const arr = this.data.images.filter((_, i) => i !== idx);
    this.setData({ images: arr });
  },

  // ===== 提交反馈 =====
  submitFeedback() {
    const { title, desc, typeIndex, typeList, images, contact, submitting } = this.data;
    if (submitting) return;
    if (!title.trim()) {
      wx.showToast({ title: '请填写问题标题', icon: 'none' });
      return;
    }
    if (!desc.trim()) {
      wx.showToast({ title: '请填写问题描述', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });

    // 获取用户信息（注册信息）
    const userInfo = {
      nickname: wx.getStorageSync('userNickname') || '未设置昵称',
      phone: app.globalData.phoneNumber || wx.getStorageSync('userPhone') || '',
      registerTime: wx.getStorageSync('registerTime') || ''
    };

    // 构建反馈数据
    const feedback = {
      id: 'fb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type: typeList[typeIndex],
      typeIndex: typeIndex,
      title: title.trim(),
      desc: desc.trim(),
      images: images || [],
      contact: contact.trim(),
      status: 'pending',
      reply: '',
      user: userInfo,
      createTime: this._formatTime(new Date())
    };

    // 保存到本地
    const list = wx.getStorageSync('feedback_list') || [];
    list.unshift(feedback);
    wx.setStorageSync('feedback_list', list);

    // 重置表单
    this.setData({
      title: '',
      desc: '',
      images: [],
      contact: '',
      typeIndex: 0,
      submitting: false,
      activeTab: 'list'
    });

    // 刷新列表
    const processed = list.map(item => this._processItem(item));
    this.setData({ feedbackList: processed });

    // 提交成功后询问是否返回
    wx.showModal({
      title: '提交成功',
      content: '感谢您的反馈！是否返回首页？',
      confirmText: '返回首页',
      cancelText: '继续浏览',
      success(res) {
        if (res.confirm) {
          wx.switchTab({
            url: '/pages/index/index'
          });
        }
      }
    });
  },

  // ===== 查看反馈详情 =====
  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    const list = this.data.feedbackList;
    const item = list.find(f => f.id === id);
    if (!item) return;

    const modalContent = [
      '📋 ' + item.title,
      '',
      '类型：' + item.type,
      '状态：' + item.statusText,
      '',
      '描述：' + item.desc,
      '',
      '提交时间：' + item.createTime,
      '用户：' + (item.user ? (item.user.nickname || '未知') : '未知'),
      '联系方式：' + (item.contact || '未填写'),
      '手机号：' + (item.user && item.user.phone ? item.user.phone : '未填写')
    ].join('\n');

    if (item.reply) {
      wx.showModal({
        title: '反馈详情',
        content: modalContent + '\n\n💬 回复：' + item.reply,
        showCancel: false
      });
    } else {
      wx.showModal({
        title: '反馈详情',
        content: modalContent,
        showCancel: false
      });
    }
  },

  // ===== 长按打开管理员面板 =====
  onLongPress() {
    this.setData({
      showAdmin: true,
      adminPwd: '',
      pwdError: false,
      adminActive: false
    });
    this._loadAdminList();
  },
  hideAdminPanel() {
    this.setData({ showAdmin: false });
    this.loadData();
  },
  onPwdInput(e) {
    this.setData({ adminPwd: e.detail.value });
  },
  loginAdmin() {
    if (this.data.adminPwd === ADMIN_PWD) {
      this.setData({
        adminActive: true,
        pwdError: false
      });
      this._loadAdminList();
    } else {
      this.setData({ pwdError: true });
    }
  },

  _loadAdminList() {
    const list = wx.getStorageSync('feedback_list') || [];
    const processed = list.map(item => this._processItem(item));
    this.setData({ adminList: processed });
  },

  // ===== 管理员操作 =====
  adoptFeedback(e) {
    const id = e.currentTarget.dataset.id;
    const list = wx.getStorageSync('feedback_list') || [];
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return;

    const item = list[idx];
    if (item.status !== 'pending') {
      wx.showToast({ title: '该反馈已处理', icon: 'none' });
      return;
    }

    const that = this;
    wx.showModal({
      title: '采纳反馈',
      content: '确定采纳该反馈？可输入回复内容：',
      editable: true,
      placeholderText: '感谢您的建议，我们会认真考虑...',
      success(modalRes) {
        if (modalRes.confirm) {
          list[idx].status = 'adopted';
          list[idx].reply = modalRes.content || '感谢您的建议！已采纳 🎉';
          wx.setStorageSync('feedback_list', list);
          that._loadAdminList();
          that.loadData();
          wx.showToast({ title: '已采纳', icon: 'success' });
        }
      }
    });
  },

  rejectFeedback(e) {
    const id = e.currentTarget.dataset.id;
    const list = wx.getStorageSync('feedback_list') || [];
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return;
    if (list[idx].status !== 'pending') {
      wx.showToast({ title: '该反馈已处理', icon: 'none' });
      return;
    }

    const that = this;
    wx.showModal({
      title: '拒绝反馈',
      content: '确定拒绝该反馈？可输入拒绝原因（选填）：',
      editable: true,
      placeholderText: '输入拒绝原因...',
      success(res) {
        if (res.confirm) {
          list[idx].status = 'rejected';
          list[idx].reply = res.content || '感谢您的反馈，暂不考虑采纳';
          wx.setStorageSync('feedback_list', list);
          that._loadAdminList();
          that.loadData();
          wx.showToast({ title: '已拒绝', icon: 'none' });
        }
      }
    });
  },

  // ===== 工具 =====
  _formatTime(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + d + ' ' + h + ':' + min;
  }
});
