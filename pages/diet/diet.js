// pages/diet/diet.js — v6.1 全面重构 + 修复搭配&时间错位
const FOODS_DATA = [
  { id: 'v1', cat: 'vegetable', name: '菠菜', nutrition: '维生素A、C、K，铁、钙、叶酸、膳食纤维', effect: '抗炎、促进皮肤修复、增强免疫力', tips: '焯水去除草酸后再烹饪' },
  { id: 'v2', cat: 'vegetable', name: '羽衣甘蓝', nutrition: '维生素A、C、K极高，钙、镁、叶黄素、槲皮素', effect: '强效抗炎、抗氧化，保护皮肤细胞', tips: '可凉拌、烤脆片或打蔬果汁' },
  { id: 'v3', cat: 'vegetable', name: '小白菜', nutrition: '维生素C、钙、钾、膳食纤维、叶酸', effect: '抗炎、补充钙质，低热量易消化', tips: '急火快炒保留营养' },
  { id: 'v4', cat: 'vegetable', name: '油菜', nutrition: '维生素A、C、K，钙、铁、叶酸、胡萝卜素', effect: '促进皮肤细胞再生，增强免疫力', tips: '适合清炒或蒜蓉' },
  { id: 'v5', cat: 'vegetable', name: '苋菜', nutrition: '钙含量极高，维生素A、C、铁、镁、膳食纤维', effect: '补血、抗炎、促进皮肤健康', tips: '根茎部营养丰富，建议保留' },
  { id: 'v6', cat: 'vegetable', name: '空心菜', nutrition: '维生素A、C，钙、铁、膳食纤维、叶绿素', effect: '清热排毒、抗炎、促进代谢', tips: '大火快炒保持脆嫩' },
  { id: 'v7', cat: 'vegetable', name: '茼蒿', nutrition: '维生素A、C、K，叶酸、钙、钾、膳食纤维', effect: '安神助眠、抗炎、促进消化', tips: '特殊香气，适合清炒或煮汤' },
  { id: 'v8', cat: 'vegetable', name: '芝麻菜', nutrition: '维生素A、C、K，钙、铁、叶酸、硫代葡萄糖苷', effect: '强效抗炎、抗氧化、促进排毒', tips: '生吃营养最佳，可作沙拉' },
  { id: 'v9', cat: 'vegetable', name: '瑞士甜菜', nutrition: '维生素A、C、K，镁、钾、铁、甜菜碱', effect: '抗炎、抗氧化、支持肝脏排毒', tips: '茎叶皆可食用，清炒或蒸煮' },
  { id: 'v10', cat: 'vegetable', name: '荠菜', nutrition: '维生素C、钙含量极高，维生素A、K，铁、叶酸', effect: '清热利湿、抗炎、增强免疫力', tips: '春季时令野菜，焯水后食用' },
  { id: 'v11', cat: 'vegetable', name: '西兰花', nutrition: '维生素C、K、A，硫代葡萄糖苷、槲皮素、萝卜硫素、膳食纤维', effect: '强效抗炎、抗氧化、促进肝脏解毒', tips: '蒸或快炒保留营养' },
  { id: 'v12', cat: 'vegetable', name: '菜花', nutrition: '维生素C、K、B6，叶酸、硫代葡萄糖苷、膳食纤维', effect: '抗炎、抗氧化、增强免疫', tips: '掰小朵烹饪更均匀' },
  { id: 'v13', cat: 'vegetable', name: '卷心菜', nutrition: '维生素C、K、U，谷氨酰胺、膳食纤维、硫化物', effect: '修复胃肠黏膜、抗炎、促进溃疡愈合', tips: '切细丝生吃或轻炒' },
  { id: 'v14', cat: 'vegetable', name: '紫甘蓝', nutrition: '花青素、维生素C、K，硫代葡萄糖苷、膳食纤维', effect: '强效抗氧化、抗炎、保护心血管', tips: '生吃凉拌保留花青素' },
  { id: 'v15', cat: 'vegetable', name: '抱子甘蓝', nutrition: '维生素C、K、A，叶酸、锰、硫代葡萄糖苷、膳食纤维', effect: '强效抗炎、抗氧化、促进排毒', tips: '对半切开烤制或清炒' },
  { id: 'v16', cat: 'vegetable', name: '芥蓝', nutrition: '维生素A、C、K，钙、铁、硫代葡萄糖苷、叶酸', effect: '抗炎、促进骨健康、增强免疫', tips: '焯水后蒜蓉清炒' },
  { id: 'v17', cat: 'vegetable', name: '胡萝卜', nutrition: 'β-胡萝卜素（维生素A前体）极高，维生素K、钾、膳食纤维', effect: '促进皮肤细胞分化修复、抗炎', tips: '加油脂烹饪提升吸收率' },
  { id: 'v18', cat: 'vegetable', name: '白萝卜', nutrition: '维生素C、B族、钾、膳食纤维、芥子油苷', effect: '助消化、抗炎、促进排毒', tips: '生吃或炖汤皆可' },
  { id: 'v19', cat: 'vegetable', name: '冬瓜', nutrition: '维生素C、B族、钾、钙、膳食纤维，热量极低', effect: '清热利水、抗炎、消肿', tips: '带皮煮汤效果更佳' },
  { id: 'v20', cat: 'vegetable', name: '丝瓜', nutrition: '维生素C、B族、钾、镁、皂苷、黏蛋白', effect: '清热凉血、抗炎、保护皮肤', tips: '清炒或做汤' },
  { id: 'v21', cat: 'vegetable', name: '南瓜', nutrition: '维生素A（β-胡萝卜素）、C、E，钾、膳食纤维、锌', effect: '抗炎、增强免疫、促进皮肤修复', tips: '蒸煮或熬粥' },
  { id: 'v22', cat: 'vegetable', name: '黄瓜', nutrition: '维生素C、K、钾、硅酸、膳食纤维、水分丰富', effect: '补水、抗炎、促进排毒', tips: '带皮食用营养更佳' },
  { id: 'v23', cat: 'vegetable', name: '西葫芦', nutrition: '维生素A、C、B6，钾、锰、膳食纤维', effect: '抗炎、易消化、低热量', tips: '嫩瓜带皮烹饪' },
  { id: 'v24', cat: 'vegetable', name: '苦瓜', nutrition: '维生素C极高，维生素A、叶酸、钾、苦瓜皂苷', effect: '清热降火、抗炎、调节免疫', tips: '焯水或盐腌减轻苦味' },
  { id: 'v25', cat: 'vegetable', name: '佛手瓜', nutrition: '维生素C、B族，钾、锌、膳食纤维', effect: '抗炎、利水、促进代谢', tips: '清炒或炖汤' },
  { id: 'v27', cat: 'vegetable', name: '洋葱', nutrition: '槲皮素、硫化物、维生素C、B6、叶酸、钾、膳食纤维', effect: '强效抗炎、抗氧化、调节免疫', tips: '生吃抗炎效果最佳' },
  { id: 'v28', cat: 'vegetable', name: '大蒜', nutrition: '大蒜素、硒、维生素C、B6、锰、硫化物', effect: '强效抗菌抗炎、增强免疫', tips: '切片后静置10分钟再加热' },
  { id: 'v29', cat: 'vegetable', name: '芦笋', nutrition: '叶酸极高，维生素A、C、K，硒、谷胱甘肽、膳食纤维', effect: '强效抗氧化、抗炎、促进肝脏排毒', tips: '焯水后凉拌或清炒' },
  { id: 'v30', cat: 'vegetable', name: '芹菜', nutrition: '维生素K、C、A，钾、叶酸、芹菜素、膳食纤维', effect: '抗炎、降血压、利尿排毒', tips: '茎叶均可食用' },
  { id: 'v31', cat: 'vegetable', name: '莴笋', nutrition: '维生素A、C、K，钾、叶酸、膳食纤维、莴苣素', effect: '清热安神、抗炎、促进睡眠', tips: '凉拌脆嫩爽口' },
  { id: 'v32', cat: 'vegetable', name: '莲藕', nutrition: '维生素C、B6，钾、膳食纤维、鞣酸、黏液蛋白', effect: '清热凉血、抗炎、促进伤口愈合', tips: '生吃清热，熟吃健脾' },
  { id: 'v33', cat: 'vegetable', name: '山药', nutrition: '维生素B6、C，钾、黏液蛋白、薯蓣皂苷、膳食纤维', effect: '健脾养胃、调节免疫、抗炎', tips: '蒸煮或炖汤保留黏液蛋白' },
  { id: 'v34', cat: 'vegetable', name: '秋葵', nutrition: '维生素C、K、A，叶酸、钙、镁、黏多糖、膳食纤维', effect: '保护胃肠黏膜、抗炎、调节血糖', tips: '焯水后切段食用' },
  { id: 'v35', cat: 'vegetable', name: '豌豆', nutrition: '维生素A、C、K、B族，叶酸、铁、膳食纤维、植物蛋白', effect: '抗炎、增强免疫、提供植物蛋白', tips: '鲜豌豆清甜适合配菜' },
  { id: 'v36', cat: 'vegetable', name: '四季豆', nutrition: '维生素A、C、K，叶酸、铁、镁、膳食纤维、植物蛋白', effect: '抗炎、补充膳食纤维', tips: '必须彻底煮熟' },
  { id: 'v37', cat: 'vegetable', name: '豆角', nutrition: '维生素A、C、B族，叶酸、钾、镁、膳食纤维', effect: '抗炎、促进消化', tips: '炖煮时间长更安全' },
  { id: 'v38', cat: 'vegetable', name: '荷兰豆', nutrition: '维生素A、C、K，叶酸、铁、膳食纤维、植物蛋白', effect: '抗炎、低热量高营养', tips: '急火快炒保持脆嫩' },
  { id: 'v39', cat: 'vegetable', name: '香菇', nutrition: '维生素D前体（麦角甾醇）、B族、硒、香菇多糖、膳食纤维', effect: '增强免疫力、抗炎、抗氧化', tips: '日晒后维生素D含量增加' },
  { id: 'v40', cat: 'vegetable', name: '木耳', nutrition: '铁含量极高，维生素B2、膳食纤维、木耳多糖、胶质', effect: '补血排毒、抗炎、清除肠道废物', tips: '泡发时间不宜过长' },
  { id: 'v41', cat: 'vegetable', name: '银耳', nutrition: '银耳多糖、膳食纤维、维生素D、钙、硒', effect: '增强免疫、补水润肤、抗炎', tips: '炖煮至胶质充分释放' },
  { id: 'v42', cat: 'vegetable', name: '金针菇', nutrition: '维生素B族、D前体，钾、锌、金针菇多糖、膳食纤维', effect: '增强免疫、抗炎、促进肠道健康', tips: '煮汤或凉拌' },
  { id: 'v43', cat: 'vegetable', name: '平菇', nutrition: '维生素B族、C，钾、硒、平菇多糖、膳食纤维', effect: '抗炎、增强免疫、降血脂', tips: '清炒或煮汤' },
  { id: 'v44', cat: 'vegetable', name: '口蘑', nutrition: '维生素D前体、B族，硒含量极高、钾、膳食纤维', effect: '增强免疫、抗氧化、调节肠道', tips: '切片清炒' },
  { id: 'v45', cat: 'vegetable', name: '杏鲍菇', nutrition: '维生素B族、D前体，钾、镁、杏鲍菇多糖、膳食纤维', effect: '增强免疫、抗炎、调节肠道菌群', tips: '切厚片煎烤口感似肉' },
  { id: 'v46', cat: 'vegetable', name: '猴头菇', nutrition: '猴头菇多糖、维生素B族、D，硒、锌、膳食纤维', effect: '修复胃肠黏膜、增强免疫、抗炎', tips: '炖汤或煮粥效果佳' },
  { id: 'v47', cat: 'vegetable', name: '海带', nutrition: '碘含量极高，维生素K、B族，钙、镁、褐藻胶、膳食纤维', effect: '调节甲状腺功能、抗炎、排毒', tips: '泡发后煮汤或凉拌' },
  { id: 'v48', cat: 'vegetable', name: '紫菜', nutrition: '维生素A、B12、C，碘、钙、铁、镁、紫菜多糖', effect: '抗炎、增强免疫、补充矿物质', tips: '做汤或烤制后食用' },
  { id: 'v49', cat: 'vegetable', name: '裙带菜', nutrition: '维生素A、C、K，碘、钙、镁、褐藻胶、膳食纤维', effect: '抗炎、排毒、促进肠道健康', tips: '泡发后凉拌或做汤' },
  { id: 'f1', cat: 'fruit', name: '蓝莓', nutrition: '花青素极高，维生素C、K，锰、膳食纤维', effect: '强效抗氧化、抗炎、保护皮肤', tips: '每天一小把即可' },
  { id: 'f2', cat: 'fruit', name: '草莓', nutrition: '维生素C极高，叶酸、锰、鞣花酸、花青素', effect: '强效抗氧化、抗炎、增强免疫', tips: '选当季新鲜果' },
  { id: 'f3', cat: 'fruit', name: '树莓', nutrition: '鞣花酸、花青素、维生素C、K，锰、膳食纤维', effect: '强效抗氧化、抗炎、抑制炎症因子', tips: '可冷冻保存营养' },
  { id: 'f4', cat: 'fruit', name: '黑莓', nutrition: '花青素、鞣花酸、维生素C、K，锰、膳食纤维', effect: '强效抗氧化、抗炎', tips: '搭配酸奶食用' },
  { id: 'f5', cat: 'fruit', name: '蔓越莓', nutrition: '原花青素、维生素C、E，锰、膳食纤维、槲皮素', effect: '抗炎、抗氧化、保护泌尿道', tips: '无糖干果或原汁' },
  { id: 'f6', cat: 'fruit', name: '桑葚', nutrition: '花青素、白藜芦醇、维生素C、铁、钙、膳食纤维', effect: '强效抗氧化、补血、抗炎', tips: '鲜食或泡水饮用' },
  { id: 'f7', cat: 'fruit', name: '苹果', nutrition: '果胶、槲皮素、维生素C、膳食纤维、多酚类', effect: '抗炎、调节肠道菌群、促进排毒', tips: '带皮吃营养更佳' },
  { id: 'f8', cat: 'fruit', name: '梨', nutrition: '维生素C、K，铜、膳食纤维、山梨糖醇', effect: '清热润肺、抗炎、促进肠道蠕动', tips: '蒸煮后润燥效果更佳' },
  { id: 'f9', cat: 'fruit', name: '橙子', nutrition: '维生素C极高，叶酸、钾、橙皮苷、类黄酮', effect: '强效抗炎、抗氧化、增强免疫', tips: '两餐之间食用' },
  { id: 'f10', cat: 'fruit', name: '西柚', nutrition: '维生素C、A，呋喃香豆素、柚皮苷、番茄红素', effect: '强效抗炎、抗氧化', tips: '注意与部分药物相互作用' },
  { id: 'f11', cat: 'fruit', name: '柠檬', nutrition: '维生素C极高，柠檬酸、类黄酮、钾', effect: '抗炎、抗氧化、促进排毒', tips: '温水冲泡，勿空腹饮用' },
  { id: 'f12', cat: 'fruit', name: '猕猴桃', nutrition: '维生素C极高，维生素E、K，叶酸、钾、膳食纤维', effect: '强效抗氧化、抗炎、促进消化', tips: '两餐之间食用' },
  { id: 'f13', cat: 'fruit', name: '红心番石榴', nutrition: '维生素C极高，番茄红素、钾、膳食纤维', effect: '强效抗氧化、抗炎、增强免疫', tips: '连皮带籽食用' },
  { id: 'f14', cat: 'fruit', name: '樱桃', nutrition: '花青素、槲皮素、褪黑素、维生素C、钾、膳食纤维', effect: '强效抗炎、降尿酸、改善睡眠', tips: '选深色樱桃' },
  { id: 'f15', cat: 'fruit', name: '牛油果', nutrition: '单不饱和脂肪酸、维生素E、K、B6，叶酸、钾', effect: '抗炎、保护心血管、促进脂溶性维生素吸收', tips: '每日¼-½个' },
  { id: 'f16', cat: 'fruit', name: '木瓜', nutrition: '木瓜蛋白酶、维生素A、C，叶酸、钾', effect: '助消化、抗炎、促进皮肤修复', tips: '少量食用，选熟透木瓜' },
  { id: 'f17', cat: 'fruit', name: '枇杷', nutrition: '维生素A、C，钾、膳食纤维、苦杏仁苷', effect: '润肺止咳、抗炎', tips: '选当季鲜果适量食用' },
  { id: 'f18', cat: 'fruit', name: '杨梅', nutrition: '花青素、维生素C、E，钾、膳食纤维、有机酸', effect: '抗氧化、抗炎、促进消化', tips: '盐水浸泡后食用' },
  { id: 'f19', cat: 'fruit', name: '山楂', nutrition: '维生素C极高，黄酮类、有机酸、果胶、膳食纤维', effect: '促进消化、降血脂、抗炎', tips: '煮水或泡茶' },
  { id: 'f20', cat: 'fruit', name: '无花果', nutrition: '膳食纤维极高，钾、钙、镁、维生素B6、无花果蛋白酶', effect: '促进肠道健康、抗炎、缓解便秘', tips: '鲜食或干果适量' },
  { id: 'p1', cat: 'protein', name: '三文鱼', nutrition: 'Omega-3(EPA+DHA)极高，维生素D、B12、硒、优质蛋白', effect: '强效抗炎、调节免疫、促进皮肤修复', tips: '每周2-3次，每次100-150g' },
  { id: 'p2', cat: 'protein', name: '鲭鱼', nutrition: 'Omega-3极高，维生素D、B12、硒、优质蛋白', effect: '强效抗炎、补充维生素D', tips: '鲜食或罐头均可' },
  { id: 'p3', cat: 'protein', name: '沙丁鱼', nutrition: 'Omega-3丰富，维生素D、B12、钙(带骨)、硒', effect: '抗炎、补钙、增强免疫', tips: '带骨食用补钙更佳' },
  { id: 'p4', cat: 'protein', name: '鳕鱼', nutrition: '优质蛋白、硒、维生素B12、磷，低脂肪', effect: '低致敏蛋白来源、抗炎', tips: '清蒸保留营养' },
  { id: 'p5', cat: 'protein', name: '金枪鱼', nutrition: 'Omega-3、优质蛋白、维生素D、B12、硒', effect: '抗炎、补充优质蛋白', tips: '选水浸罐头，每周不超过2次' },
  { id: 'p6', cat: 'protein', name: '鲈鱼', nutrition: '优质蛋白、维生素A、B族，硒、钙、镁', effect: '补中益气、抗炎、促进伤口愈合', tips: '清蒸或炖汤' },
  { id: 'p7', cat: 'protein', name: '鲫鱼', nutrition: '优质蛋白、维生素A、B族，钙、磷、铁', effect: '健脾利湿、抗炎、促进皮肤修复', tips: '炖汤营养更易吸收' },
  { id: 'p8', cat: 'protein', name: '草鱼', nutrition: '优质蛋白、维生素A、B族，硒、钙、不饱和脂肪酸', effect: '抗炎、补充优质蛋白', tips: '适合清蒸或炖煮' },
  { id: 'p9', cat: 'protein', name: '带鱼', nutrition: '优质蛋白、维生素A、D、B族，硒、镁', effect: '抗炎、增强免疫', tips: '煎炖皆可' },
  { id: 'p10', cat: 'protein', name: '鸡胸肉(去皮)', nutrition: '优质低脂蛋白、维生素B6、B3，硒、磷', effect: '皮肤修复原料、低致敏性', tips: '水煮或蒸制' },
  { id: 'p11', cat: 'protein', name: '鸭肉(去皮)', nutrition: '优质蛋白、维生素B族、铁、硒、不饱和脂肪酸', effect: '滋阴降火、抗炎', tips: '去皮去脂后炖煮' },
  { id: 'p12', cat: 'protein', name: '鹅肉(去皮)', nutrition: '优质蛋白、维生素A、B族，铁、锌、硒', effect: '补气、抗炎', tips: '去皮后清炖' },
  { id: 'p13', cat: 'protein', name: '鸽子肉', nutrition: '优质蛋白、维生素A、B族，铁、锌、钙', effect: '补气血、促进伤口愈合', tips: '炖汤食用' },
  { id: 'p14', cat: 'protein', name: '猪里脊肉', nutrition: '优质蛋白、维生素B1、B6，铁、锌、硒', effect: '补充血红素铁、修复组织', tips: '每周不超过2次' },
  { id: 'p15', cat: 'protein', name: '瘦牛肉', nutrition: '优质蛋白、铁、锌、维生素B12、B6', effect: '补血、增强免疫、修复组织', tips: '每周不超过2次' },
  { id: 'p16', cat: 'protein', name: '瘦羊肉', nutrition: '优质蛋白、铁、锌、维生素B族、硒', effect: '补气养血、增强免疫', tips: '⚠️ 部分可能加重，观察反应' },
  { id: 'p17', cat: 'protein', name: '北豆腐', nutrition: '植物优质蛋白、钙、铁、镁、大豆异黄酮、卵磷脂', effect: '抗炎、补充植物蛋白和钙', tips: '选非转基因大豆制品' },
  { id: 'p18', cat: 'protein', name: '南豆腐', nutrition: '植物蛋白、钙、镁、大豆异黄酮，质地嫩滑', effect: '抗炎、易消化', tips: '适合做汤或凉拌' },
  { id: 'p19', cat: 'protein', name: '豆浆', nutrition: '植物蛋白、大豆异黄酮、卵磷脂、维生素E', effect: '抗炎、调节免疫', tips: '自制无糖豆浆最佳' },
  { id: 'p20', cat: 'protein', name: '纳豆', nutrition: '纳豆激酶、维生素K2极高，植物蛋白、益生菌', effect: '强效抗炎、溶血栓、调节肠道菌群', tips: '每日50g搭配早餐' },
  { id: 'p21', cat: 'protein', name: '天贝', nutrition: '植物蛋白、维生素B12(发酵)、益生菌、大豆异黄酮', effect: '抗炎、调节肠道、补充B12', tips: '煎烤或切块煮汤' },
  { id: 'p22', cat: 'protein', name: '鸡蛋', nutrition: '优质全蛋白、维生素A、D、B12、B2，硒、卵磷脂', effect: '皮肤修复原料、增强免疫', tips: '每日1-2个' },
  { id: 'p23', cat: 'protein', name: '牛奶', nutrition: '优质蛋白、钙、维生素D(强化)、B2、B12', effect: '补钙、增强免疫', tips: '部分乳糖不耐受可选无乳糖' },
  { id: 'p24', cat: 'protein', name: '无糖酸奶', nutrition: '优质蛋白、钙、益生菌(乳酸菌)、B2、B12', effect: '调节肠道菌群、抗炎', tips: '选无添加糖纯酸奶' },
  { id: 'n1', cat: 'nut', name: '亚麻籽', nutrition: 'Omega-3(ALA)极高，木脂素、膳食纤维、B1', effect: '强效抗炎、抗氧化、调节免疫', tips: '研磨后食用，每日1-2勺' },
  { id: 'n2', cat: 'nut', name: '奇亚籽', nutrition: 'Omega-3(ALA)、膳食纤维极高，钙、镁、优质蛋白', effect: '强效抗炎、促进肠道健康', tips: '泡发后食用，每日1-2勺' },
  { id: 'n3', cat: 'nut', name: '南瓜籽', nutrition: '锌含量极高，镁、铁、维生素E、色氨酸', effect: '增强免疫、抗炎、促进睡眠', tips: '每日一小把(约15g)' },
  { id: 'n4', cat: 'nut', name: '葵花籽', nutrition: '维生素E极高，硒、镁、B1、B6、植物甾醇', effect: '强效抗氧化、抗炎、保护皮肤', tips: '原味生食，每日一小把' },
  { id: 'n5', cat: 'nut', name: '芝麻', nutrition: '钙含量极高，维生素E、B1，铁、锌、芝麻素', effect: '补钙强骨、抗炎、抗氧化', tips: '研磨成酱吸收更佳' },
  { id: 'n6', cat: 'nut', name: '核桃', nutrition: 'Omega-3(ALA)、维生素E、B6，铜、褪黑素、多酚', effect: '强效抗炎、改善睡眠、保护大脑', tips: '每日2-3个' },
  { id: 'n7', cat: 'nut', name: '杏仁', nutrition: '维生素E极高，镁、钙、膳食纤维、优质蛋白', effect: '强效抗氧化、抗炎、保护皮肤', tips: '每日一小把(约10颗)' },
  { id: 'n8', cat: 'nut', name: '巴西坚果', nutrition: '硒含量极高(1-2颗满足日需)，维生素E、镁', effect: '强效抗氧化、抗炎、调节免疫', tips: '每日1-2颗，勿过量' },
  { id: 'n9', cat: 'nut', name: '松子', nutrition: '维生素E、K，镁、锌、Omega-3(ALA)', effect: '抗炎、保护心血管', tips: '适量食用，每日一小把' },
  { id: 'n10', cat: 'nut', name: '榛子', nutrition: '维生素E极高，B族、镁、钙、铁、膳食纤维', effect: '强效抗氧化、抗炎', tips: '生食或烤制' },
  { id: 's1', cat: 'staple', name: '糙米', nutrition: '维生素B族、E，镁、磷、硒、GABA、膳食纤维', effect: '抗炎、稳定血糖、促进肠道健康', tips: '提前浸泡2小时再煮' },
  { id: 's2', cat: 'staple', name: '小米', nutrition: '维生素B1、B6，铁、镁、锌、色氨酸、膳食纤维', effect: '养胃安神、抗炎、促进睡眠', tips: '煮粥食用养胃' },
  { id: 's3', cat: 'staple', name: '藜麦', nutrition: '完全植物蛋白(9种必需氨基酸)、B族、E，铁、镁、锌', effect: '抗炎、补充优质植物蛋白、低升糖', tips: '煮熟后当主食或沙拉' },
  { id: 's4', cat: 'staple', name: '燕麦', nutrition: 'β-葡聚糖、B族、E，铁、镁、锌、膳食纤维', effect: '调节免疫、降胆固醇、稳血糖', tips: '选钢切燕麦或传统燕麦片' },
  { id: 's5', cat: 'staple', name: '荞麦', nutrition: '芦丁(维生素P)高，B族、镁、锌、膳食纤维', effect: '抗炎、保护血管、调节血糖', tips: '荞麦面或荞麦饭' },
  { id: 's6', cat: 'staple', name: '薏米', nutrition: '维生素B族、E，硒、锌、薏苡仁酯、膳食纤维', effect: '清热利湿、抗炎、增强免疫', tips: '提前浸泡煮粥' },
  { id: 's7', cat: 'staple', name: '玉米', nutrition: '维生素B族、C、E，镁、叶黄素、玉米黄质、膳食纤维', effect: '抗炎、抗氧化', tips: '选非转基因本地玉米' },
  { id: 's8', cat: 'staple', name: '黑米', nutrition: '花青素高，B族、E，铁、锌、硒、膳食纤维', effect: '强效抗氧化、抗炎、补血', tips: '提前浸泡混白米煮' },
  { id: 's9', cat: 'staple', name: '紫米', nutrition: '花青素、B族、E，铁、钙、锌、膳食纤维', effect: '强效抗氧化、抗炎', tips: '泡发后煮粥' },
  { id: 's10', cat: 'staple', name: '土豆', nutrition: '维生素C极高(主食中罕见)、B6、钾、膳食纤维', effect: '抗炎、补充维C', tips: '蒸或煮，避免油炸' },
  { id: 's11', cat: 'staple', name: '红薯', nutrition: 'β-胡萝卜素极高，维生素C、B6，钾、膳食纤维', effect: '强效抗氧化、抗炎、促进肠道健康', tips: '连皮蒸烤更佳' },
  { id: 's12', cat: 'staple', name: '紫薯', nutrition: '花青素、β-胡萝卜素、维生素C、E，硒', effect: '强效抗氧化、抗炎', tips: '蒸煮食用' },
  { id: 's13', cat: 'staple', name: '芋头', nutrition: '维生素C、B6，钾、镁、黏液蛋白、膳食纤维', effect: '增强免疫、抗炎', tips: '蒸煮后食用' },
  { id: 's14', cat: 'staple', name: '橄榄油', nutrition: '单不饱和脂肪酸(油酸)、橄榄多酚、维生素E、K', effect: '强效抗炎、抗氧化、保护心血管', tips: '特级初榨适合凉拌' },
  { id: 's15', cat: 'staple', name: '山茶油', nutrition: '单不饱和脂肪酸(油酸高)、维生素E、茶多酚', effect: '抗炎、抗氧化、耐高温', tips: '适合日常炒菜' },
  { id: 's16', cat: 'staple', name: '牛油果油', nutrition: '单不饱和脂肪酸、维生素E、叶黄素', effect: '抗炎、抗氧化、耐高温', tips: '适合煎烤和凉拌' },
  { id: 's17', cat: 'staple', name: '亚麻籽油(凉拌)', nutrition: 'Omega-3(ALA)含量极高', effect: '强效抗炎', tips: '不可高温加热，仅凉拌' },
  { id: 't1', cat: 'seasoning', name: '生姜', nutrition: '姜辣素(姜酚)、姜烯、维生素B6、钾', effect: '强效抗炎、抗氧化、促进循环', tips: '鲜姜切片泡水或入菜' },
  { id: 't2', cat: 'seasoning', name: '姜黄', nutrition: '姜黄素(强效抗炎)、锰、铁', effect: '强效抗炎、抗氧化、调节免疫', tips: '与黑胡椒同食吸收率提高20倍' },
  { id: 't3', cat: 'seasoning', name: '肉桂', nutrition: '肉桂醛、原花青素、钙、锰', effect: '抗炎、稳定血糖、抗氧化', tips: '撒在燕麦或温水中' },
  { id: 't4', cat: 'seasoning', name: '小茴香', nutrition: '茴香脑、维生素C、叶酸、钾', effect: '抗炎、助消化', tips: '入菜或泡茶' },
  { id: 't5', cat: 'seasoning', name: '香菜', nutrition: '维生素A、C、K，叶酸、钾、槲皮素', effect: '抗炎、排毒、促进消化', tips: '出锅前加入' },
  { id: 't6', cat: 'seasoning', name: '薄荷', nutrition: '薄荷醇、维生素A、C、叶酸、钙', effect: '清热、抗炎、助消化', tips: '泡茶或装饰沙拉' },
  { id: 't7', cat: 'seasoning', name: '罗勒', nutrition: '维生素A、C、K，镁、铁、β-胡萝卜素', effect: '抗炎、抗氧化、抗菌', tips: '新鲜罗勒入菜' },
  { id: 't8', cat: 'seasoning', name: '温水', nutrition: '无热量、促进代谢循环', effect: '促进排毒、改善循环', tips: '每日1.5-2L，小口慢饮' },
  { id: 't9', cat: 'seasoning', name: '淡绿茶', nutrition: '茶多酚(EGCG)、维生素C、氟、类黄酮', effect: '强效抗氧化、抗炎、增强免疫', tips: '饭后1小时饮用，勿空腹' },
  { id: 't10', cat: 'seasoning', name: '洋甘菊茶', nutrition: '芹菜素、黄酮类、甘菊环烃', effect: '抗炎、安神助眠、舒缓胃肠', tips: '睡前饮用助眠' },
  { id: 't11', cat: 'seasoning', name: '薄荷茶', nutrition: '薄荷醇、维生素C、类黄酮', effect: '清热、助消化、舒缓', tips: '饭后饮用助消化' },
  { id: 't12', cat: 'seasoning', name: '无糖杏仁奶', nutrition: '维生素E、钙(强化)、不饱和脂肪酸', effect: '抗炎、低致敏牛奶替代品', tips: '选无添加糖款' },
  { id: 'v26', cat: 'vegetable', name: '番茄', nutrition: '番茄红素、维生素C、A、K，钾、叶酸', effect: '强效抗氧化、抗炎、保护心血管', tips: '⚠️ 茄科含龙葵碱，爆发期谨慎' },
  { id: 'v50', cat: 'vegetable', name: '茄子', nutrition: '纤维、钾、花青素（紫茄）、维生素B6', effect: '抗炎、促进消化', tips: '⚠️ 茄科蔬菜，爆发期建议暂停' },
  { id: 'v51', cat: 'vegetable', name: '甜椒', nutrition: '维生素C极高、维生素A、B6、叶酸、槲皮素', effect: '强效抗氧化、抗炎、增强免疫', tips: '⚠️ 茄科蔬菜，爆发期谨慎观察' }
]
Object.freeze(FOODS_DATA)

const AVOID_FOODS = [
  { name: '糖果/甜点', reason: '高糖→促进炎症因子释放→加重银屑病', level: 'red' },
  { name: '奶茶/含糖饮料', reason: '高糖+添加剂→促进炎症反应', level: 'red' },
  { name: '蛋糕/饼干', reason: '高糖+反式脂肪酸→促炎', level: 'red' },
  { name: '油炸食品', reason: '高温产生AGEs+反式脂肪酸→促炎', level: 'red' },
  { name: '肥肉/动物内脏', reason: '高饱和脂肪→促进炎症反应', level: 'red' },
  { name: '香肠/培根/火腿', reason: '亚硝酸盐+饱和脂肪+添加剂→促炎', level: 'red' },
  { name: '腊肉/午餐肉', reason: '高盐+亚硝酸盐+饱和脂肪→促炎', level: 'red' },
  { name: '酒精', reason: '直接促进炎症、加重银屑病', level: 'red' },
  { name: '烟草', reason: '尼古丁加重病情、降低药效', level: 'red' },
  { name: '芒果', reason: '高糖水果，部分人食用后加重', level: 'yellow' },
  { name: '荔枝', reason: '高糖水果，可能诱发炎症反应', level: 'yellow' },
  { name: '龙眼', reason: '高糖水果，建议暂避', level: 'yellow' },
  { name: '榴莲', reason: '高糖高热量，温补发物', level: 'yellow' },
  { name: '番茄', reason: '茄科含龙葵碱，部分人敏感', level: 'yellow' },
  { name: '青椒/红椒/黄椒', reason: '茄科+辣椒素，部分人敏感', level: 'yellow' },
  { name: '马铃薯', reason: '茄科含龙葵碱（发芽后更高）', level: 'yellow' },
  { name: '虾', reason: '甲壳类海鲜，部分人敏感', level: 'yellow' },
  { name: '蟹', reason: '甲壳类海鲜，部分人敏感', level: 'yellow' },
  { name: '贝类', reason: '海鲜类，部分人可能加重', level: 'yellow' },
  { name: '羊肉', reason: '温补发物，部分人食用后加重', level: 'yellow' },
  { name: '辣椒/花椒/胡椒', reason: '刺激炎症介质释放', level: 'orange' },
  { name: '芥末/咖喱粉', reason: '刺激性香料，可能诱发加重', level: 'orange' },
  { name: '含麸质谷物(小麦等)', reason: '部分人麸质敏感→肠漏→加重', level: 'orange' },
  { name: '高纤维豆类(初次)', reason: '部分人腹胀，初次少量尝试', level: 'orange' }
]
Object.freeze(AVOID_FOODS)

// ====== 💊 营养补剂（按功能分类） ======
const SUPPLEMENTS_STRUCTURED = [
  {
    groupName: '🔥 抗炎核心类',
    groupIcon: '🔥',
    groupColor: '#E8924A',
    items: [
      { name: 'Omega-3 脂肪酸', badge: '🥇 核心抗炎', dose: '基础：1000-3000mg EPA+DHA/天\n针对性：3000-4000mg', effect: '核心抗炎补充，降低银屑病严重程度', foods: '三文鱼、鲭鱼、沙丁鱼、鳕鱼、亚麻籽、奇亚籽', safety: '随餐服用提高吸收率，手术前两周暂停' },
      { name: '姜黄素', badge: '🥇 天然抗炎', dose: '500-2000mg/天（含95%姜黄素）', effect: '强效抗炎、抗氧化、调节免疫反应', foods: '姜黄根（烹饪）+ 黑胡椒', safety: '与黑胡椒同服吸收率提高20倍，注意胃肠道刺激' },
      { name: '白藜芦醇', badge: '🌿 植物多酚', dose: '100-500mg/天', effect: '抗炎、抗氧化、模拟热量限制效益', foods: '红葡萄皮、蓝莓、桑葚、花生', safety: '从食物获取为主，补充剂不宜长期高剂量' }
    ]
  },
  {
    groupName: '🛡️ 免疫调节类',
    groupIcon: '🛡️',
    groupColor: '#4A9FD9',
    items: [
      { name: '维生素 D3', badge: '🥇 王牌补充', dose: '日常：800-2000 IU/天\n治疗性：2000-4000 IU', effect: '银屑病辅助补充王牌，约70%患者存在维生素D缺乏', foods: '三文鱼、鲭鱼、沙丁鱼、蛋黄、香菇', safety: '补充前建议抽血检查血清25-羟维生素D水平' },
      { name: '锌', badge: '🥉 谨慎补充', dose: '每日8-11mg（元素锌）', effect: '辅助免疫调节，建议查血后按缺补充', foods: '南瓜籽、瘦牛肉、鸡蛋、芝麻', safety: '随餐服用防肠胃刺激，勿与钙铁同服' },
      { name: '益生菌', badge: '🦠 多菌种协同', dose: '10⁸-10¹⁰ CFU/天', effect: '调节肠道菌群→改善免疫平衡→减轻炎症', foods: '无糖酸奶、纳豆、天贝、泡菜(无添加)', safety: '乳杆菌+双歧杆菌多菌株优于单菌株' }
    ]
  },
  {
    groupName: '💪 皮肤修复类',
    groupIcon: '💪',
    groupColor: '#7BBB6E',
    items: [
      { name: '维生素C', badge: '🌟 提高抵抗力', dose: '每日100-200mg', effect: '增强免疫力、促进胶原蛋白合成、强效抗氧化', foods: '橙子、猕猴桃、草莓、西兰花、彩椒', safety: '每日推荐量即可，过量可能引起胃肠不适' },
      { name: '维生素E', badge: '🌿 辅助抗氧', dose: '每日15mg（优先从膳食获取）', effect: '抗氧化、减轻炎症瘙痒', foods: '杏仁、葵花籽、榛子、菠菜、牛油果', safety: '优先通过膳食摄取，与硒协同作用增强' },
      { name: '维生素A (β-胡萝卜素)', badge: '🌿 细胞修复', dose: '700-900μg RAE/天', effect: '促进皮肤细胞正常分化与修复', foods: '胡萝卜、菠菜、羽衣甘蓝、红薯、南瓜', safety: '优选β-胡萝卜素形式(植物来源)，动物源过量有毒' },
      { name: '胶原蛋白肽', badge: '💧 皮肤弹性', dose: '2.5-10g/天', effect: '促进皮肤弹性修复、补充皮肤基质', foods: '骨汤、鱼皮、鸡爪', safety: '与维生素C同服促进吸收，选Ⅰ型+Ⅲ型复合肽' }
    ]
  },
  {
    groupName: '⚡ 综合辅助类',
    groupIcon: '⚡',
    groupColor: '#A07DD6',
    items: [
      { name: '硒', badge: '🌿 免疫调节', dose: '每日55μg', effect: '抗氧化、抗炎、调节免疫', foods: '巴西坚果(1-2颗/天)、金枪鱼、沙丁鱼、鸡蛋', safety: '勿过量，巴西坚果每日1-2颗即可满足需求' },
      { name: '槲皮素', badge: '🌸 植物黄酮', dose: '500-1000mg/天', effect: '抗炎、抗组胺、稳定肥大细胞', foods: '洋葱、苹果皮、绿茶、西兰花', safety: '可从饮食获取为主，补剂注意与药物相互作用' },
      { name: '辅酶Q10', badge: '🔋 细胞能量', dose: '100-200mg/天', effect: '细胞能量代谢、抗氧化、保护心血管', foods: '沙丁鱼、牛肉、西兰花、橙子', safety: '选泛醇形式吸收更佳' },
      { name: '谷氨酰胺', badge: '🧬 肠道修复', dose: '5-10g/天', effect: '修复肠漏、支持免疫细胞功能', foods: '牛肉、鸡肉、鱼、卷心菜、豆类', safety: '温水冲服，饭前30分钟服用效果更佳' }
    ]
  }
]

// ====== 🌊 地中海饮食数据 ======
const MEDITERRANEAN_DATA = {
  overview: {
    title: '🌊 地中海饮食模式',
    subtitle: '全球公认最健康的饮食模式之一 · 天然抗炎 · 适合银屑病辅助调理',
    desc: '地中海饮食源自希腊、意大利、西班牙等地中海沿岸国家的传统饮食习惯。它以植物性食物为主、富含健康脂肪和抗氧化物质，被大量研究证实具有显著的抗炎效果，对银屑病患者尤其有益。'
  },
  warning: {
    title: '❗ 爆发期与发展期特别提醒',
    items: [
      '如果您正处于银屑病爆发期（皮损大面积扩展、红肿严重）或发展期（新皮损不断出现），请特别注意以下食材：',
      '🍅 番茄及茄科蔬菜（茄子、青椒等）—— 部分人在爆发期食用后炎症加重，建议暂停观察',
      '🌾 含麸质谷物（小麦、大麦、黑麦）—— 爆发期可尝试暂时无麸质饮食2-4周观察反应',
      '🍷 红酒 —— 地中海饮食中虽推荐少量红酒，但爆发期严格禁酒',
      '🥜 坚果和种子 —— 部分人可能敏感，爆发期从小量开始测试',
      '🐟 海鲜类 —— 部分人可能敏感，建议逐一引入观察',
      '💡 核心原则：爆发期以「清淡、安全、易消化」为主，先采用基础抗炎食材，待病情稳定后再逐步引入多样化的地中海食材。如有疑问，建议咨询主治医生或营养师。'
    ]
  },
  principles: [
    { icon: '🥬', title: '植物性为主', desc: '每餐以蔬菜、水果、豆类、全谷物、坚果为基础，占餐盘的¾以上' },
    { icon: '🫒', title: '优质脂肪为核心', desc: '以橄榄油为主要烹饪油，搭配牛油果、坚果、种子，提供抗炎单不饱和脂肪酸和Omega-3' },
    { icon: '🐟', title: '鱼类每周2-3次', desc: '三文鱼、沙丁鱼、鲭鱼等富含Omega-3的深海鱼，强效抗炎' },
    { icon: '🐔', title: '适量禽蛋和乳制品', desc: '鸡肉、鸡蛋、无糖酸奶、奶酪适量摄入，红肉每月仅几次' },
    { icon: '🌿', title: '香草香料代替盐', desc: '用大蒜、罗勒、迷迭香、牛至、姜黄等天然香料调味，减少钠摄入' },
    { icon: '🍷', title: '少量红酒（可选）', desc: '用餐时可搭配少量红酒（每日≤1杯），但银屑病患者建议以无酒精为主' }
  ],
  foodGroups: [
    { name: '🥦 每日必吃（大量）', color: '#4CAF50', items: '深色绿叶蔬菜（菠菜、羽衣甘蓝、芝麻菜）、彩色蔬菜（西兰花、胡萝卜、甜椒、洋葱）、各种水果（蓝莓、石榴、无花果、橙子）、全谷物（糙米、藜麦、燕麦、全麦）、豆类（鹰嘴豆、扁豆、芸豆）、坚果和种子（杏仁、核桃、亚麻籽、奇亚籽）' },
    { name: '🐟 每周2-3次', color: '#2196F3', items: '富含Omega-3的深海鱼：三文鱼、沙丁鱼、鲭鱼、鳕鱼、金枪鱼（水浸罐头）' },
    { name: '🐔 适量摄入（每周2-4次）', color: '#FF9800', items: '去皮禽肉（鸡胸肉、鸭肉）、鸡蛋（每日1-2个）、无糖酸奶和奶酪（适量）' },
    { name: '🍷 偶尔食用（每月数次）', color: '#9C27B0', items: '红肉（瘦牛肉、羊肉，每月2-3次）、红酒（银屑病患者建议避免或仅在稳定期极少量）' },
    { name: '🚫 尽量避免', color: '#F44336', items: '加工食品、含糖饮料和甜点、精制白面和白糖、反式脂肪酸（油炸食品）、高度加工肉类（香肠、培根）' }
  ],
  // 🌟 经典食材搭配推荐
  pairings: [
    { combo: '三文鱼 + 菠菜 + 柠檬', visual: '🐟🥬🍋', desc: '三文鱼Omega-3 + 菠菜维生素K + 柠檬维生素C，抗炎铁三角，最经典的地中海搭配' },
    { combo: '藜麦 + 牛油果 + 樱桃番茄', visual: '🌾🥑🍅', desc: '藜麦完全蛋白 + 牛油果健康脂肪 + 番茄番茄红素，一碗搞定均衡营养' },
    { combo: '鹰嘴豆 + 芝麻酱 + 柠檬汁', visual: '🫘🥫🍋', desc: '鹰嘴豆植物蛋白 + 芝麻酱钙+铁 + 柠檬维生素C，经典Hummus配方，蘸蔬菜超赞' },
    { combo: '燕麦 + 蓝莓 + 核桃 + 亚麻籽', visual: '🥣🫐🥜🌰', desc: '燕麦β-葡聚糖 + 蓝莓花青素 + 核桃Omega-3 + 亚麻籽ALA，超级早餐碗' },
    { combo: '羽衣甘蓝 + 松子 + 柠檬橄榄油汁', visual: '🥬🥜🫒', desc: '羽衣甘蓝槲皮素 + 松子维生素E + 橄榄多酚，简单却强效的沙拉' },
    { combo: '红薯 + 鹰嘴豆 + 姜黄 + 黑胡椒', visual: '🍠🫘🟡⚫', desc: '红薯β-胡萝卜素 + 鹰嘴豆纤维 + 姜黄素，姜黄+黑胡椒吸收率提升20倍' }
  ],
  mealPlans: [
    {
      day: '🍽️ 一日食谱示例（普通日）',
      plate: '🐟🥗🌾',
      meals: [
        { time: '🌅 早餐 (7:30)', content: '钢切燕麦粥（加蓝莓、核桃碎、亚麻籽）+ 水煮蛋1个 + 无糖杏仁奶一杯', antiInflammatory: '燕麦β-葡聚糖调节免疫，蓝莓花青素抗氧化，亚麻籽Omega-3抗炎' },
        { time: '🍱 午餐 (12:00)', content: '烤三文鱼（约120g，淋橄榄油和柠檬汁）+ 藜麦沙拉（藜麦、黄瓜丁、紫洋葱、罗勒碎）+ 烤西兰花', antiInflammatory: '三文鱼EPA+DHA强效抗炎，藜麦完全蛋白，橄榄多酚抗氧化' },
        { time: '🌿 加餐 (15:30)', content: '无糖希腊酸奶 + 一小把杏仁 + 几颗无花果干', antiInflammatory: '酸奶益生菌调节肠道，杏仁维生素E保护皮肤' },
        { time: '🌙 晚餐 (18:30)', content: '鹰嘴豆蔬菜浓汤（鹰嘴豆、胡萝卜、芹菜、洋葱、姜黄、黑胡椒）+ 全麦面包一片 + 芝麻菜沙拉（淋橄榄油和柠檬汁）', antiInflammatory: '鹰嘴豆膳食纤维稳血糖，姜黄素强效抗炎，芝麻菜硫代葡萄糖苷排毒' }
      ]
    },
    {
      day: '🌱 一日食谱示例（素食日）',
      plate: '🥬🌾🥑',
      meals: [
        { time: '🌅 早餐 (7:30)', content: '红薯燕麦煎饼（红薯泥+燕麦+肉桂粉）+ 一杯淡绿茶 + 猕猴桃一个', antiInflammatory: '红薯β-胡萝卜素促进皮肤修复，肉桂抗炎稳定血糖' },
        { time: '🍱 午餐 (12:00)', content: '烤蔬菜拼盘（南瓜、西葫芦、彩椒、洋葱、鹰嘴豆，淋橄榄油和迷迭香烤制）+ 藜麦饭', antiInflammatory: '多种蔬菜多酚协同抗炎，橄榄油单不饱和脂肪酸抗炎' },
        { time: '🌿 加餐 (15:30)', content: '苹果切片 + 无糖花生酱 + 洋甘菊茶', antiInflammatory: '苹果槲皮素抗炎，洋甘菊茶抗炎安神' },
        { time: '🌙 晚餐 (18:30)', content: '扁豆蔬菜汤（扁豆、胡萝卜、芹菜、姜黄、大蒜）+ 混合绿色沙拉（菠菜、芝麻菜、牛油果、松子，淋柠檬橄榄油汁）', antiInflammatory: '扁豆植物蛋白稳血糖，姜黄+黑胡椒协同抗炎，牛油果健康脂肪' }
      ]
    }
  ],
  benefits: [
    { icon: '🔥', title: '天然抗炎', desc: '地中海饮食富含Omega-3脂肪酸、橄榄多酚、姜黄素等天然抗炎物质，可降低体内炎症因子水平' },
    { icon: '🛡️', title: '增强免疫调节', desc: '丰富的维生素D（鱼类）、锌（坚果种子）、益生菌（酸奶）共同调节免疫系统平衡' },
    { icon: '🌱', title: '改善肠道健康', desc: '高膳食纤维促进肠道菌群平衡→修复肠漏→减少免疫系统异常激活→减轻银屑病症状' },
    { icon: '💧', title: '促进皮肤修复', desc: '维生素E、维生素C、β-胡萝卜素等抗氧化物质保护皮肤细胞，促进皮肤屏障修复' },
    { icon: '❤️', title: '降低心血管风险', desc: '银屑病患者心血管疾病风险增高，地中海饮食被证实可显著降低心血管事件' },
    { icon: '😊', title: '改善情绪', desc: '地中海饮食模式与更低的抑郁风险相关，对银屑病患者的心理状态有正面影响' }
  ]
}

Page({
  data: {
    activeTab: 'food',           // 一级分类：food | avoid | supplement | mediterranean
    activeSubTab: 'all',         // 二级分类
    searchVal: '',
    filteredFoods: [],
    allFoods: FOODS_DATA,
    avoidFoods: AVOID_FOODS,
    supplements: SUPPLEMENTS_STRUCTURED,
    mediterranean: MEDITERRANEAN_DATA,
    supExpandGroups: {},         // 补充剂分组展开状态

    // 一级导航
    mainTabs: [
      { id: 'food', name: '🥗 食材库', icon: '🥗' },
      { id: 'avoid', name: '⚠️ 避免食材', icon: '⚠️' },
      { id: 'supplement', name: '💊 营养补剂', icon: '💊' },
      { id: 'mediterranean', name: '🌊 地中海饮食', icon: '🌊' }
    ],
    // 食材二级导航
    foodSubTabs: [
      { id: 'all', name: '全部' },
      { id: 'vegetable', name: '🥬 蔬菜' },
      { id: 'fruit', name: '🍎 水果' },
      { id: 'protein', name: '🥩 蛋白' },
      { id: 'nut', name: '🥜 坚果' },
      { id: 'staple', name: '🌾 主食' },
      { id: 'seasoning', name: '🌿 调味' }
    ],
    // 补充剂分组导航
    supGroupTabs: []
  },

  onLoad() {
    const supGroups = SUPPLEMENTS_STRUCTURED.map(g => ({
      id: g.groupName,
      name: g.groupIcon + ' ' + g.groupName.split(' ')[1],
      color: g.groupColor
    }))
    const expanded = {}
    SUPPLEMENTS_STRUCTURED.forEach(g => { expanded[g.groupName] = true })
    this.setData({
      filteredFoods: FOODS_DATA,
      supGroupTabs: supGroups,
      supExpandGroups: expanded
    })
  },

  goBack() { wx.navigateBack() },

  catName(cat) {
    const map = { vegetable: '蔬菜', fruit: '水果', protein: '蛋白', nut: '坚果', staple: '主食', seasoning: '调味' }
    return map[cat] || ''
  },

  // ====== 一级导航切换 ======
  switchMainTab(e) {
    const id = e.currentTarget.dataset.id
    this.setData({
      activeTab: id,
      activeSubTab: id === 'food' ? 'all' : '',
      searchVal: ''
    })
    if (id === 'food') {
      this.setData({ filteredFoods: FOODS_DATA })
    }
  },

  // ====== 食材二级导航切换 ======
  switchFoodSubTab(e) {
    const id = e.currentTarget.dataset.id
    this.setData({ activeSubTab: id, searchVal: '' })
    const list = id === 'all' ? FOODS_DATA : FOODS_DATA.filter(f => f.cat === id)
    this.setData({ filteredFoods: list })
  },

  // ====== 搜索 ======
  onSearch(e) {
    const val = e.detail.value
    this.setData({ searchVal: val })
    let list = this.data.activeSubTab === 'all' ? FOODS_DATA : FOODS_DATA.filter(f => f.cat === this.data.activeSubTab)
    if (val.trim()) {
      const kw = val.trim().toLowerCase()
      list = list.filter(f =>
        f.name.includes(kw) ||
        f.nutrition.toLowerCase().includes(kw) ||
        f.effect.toLowerCase().includes(kw) ||
        (f.tips && f.tips.toLowerCase().includes(kw))
      )
    }
    this.setData({ filteredFoods: list })
  },

  // ====== 补充剂分组展开/折叠 ======
  toggleSupGroup(e) {
    const name = e.currentTarget.dataset.group
    const key = 'supExpandGroups.' + name
    this.setData({ [key]: !this.data.supExpandGroups[name] })
  },

  // ====== 营养标签 ======
  getNutritionTags(nutrition) {
    if (!nutrition) return []
    const tags = []
    const keywords = [
      { kw: '维生素A', tag: '🥕维A' }, { kw: '维生素B', tag: '🌾B族' },
      { kw: '维生素C', tag: '🍊维C' }, { kw: '维生素D', tag: '☀️维D' },
      { kw: '维生素E', tag: '🌰维E' }, { kw: '维生素K', tag: '🟢维K' },
      { kw: 'Omega-3', tag: '🐟ω-3' }, { kw: '花青素', tag: '🫐花青素' },
      { kw: '膳食纤维', tag: '🌿纤维' }, { kw: '钙', tag: '🦴钙' },
      { kw: '铁', tag: '🩸铁' }, { kw: '锌', tag: '⚡锌' },
      { kw: '硒', tag: '🌱硒' }, { kw: '叶酸', tag: '📗叶酸' },
      { kw: '槲皮素', tag: '🟡槲皮素' }, { kw: 'β-胡萝卜素', tag: '🥕β-胡萝卜素' },
      { kw: '姜黄素', tag: '🟠姜黄素' }, { kw: '番茄红素', tag: '🔴番茄红素' },
      { kw: '优质蛋白', tag: '🥩蛋白' }, { kw: '益生菌', tag: '🦠益生菌' },
      { kw: '大蒜素', tag: '🧄大蒜素' }, { kw: '钾', tag: '💧钾' },
      { kw: '镁', tag: '🌊镁' }, { kw: '多酚', tag: '🍵多酚' }
    ]
    for (const k of keywords) {
      if (nutrition.includes(k.kw)) tags.push(k.tag)
    }
    return tags.slice(0, 6)
  },

  // ====== 🌊 食材搭配视觉辅助方法 ======
  // 根据 visual 字符串（如 "🐟🥬🍋"）返回渐变色
  pairingColor(visual) {
    // 为每对搭配指定固定的漂亮渐变色
    const colors = {
      '🐟🥬🍋': '#4FC3F7, #26A69A',
      '🌾🥑🍅': '#81C784, #FFB74D',
      '🫘🥫🍋': '#FFD54F, #FF8A65',
      '🥣🫐🥜🌰': '#CE93D8, #64B5F6',
      '🥬🥜🫒': '#66BB6A, #A5D6A7',
      '🍠🫘🟡⚫': '#FF8A65, #FFD54F'
    }
    return colors[visual] || '#81C784, #4FC3F7'
  },

  // 取出 visual 中的第一个 emoji 作为主图标
  pairingMainIcon(visual) {
    if (!visual) return '🍽️'
    // 处理多字符 emoji 组合（如 🫐 在某些系统上是两个码点）
    // 简单取第一个 emoji 字符
    const match = visual.match(/[\u{1F300}-\u{1FAFF}]/u)
    return match ? match[0] : visual[0] || '🍽️'
  },

  // 返回 visual 中所有 emoji 数组（用于展示小标签）
  pairingTagIcons(visual) {
    if (!visual) return []
    const matches = visual.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu)
    return matches || []
  }
})
