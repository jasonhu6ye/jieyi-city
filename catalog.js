// 借忆之城：物品、材料、城市总表。改名或加内容都在这里；编号按顺序生成，只能往末尾加，不能插队
const GRADE = ['劣质', '普通', '高级', '稀有', '史诗', '传说'];
const GCOL = ['#84908c', '#eef4f1', '#5fe08a', '#4db8ff', '#ee33c6', '#e6dc1e'];
const GP = [25, 80, 240, 750, 2400, 8000];
const CAT = {   // 14 类 × 12 种 × 6 品级 = 1008 种材料
  metal: ['金属', '钛骨片 钢缆头 铜触点 铆钉盒 轴承环 船壳铁 弹簧钢 铝蜂窝 锻打刃胚 液态锡 镍网 记忆合金'], wire: ['线路', '排线束 光纤头 电路板 跳线夹 屏蔽线 继电器 保险丝 柔性基板 接地环 旧网线 焊点阵 信号桥'],
  chipm: ['晶片', '缓存片 指纹锁芯 图像核 加密模块 时钟晶振 导航芯 语音片 权限卡 影子内核 计费芯 逻辑阵列 烧录盘'], neuro: ['神经', '突触胶 脊索段 触觉膜 反射弧 痛觉滤片 平衡囊 味觉簇 耳蜗丝 视束 梦境导管 髓鞘涂层 静默节点'],
  poly: ['聚合物', '仿皮卷 透明胶板 橡胶垫 泡沫芯 热缩管 树脂块 碳纤布 防水膜 密封圈 软骨胶 导电塑料 自愈涂料'], optic: ['光学', '棱镜 滤光片 瞳孔环 激光管 偏振膜 全息胶片 镜面碎块 红外管 曲面屏 焦距组 灯管气 光栅'],
  power: ['能源', '纽扣电池 电容排 燃料棒 太阳箔 线圈 冷却液 逆变器 充电桩芯 飞轮 静电瓶 微型堆壳 余热片'], chem: ['化学', '荧光剂 止痛粉 溶胶 镇静碱 防腐液 显影水 麻醉气 肾上腺盐 清洗剂 催化珠 墨汁 遗忘素'],
  cloth: ['织物', '防弹丝 反光布 伞面 旧军毯 变色纱 拉链 静音鞋垫 雨衣料 发热内衬 戏服绸 渔网 降落伞绳'], gear: ['机芯', '齿轮组 液压杆 微型马达 舵机 链条 泵阀 发条 关节球 旋翼 减震器 门锁机构 抓钩头'],
  bio: ['生物', '藻泥 菌丝 珊瑚虫 培养皮肤 鱼胶 花粉 骨瓷 蚕茧 血清 苔藓片 甲壳粉 种子匣'], memo: ['记忆', '童年片段 雨声采样 旧照片 离别信号 气味标签 未寄出的信 梦的边角 方言录音 生日歌 无名面孔 回家路线 空白带'],
  sound: ['声讯', '磁带 天线 扬声膜 频率环 话筒芯 噪声盒 卫星瓣 门铃 对讲壳 回声片 警笛头 静电唱针'], ore: ['矿物', '铱砂 蓝盐 月壤 黑曜石 磁铁矿 冰芯屑 锂矿 玻璃砂 朱砂 陨铁 石英 稀土泥']
};
const CK = Object.keys(CAT), MATS = {};
CK.forEach((c, ci) => CAT[c][1].split(' ').forEach((n, bi) => GRADE.forEach((g, gi) => { MATS[`m${ci}_${bi}_${gi}`] = { n: `${g}${n}`, d: `${CAT[c][0]}材料`, mat: c, b: bi, g: gi, v: GP[gi] }; })));
// 6 家厂牌，每家 6 个系列对应 6 个品级；18 种装备 → 648 件
const MAKER = [['沉塘重工', '力量', '铁锚 船坞 龙门吊 深水 破冰 沉舰'], ['天穹制造', '防御', '职员 巡检 合规 高塔 白翎 穹顶'], ['白鹭精密', '速度', '浅滩 掠水 逆风 夜航 长空 候鸟王'], ['蜃楼定制', '敏捷', '霓裳 烛影 迷楼 醉舟 海市 不夜天'], ['老秦手作', '犯罪', '灶台 雨棚 夜宵 老街 传家 秦字号'], ['无名氏', '全属性', '涂鸦 匿名 除名 影子 空白 无人记得']];
const WK = [['短刀', 'metal', 'poly'], ['太刀', 'metal', 'ore'], ['链锯', 'gear', 'power'], ['拳刃', 'metal', 'cloth'], ['左轮', 'metal', 'chem'], ['冲锋枪', 'gear', 'metal'], ['霰弹枪', 'gear', 'chem'], ['磁轨枪', 'power', 'wire'], ['钉枪', 'gear', 'poly'], ['电棍', 'power', 'poly'], ['无人机匣', 'chipm', 'optic'], ['声波炮', 'sound', 'power']];
const AK = [['头盔', 'optic', 'poly', 'head'], ['外套', 'cloth', 'poly', 'body'], ['手套', 'cloth', 'neuro', 'hand'], ['长裤', 'cloth', 'metal', 'leg'], ['靴子', 'poly', 'gear', 'foot'], ['斗篷', 'cloth', 'wire', 'cloak']];
const SLOTS = { wp: '武器', head: '头部', body: '身体', hand: '手部', leg: '腿部', foot: '脚部', cloak: '披风', acc: '配饰' };
// 全部装备种类：[名, 主料, 辅料, 栏位, 图标, 固有特性(AFX 序号), 是否远程]。编号按顺序，只能往末尾加
const KIND = [...WK.map((k, i) => [...k, 'wp', 'knife katana saw fist pistol smg rifle rifle rifle rifle chipm sound'.split(' ')[i], [5, 1, 0, 7, 1, 4, 2, 1, 8, 9, 11, 12][i], i > 3]), ...AK.map((k, i) => [...k, 'helmet coat glove pants boot cloak'.split(' ')[i], [3, 3, 5, 10, 10, 9][i], false]),
  ...`战斧 metal gear wp axe 2 0|长枪 metal ore wp spear 1 0|单分子鞭 wire poly wp whip 0 0|义体爪 metal neuro wp claw 0 0|磁力锤 ore power wp hammer 2 0|激光剑 power optic wp laser 1 0|双节棍 metal poly wp nunchuck 4 0|飞刀匣 metal wire wp shuriken 5 1|复合弩 gear wire wp crossbow 11 1|狙击枪 metal optic wp sniper 1 1|轻机枪 gear metal wp lmg 4 1|火焰喷射器 chem power wp flame 2 1|榴弹发射器 gear chem wp launcher 2 1|等离子枪 power optic wp plasma 1 1|冷冻枪 chem power wp freeze 9 1|虫群罐 chipm bio wp swarm 0 1|全息面具 optic chipm head mask 5 0|战术护目镜 optic gear head goggles 1 0|防毒面罩 chem poly head gasmask 12 0|战术背心 poly metal body vest 3 0|机车夹克 cloth gear body jacket 10 0|透明雨衣 poly cloth body raincoat 9 0|动力臂铠 gear metal hand gauntlet 2 0|露指手套 cloth poly hand halfglove 7 0|工装裤 cloth poly leg cargo 13 0|护腿甲 metal poly leg greave 3 0|滑轮鞋 gear poly foot skate 10 0|磁力靴 metal power foot magboot 4 0|喷气背包 power gear cloak jetpack 11 0|光学迷彩 optic wire cloak camo 5 0|降噪耳机 sound wire acc phones 7 0|数据项圈 chipm wire acc collar 12 0|机械腕表 gear metal acc watch 6 0|记忆吊坠 memo optic acc pendant 8 0`.split('|').map(x => x.split(' ')).map(x => [...x.slice(0, 5), +x[5], x[6] == '1'])], NK = KIND.length;
const WPM = [1.22, 1.5, 1.85, 2.25, 2.75, 3.3], ARM = [.04, .08, .135, .2, .28, .38], GPR = [900, 7000, 48000, 280000, 1600000, 9000000], GLV = [1, 5, 10, 16, 22, 28];
// 打印出来的装备在编号后面带 @打印等级，属性按等级放大；用到时才生成
const PRN = {}, printed = k => { if (PRN[k]) return PRN[k]; const m = /^(g\d+_\d+_\d(?:_\d)?)@(\d{1,4})$/.exec(k), G = m && GEARS[m[1]]; if (!G || !+m[2]) return; const pl = +m[2], f = 1 + .02 * Math.pow(Math.max(0, pl - GLV[G.t]), .7), mv = +(G.mv * f).toFixed(1), ax = G.ax.map(([z, v]) => [z, +(v * f).toFixed(1)]), o = { ...G, pl, f, mv, ax, v: Math.round(G.v * f) }; if (G.wp) o.wp = +(1 + (G.wp - 1) * f).toFixed(2); else o.ar = +(G.ar * f).toFixed(3); o.d = `打印 ${pl} 级，${gd(o.wp, o.ar, MAKER[G.mk][1], mv, ax)}`; return PRN[k] = o; };
const PXY = { get: (o, k) => o[k] ?? (typeof k == 'string' && k.includes('@') ? printed(k) : undefined) }, gd = (W, a, mn, mv, ax) => `${W ? `伤害 ×${W}` : `护甲 +${Math.round(a * 100)}%`}，${mn} +${mv}%${ax.map(([z, v]) => `，${AFX[z][3]} +${v}${AFX[z][1] == 'bag' ? '' : '%'}`).join('')}`;
const GEARS = new Proxy({}, PXY);
// 装备：52 种 × 6 厂牌 × 6 级 = 1872 个型号，再乘 6 档品质。t 是型号等级，g 是品质；不带后缀的编号就是普通品质，旧存档可以直接用
// 词条：[名, 加成类别, 每级型号的数值, 单位]。品质越高词条越多，同一件装备的词条固定
const AFX = [['饮血', 'leech', 1, '吸血'], ['裂骨', 'crit', 1.2, '暴击率'], ['重锤', 'cdmg', 5, '暴击伤害'], ['不屈', 'life', 1.5, '生命上限'], ['战意', 'stat', .6, '战斗属性'], ['无声', 'crime', .4, '犯罪成功率'], ['巧舌', 'sell', .6, '卖出价格'], ['苦修', 'gym', .8, '训练效果'], ['自愈', 'hosp', 1.5, '住院减免'], ['脱壳', 'jail', 2, '拘留减免'], ['疾驰', 'race', 1, '赛车表现'], ['猎犬', 'hunt', 1, '狩猎成功率'], ['镇定', 'load', 2, '依赖减免'], ['口袋', 'bag', .5, '出行货位']];
const QM = [.8, 1, 1.12, 1.28, 1.5, 1.8], QV = [.5, 1, 1.6, 2.6, 4.5, 9], QN = [0, 0, 1, 2, 3, 4];
KIND.forEach((k, ki) => MAKER.forEach((m, mi) => m[2].split(' ').forEach((s, t) => GRADE.forEach((gn, q) => {
  const w = k[3] == 'wp', id = `g${ki}_${mi}_${t}`, W = +(1 + (WPM[t] * (.95 + (ki * 7 + mi * 3) % 11 / 100) - 1) * QM[q]).toFixed(2), a = +(ARM[t] * QM[q]).toFixed(3), mv = +((mi == 5 ? (t + 1) / 2 : t + 1) * QM[q]).toFixed(1), ax = [];
  for (let i = 0; i < QN[q]; i++) { let z = (ki * 5 + mi * 11 + t * 3 + q * 7 + i * (3 + mi % 3 * 2)) % AFX.length; while (ax.some(x => x[0] == z) || w && z == 13) z = (z + 1) % AFX.length; ax.push([z, +(AFX[z][2] * (1 + t * .5) * QM[q] / QM[2]).toFixed(1)]); }
  const pre = ax.length ? ' ' + AFX[ax[0][0]][0] : '', tv = +(AFX[k[5]][2] * (1 + t * .5) * QM[q] / QM[2] * .8).toFixed(1), tz = ax.find(x => x[0] == k[5]); if (tz) tz[1] = +(tz[1] + tv).toFixed(1); else ax.push([k[5], tv]);   // 固有特性
  GEARS[q == 1 ? id : `${id}_${q}`] = { n: `${gn}${pre} “${s}”${k[0]}`, sn: `“${s}”${k[0]}`, base: id, slot: k[3], g: q, t, lv: GLV[t], mk: mi, mv, ki, ax, ...(w ? { wp: W } : { ar: a }), v: Math.round(GPR[t] * (w ? 1 : .35) * QV[q]), d: gd(w ? W : 0, a, m[1], mv, ax) };
}))));
const BASE = Object.keys(GEARS).filter(k => GEARS[k].g == 1), gid = (base, q) => q == 1 ? base : `${base}_${q}`;
// 30 种消耗品 × 4 档 = 120
const QUAL = [['街边', 1, 1], ['招牌', 1.6, 4], ['限量', 2.4, 14], ['典藏', 3.6, 50]], FOOD = { h: ['心情', 40, 120, '阳春面 炸云吞 烤秋刀 辣条卷 冰粉 合成牛肉串 糯米团 咖喱鱼蛋 纸杯蛋糕 泡菜锅'], e: ['精力', 14, 350, '黑咖啡 姜汁汽水 电解茶 高能豆浆 薄荷酒 盐汽水 深焙可可 参须水'], n: ['饱食度', 16, 320, '压缩饼干 自热饭盒 海苔饭团 罐头牛肉 红豆包 杂粮能量棒'], l: ['生命', 25, 180, '止血凝胶 缝合贴 骨痂针 再生膏 凝血粉 急救茶'] }, FOODS = {};
Object.entries(FOOD).forEach(([k, f], fi) => f[3].split(' ').forEach((n, i) => QUAL.forEach((q, t) => { const x = Math.round(f[1] * q[1]), sa = { h: [8, 11, 14, 18], e: [4, 6, 8, 10], n: [x, x, x, x], l: [0, 0, 0, 0] }[k][t]; FOODS[`f${fi}_${i}_${t}`] = { n: `${q[0]}${n}`, d: `${sa ? `饱食度 +${sa}` : ''}${k == 'n' ? '' : `${sa ? '，' : ''}${f[0]} +${x}`}${k == 'h' ? `，精力 +${[4, 7, 11, 17][t]}` : ''}`, sa, en: k == 'h' ? [4, 7, 11, 17][t] : 0, use: k, x, g: t + (t > 0), v: f[2] * q[2] * (1 + i % 3 * .1) | 0 }; })));
// 12 座城市，每座 4 个街区：[名称, 产出材料类, 一句见闻]
const CITY = {
  home: { n: '临渊市', lv: 1, g: 0, s: 'street', d: '雨下不停的老家', a: [['雨棚街后巷', 'metal', '墙根的积水里泡着半台洗衣机。'], ['沉塘滩涂', 'poly', '退潮后，滩上全是标签被撕掉的箱子。'], ['不夜里天台', 'wire', '招牌背面的线比正面的字还好看。'], ['旧网检修井', 'memo', '井盖下面有人在小声报数。']] },
  hill: { n: '雾岭茶市', lv: 1, g: 0, s: 'well', m: 12, it: '高山陈茶', buy: 90, sell: 190, d: '山顶上的旧货集市，信号时有时无', a: [['晒茶坪', 'bio', '茶农用旧天线晾叶子。'], ['旧货长廊', 'sound', '摊主说这台收音机只收十年前的节目。'], ['雾中索道', 'gear', '缆车空着来，空着走，从不停。'], ['守林人小屋', 'cloth', '门口挂满不知道是谁的雨衣。']] },
  reef: { n: '珊瑚浮城', lv: 4, g: 1, s: 'dock', m: 30, it: '活体珊瑚灯', buy: 260, sell: 620, d: '用沉船拼起来的海上城市', a: [['船骨街', 'metal', '每家的墙都曾是别人的甲板。'], ['养殖穹顶', 'bio', '珊瑚在玻璃后面慢慢发光。'], ['潮汐电站', 'power', '涨潮时，全城的灯会亮一格。'], ['潜水铺', 'optic', '老板用镜片数远处的鲸。']] },
  sand: { n: '赤沙鼓镇', lv: 7, g: 1, s: 'market', m: 60, it: '手工皮鼓', buy: 700, sell: 1700, d: '没有摄像头，只有鼓声报时', a: [['鼓匠巷', 'cloth', '好鼓皮要听三遍才肯卖。'], ['风蚀矿坑', 'ore', '沙子下面埋着一整条公路。'], ['太阳田', 'power', '镜子一起转头，像一群向日葵。'], ['驼队驿站', 'chem', '药箱比水箱锁得更紧。']] },
  rust: { n: '铁锈盆地', lv: 9, g: 2, s: 'dock', m: 45, it: '退役机甲徽章', buy: 520, sell: 1280, d: '一百万台报废机器的墓地', a: [['拆解平原', 'gear', '一只机械手还在向路人挥手。'], ['磁铁山', 'metal', '口袋里的钥匙全都朝北。'], ['孤儿电台', 'sound', '电台每晚念一份机器的名字。'], ['酸雨沟', 'chem', '水是绿色的，青蛙也是。']] },
  glass: { n: '玻璃港', lv: 11, g: 2, s: 'tower', m: 50, it: '吹制灯泡', buy: 620, sell: 1500, d: '整座城透明，秘密只能藏在心里', a: [['吹管工坊', 'optic', '师傅吹出一只装着昨晚月光的瓶子。'], ['透明大厦', 'chipm', '楼上开会，楼下看口型。'], ['镜面渠', 'ore', '水里的你总是慢半拍。'], ['失物塔', 'memo', '最高一层只放一只左手套。']] },
  pole: { n: '极地冰库', lv: 14, g: 3, s: 'tower', m: 120, it: '远古冰芯', buy: 1900, sell: 4700, d: '天穹把最旧的备份埋在这里', a: [['零下机房', 'chipm', '服务器自己给自己取暖。'], ['冰芯长廊', 'ore', '每一米是一千年，你走了三万年。'], ['冷冻病房', 'neuro', '床头卡上写着“醒来请按铃”。'], ['极光观测站', 'optic', '观测员说今天的极光有广告。']] },
  hang: { n: '倒悬城', lv: 16, g: 3, s: 'well', m: 80, it: '倒流沙漏', buy: 1300, sell: 3150, d: '挂在峡谷底下的城市，天空在脚下', a: [['吊索市集', 'cloth', '找零要用网兜接。'], ['蝠翼巢', 'gear', '孩子们学飞比学走早。'], ['回声井', 'sound', '你喊一声，三天后才听见回答。'], ['风穴诊所', 'neuro', '医生先治恐高，再治别的。']] },
  bell: { n: '千钟镇', lv: 18, g: 3, s: 'market', m: 70, it: '静音铜铃', buy: 1150, sell: 2800, d: '每个人出生时领一口钟', a: [['铸钟场', 'metal', '铜水倒进模子时，全镇都不说话。'], ['齿轮寺', 'gear', '僧人每天给大佛上发条。'], ['香料桥', 'chem', '过桥要先猜对一种味道。'], ['无声巷', 'sound', '这里的猫也踮着脚走。']] },
  salt: { n: '盐湖机场', lv: 20, g: 4, s: 'tower', m: 90, it: '黑匣子录音', buy: 1700, sell: 4100, d: '所有取消的航班都停在这里', a: [['停机坪公社', 'poly', '一家四口住在头等舱。'], ['免税废墟', 'chem', '香水还在自动试喷。'], ['塔台', 'chipm', '调度员还在指挥不存在的飞机。'], ['行李转盘', 'cloth', '有只箱子已经转了十一年。']] },
  alga: { n: '绿藻湾', lv: 23, g: 4, s: 'core', m: 100, it: '会呼吸的砖', buy: 2100, sell: 5000, d: '城市是长出来的，还在长', a: [['菌丝地铁', 'bio', '车厢壁摸上去是温的。'], ['神经果园', 'neuro', '果子会抖，摘之前要先道歉。'], ['发酵电厂', 'power', '整个厂区闻起来像面包。'], ['根须图书馆', 'memo', '书架上长出了新的一章。']] },
  orbit: { n: '零号轨道站', lv: 27, g: 5, s: 'core', m: 180, it: '失重雨滴', buy: 5200, sell: 12500, d: '离地四百公里，仍然收得到催债短信', a: [['气闸市场', 'poly', '讨价还价只有九十秒。'], ['太阳帆坞', 'power', '帆展开时，站里会暗一秒。'], ['舱外坟场', 'chipm', '卫星们排着队，等人认领。'], ['初代天听室', 'memo', '一只很小的镜头转过来，看了你很久。']] }
};
// 街区住户：[名字, 头像, 委托时说的话]，顺序对应每座城市的 4 个街区；boss 是当地最不好惹的人
const FOLK = {
  home: [['修伞的贺婶', 'hong', '伞骨断了一箱，帮我凑点料。'], ['滩涂拾荒佬', 'ge', '潮水只等人十分钟，我腿脚慢。'], ['招牌工小灯', 'mian', '今晚要亮的字，还差几笔。'], ['井下报数人', 'gui', '第四千零一。你有带来吗？']],
  hill: [['茶农老雾', 'qin', '茶要养，人也要养。'], ['收音机婆婆', 'bai', '它昨晚又换台了，缺个零件。'], ['缆车看守', 'ge', '车不能停，停了雾就进来了。'], ['守林人', 'gui', '林子里冷，多带点布。']],
  reef: [['船骨木匠', 'tie', '这面墙以前是船头，得补。'], ['珊瑚保姆', 'bai', '它们夜里会饿。'], ['潮汐值班员', 'debt', '灯暗一格，投诉就多一百封。'], ['潜水铺老板', 'qin', '镜片磨花了，看谁都像鲸。']],
  sand: [['鼓匠阿沙', 'tie', '好鼓要等，好料不等人。'], ['矿坑领班', 'door', '底下有路，路上还有路灯。'], ['追日人', 'mian', '今天的太阳比昨天便宜。'], ['驿站药师', 'bai', '骆驼感冒，比人难哄。']],
  rust: [['拆解师红锈', 'hong', '它们报废了，不代表没用了。'], ['磁铁山向导', 'ge', '把钥匙收好，跟着我走。'], ['孤儿电台主播', 'mian', '今晚念到第九千台了。'], ['酸雨沟化验员', 'gui', '别碰水，先碰瓶子。']],
  glass: [['吹管师傅', 'qin', '一口气的事，喘不得。'], ['透明大厦保安', 'debt', '我什么都看见了，所以什么都没说。'], ['磨镜人', 'bai', '照久了，要还给它一点。'], ['失物塔管理员', 'gui', '你丢的那件，还没到期。']],
  pole: [['零下机房工程师', 'gui', '服务器怕热，我怕冷。'], ['冰芯记录员', 'bai', '这一层是战争，下一层是糖。'], ['值夜护士', 'hong', '铃响过一次，我没敢去。'], ['极光观测员', 'mian', '广告时段要加钱。']],
  hang: [['网兜商贩', 'tie', '抓稳了再砍价。'], ['飞行教练', 'mian', '先学会掉，再学会飞。'], ['听井人', 'ge', '你三天前喊的，刚到。'], ['风穴医生', 'bai', '往下看，往下看就好了。']],
  bell: [['铸钟师', 'door', '嘘，铜在听。'], ['齿轮寺住持', 'qin', '佛也要上油。'], ['守桥香料商', 'hong', '猜对了，过桥；猜错了，买一包。'], ['无声巷裁缝', 'gui', '（对方写在纸上：缺料。）']],
  salt: [['头等舱房东', 'debt', '靠窗的那间漏风，也贵。'], ['免税店末任店长', 'hong', '欢迎光临，十年来的第一位。'], ['塔台调度', 'gui', '跑道净空，可以梦见降落。'], ['转盘守望者', 'ge', '十一年了，它该到家了。']],
  alga: [['菌丝列车长', 'bai', '摸摸墙，它会开得稳些。'], ['果园主', 'qin', '先道歉，再动手。'], ['发酵工头', 'tie', '电是香的，账单是酸的。'], ['根须馆员', 'mian', '新长出的那章提到了你。']],
  orbit: [['气闸商人', 'debt', '还剩八十秒，说重点。'], ['帆匠', 'tie', '补帆要趁它背对太阳。'], ['坟场引航员', 'ge', '每颗星都有编号，也有外号。'], ['初代天听看护', 'bai', '它问我，外面还下雨吗。']]
};
const BOSS = { hill: ['雾中茶霸', 'qin', 6], reef: ['沉船帮老大', 'tie', 8], sand: ['鼓镇拳王', 'door', 11], rust: ['废铁女王', 'hong', 13], glass: ['无影收藏家', 'debt', 15], pole: ['零下监管员', 'shen', 19], hang: ['峡谷飞贼', 'mian', 21], bell: ['敲钟人', 'ge', 23], salt: ['末班机长', 'debt', 26], alga: ['绿藻之母', 'bai', 29], orbit: ['初代天听', 'sky', 36] };
const CURIO = '旧邮票 冰箱贴 车票存根 瓷杯 明信片 钥匙扣 地方报纸 儿歌唱片 手绘地图 纽扣盒 招牌灯字 门牌 雨伞 游戏币 老菜单 玻璃珠 布偶 合影 徽章 时刻表'.split(' '), CURIOS = {};   // 12 × 20 = 240
Object.entries(CITY).forEach(([k, c], ci) => { CURIO.forEach((n, i) => CURIOS[`c${ci}_${i}`] = { n: `${c.n}${n}`, d: '收藏品，集齐可提升属性', cur: k, i, g: c.g, v: 120 * (c.g + 1) ** 2 | 0 }); });
if (typeof module != 'undefined') Object.assign(global, { PXY, KIND, NK, GP, AFX, BASE, gid, GRADE, GCOL, CAT, CK, MATS, MAKER, WK, AK, SLOTS, GEARS, FOODS, FOOD, CITY, FOLK, BOSS, CURIOS, CURIO, GPR, GLV });
