Page({
  data: {
    medicalPitfalls: [
      { wrong: '自行使用强效激素药膏', harm: '长期使用导致皮肤萎缩、依赖', right: '在医生指导下分级使用外用药' },
      { wrong: '频繁更换治疗方案', harm: '每种治疗需至少8-12周评估效果', right: '遵医嘱坚持治疗，定期复诊评估' },
      { wrong: '滥用生物制剂', harm: '可能增加感染风险，需严格评估', right: '中重度患者经医生评估后使用' }
    ],
    dietPitfalls: [
      { wrong: '盲目忌口所有食物', harm: '可能导致营养不良，免疫力下降', right: '通过饮食日记找出个人触发食物' },
      { wrong: '相信"排毒"食疗', harm: '延误正规治疗时机', right: '均衡饮食为基础，配合科学治疗' },
      { wrong: '大量服用保健品', harm: '增加肝肾负担', right: '针对性补充维生素D、Omega-3等' }
    ],
    skinPitfalls: [
      { wrong: '热水烫洗止痒', harm: '破坏皮肤屏障，加重干燥脱屑', right: '温水(37-40°C)短时间沐浴' },
      { wrong: '用力搔抓皮损', harm: '导致同形反应，皮损扩散', right: '轻柔拍打或冷敷，剪短指甲' },
      { wrong: '过度使用保湿产品', harm: '堵塞毛孔，影响药物吸收', right: '温和保湿，先用药后保湿' }
    ],
    lifestylePitfalls: [
      { wrong: '长期熬夜', harm: '免疫力紊乱，加重病情', right: '保持规律作息，22:30前入睡' },
      { wrong: '缺乏运动', harm: '血液循环差，代谢缓慢', right: '每周3-5次，每次30分钟有氧运动' },
      { wrong: '吸烟酗酒', harm: '直接加重血管扩张和炎症', right: '戒烟限酒，改善微循环' }
    ],
    infoPitfalls: [
      { wrong: '轻信网络偏方', harm: '延误治疗，甚至造成肝肾损伤', right: '关注正规医院皮肤科医生建议' },
      { wrong: '隐瞒病史就医', harm: '影响医生判断和用药安全', right: '如实告知医生完整病史和用药史' },
      { wrong: '过度关注病情', harm: '焦虑情绪加重症状', right: '适度关注，保持积极心态' }
    ]
  },
  goBack() { wx.navigateBack() }
})