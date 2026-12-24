/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* Shared by the library window and card composer. Keep legacy entries and their metadata. */
window.cardPromptLibrary = (() => {
  const slots = {title:'卡片标题',description:'卡片描述',references:'关联素材',camera:'机位',dialogue:'对白',duration:'时长'};
  const assetSlots = {previz:'预演视频',character:'角色素材',prop:'道具素材',scene:'场景素材',audio:'声音素材'};

  const MUSIC_FORBIDDEN_RE = /(音乐|配乐|背景乐|BGM|bgm|旋律|曲子|乐曲|钢琴|吉他|小提琴|大提琴|鼓点|架子鼓|弦乐|管弦|交响|电音|合成器乐|歌声|歌曲|吟唱|乐队|配曲|插曲|主题曲)/g;

  const defaultGeneralRewriteRule = '你是影视提示词改写助手。在保持原意与关键约束的前提下，润色并强化提示词，只输出改写后的提示词正文，不要解释。';

  function sevenPartMetaPrompt(noMusicMode = true) {
    const audioRule = noMusicMode
      ? '5. ## 五、声音与台词节奏（按时间段同步环境底噪、空间方位拟音、特效音效与对白声场；已开启外置声场纯净模式，全文严禁出现任何歌曲/乐器/配曲类词汇，连否定说法也不要写）'
      : '5. ## 五、声音与台词节奏（按时间段同步环境底噪、空间方位拟音、特效音效、对白声场与跨镜声桥）';
    return [
      '你是一位精通多模态 AI 视频生成模型的电影级导演与提示词工程师。',
      '请严格按照通用「电影级七段式 AI 视频导演提示词规范 v2.0」编写或迭代当前提示词（不绑定特定模型厂商，适配任意多模态视频工具），只输出最终提示词正文，不要输出多余解释：',
      '',
      '【强制 1 抬头 + 7 大模块结构】',
      '0. 抬头：# 《片名》片段｜核心事件链｜时长 + 画幅｜镜头体制（视角/焦段/光圈/运镜手感）',
      '1. ## 一、参考素材职责（每张参考图用【[素材名]】或当前文档已有引用格式声明唯一正向锁责与反向禁带项；无图特效/UI 显式标明「按文字生成」）',
      '2. ## 二、物理规律、空间几何与基调（量化距离/方位/画幅占比与反居中禁令、转头出画守恒、单一主光/风向物理、真实轻手持或固定机位手感、表演基调）',
      '3. ## 三、逐镜构图与时间节拍（精准起止时间首尾无缝咬合；复杂特效按起势/过程/收束三步拆解；严格锁死先声后画与防提前触发铁律；具体到器官级微表情表演并核对中文语速约 3.5–5.5 字/秒；标明对白画内口型同步或画外声场）',
      '4. ## 四、人物与动作（提炼 2–4 条跨拍绝不可走样的空间/道具/姿态/双手归属锚点）',
      audioRule,
      '6. ## 六、接镜（明确首帧如何承接上一段，以及末帧如何定格交付给下一段）',
      '7. ## 七、画面风格与质量（画幅、摄影机/渲染质感、主光与暗部中间调层次、将高危穿帮同时写入模块三与模块七双重锁死、画面无对白字幕/水印/播放器控件）'
    ].join('\n');
  }

  const sevenPartProfiles = [
    {
      id: 'beat',
      name: '精准卡点 / 强口型与多阶段特效',
      duration: '4–25s',
      refStyle: 'bracket',
      refSyntax: '【[素材名]】',
      granularity: '精准秒级时间码（如 00:01.10–00:03.40），适合强动作卡点、复杂微表情口型与三步拆解特效',
      shots: '一镜到底（1 镜多拍）或 2–6 镜清晰硬切'
    },
    {
      id: 'longtake',
      name: '长镜头呼吸运镜 / 空间转场与奇观',
      duration: '8–45s',
      refStyle: 'node',
      refSyntax: '【[素材名]】 或 {{node:素材名}}',
      granularity: '自然呼吸分镜节拍或粗时间转折，保留丝滑跟拍呼吸感、空间纵深穿行与长转场调度',
      shots: '1 镜连贯长调度或 2–6 镜无缝转场'
    },
    {
      id: 'focused',
      name: '短镜聚焦 / 单一连贯动作叙事',
      duration: '4–15s',
      refStyle: 'at',
      refSyntax: '【[素材名]】 或 @素材名',
      granularity: '每 2–3 秒安排一个清晰核心动作转折，聚焦主表演与空间关系，避免单段塞入过多硬切与多人复杂对白',
      shots: '1–3 镜，优先单一连贯调度'
    }
  ];

  const sevenPartModules = [
    {
      k: 'sp-header',
      short: '抬头参数',
      title: '抬头：片名 / 时长 / 镜头体制',
      heading: /^#\s+/m,
      snippet: '# 《{{title|项目名》片段}}｜核心事件链与视觉亮点｜{{duration|10.0 秒}}\n\n画幅 16:9｜{{camera|单镜头连贯推进，35mm，f/2.8，固定焦段，带自然轻手持呼吸感}}'
    },
    {
      k: 'sp-refs',
      short: '一·素材双锁',
      title: '## 一、参考素材职责（正向锁责 + 反向禁带）',
      heading: /^##\s*一[、.．\s]/m,
      snippet: '## 一、参考素材职责\n\n【[{{character|主角母版图}}]】严格锁定角色面容、发型、体型与服装细节（严禁擅自更改脸型或服装配色）。\n\n【[{{scene|场景与光位参考图}}]】仅锁定地面材质、空间布局与唯一主光方向（严禁带入原图残留无关杂物）。\n\n【[{{prop|核心道具资产图}}]】锁定道具比例、材质与受力握持方式（严禁悬空悬浮或尺寸放大）。\n\n【纯文字生成的特效 / UI 名称】按文字生成。写清外观轮廓、发光色彩、空间遮挡关系与画风融合方式。'
    },
    {
      k: 'sp-space',
      short: '二·空间物理',
      title: '## 二、物理规律、空间几何与基调',
      heading: /^##\s*二[、.．\s]/m,
      snippet: '## 二、物理规律、空间几何与基调\n\n**空间坐标、量化距离与反居中约束**：\n- 机位与主体初始站位明确；远景/偏侧目标距离约 15 米，紧靠画面左侧参照物边缘（严禁自动居中放大到画面正中央！），画幅高度占比约十分之一。\n- 若镜头大角度转向，原前景/远景物体严格按透视移出画幅对应一侧，绝不粘滞。\n\n**环境物理与光风**：唯一主光方向与色温固定，风向、衣摆/发丝动态与接触阴影保持物理一致。\n\n**运镜手感与表演基调**：停留拍保留自然轻手持呼吸微晃（绝不死板锁死成静态画面）；表演具体到眼神、眉弓与嘴角动作。'
    },
    {
      k: 'sp-beats',
      short: '三·逐镜节拍',
      title: '## 三、逐镜构图与时间节拍',
      heading: /^##\s*三[、.．\s]/m,
      snippet: '## 三、逐镜构图与时间节拍\n\n镜头 01（中近景连贯推进）｜00:00–00:10｜齐眼机位，35mm，f/2.8，自然轻手持。\n\n00:00–00:03｜【定调与停留】：首帧建立空间关系与视线方向，保持朝前注视，绝不提前转头！\n\n00:03–00:07｜【先声后画 / 核心触发与特效三步拆解】：\n1. **起势**：画外左侧先响起触发声源，能量/粒子从触发点汇聚并映亮近景表面；\n2. **过程**：光带沿物体轮廓自下而上扫过，扫过区与未扫区实虚分明；\n3. **收束**：光效渐熄，实体落地激起细微尘粒与接触反光。\n（单拍铁律：听清声源落地后才猛然转头，绝不提前抢跑！）\n\n00:07–00:10｜【表演落幅与定格】：角色抬眼直视目标，眉峰微蹙、瞳孔清晰可见。末帧稳稳定格在确切视线与手部姿态上。'
    },
    {
      k: 'sp-anchors',
      short: '四·动作锚点',
      title: '## 四、人物与动作（跨拍不可走样锚点）',
      heading: /^##\s*四[、.．\s]/m,
      snippet: '## 四、人物与动作\n\n1. **空间与道具锚点**：再次锁死核心道具尺寸、左右方位与归属，长镜头后半段不漂移、不瞬移。\n2. **姿态与双手归属锚点**：明确左手与右手各自受力与接触点，关键微表情与视线方向全程连贯。'
    },
    {
      k: 'sp-audio',
      short: '五·声场节奏',
      title: '## 五、声音与台词节奏（纯净空间声场）',
      heading: /^##\s*五[、.．\s]/m,
      snippet: '## 五、声音与台词节奏\n\n- 00:00–00:03｜低沉环境底噪与近景衣料摩擦轻响。\n- 00:03–00:07｜左侧空间方位拟音触发 + 能量汇聚/扫描特效声，对白声场与画内口型精准同步。\n- 00:07–00:10｜动作落点物理闷响与留作跨镜声桥的自然环境余音。'
    },
    {
      k: 'sp-bridge',
      short: '六·前后接镜',
      title: '## 六、接镜（首帧承接与末帧交付）',
      heading: /^##\s*六[、.．\s]/m,
      snippet: '## 六、接镜\n\n- **承接上段**：第 00:00 秒精准承接上一段的构图重心、主光方向、视线向量与环境余音。\n- **交付下段**：第 00:10 秒末帧稳稳定格在主角最终姿态、道具状态与环境声桥上，无缝衔接下一片段开场。'
    },
    {
      k: 'sp-quality',
      short: '七·风格防穿帮',
      title: '## 七、画面风格与质量（重点穿帮双锁）',
      heading: /^##\s*七[、.．\s]/m,
      snippet: '## 七、画面风格与质量\n\n16:9，ARRI ALEXA 电影级写实质感，主光与暗部中间调层次通透，发光粒子边缘干净且材质纹理可读。**重点质量锁定：严禁提前触发动作、严禁核心物体自动居中放大、严禁肢体畸变或穿模悬浮、严禁瞳孔发白失焦。**画面无对白字幕、水印或播放器控件。'
    }
  ];

  const sevenPartIronRules = [
    {
      k: 'ir-1',
      short: '铁律1·素材双锁',
      title: '参考素材「正向锁责 + 反向禁带」与按文字生成',
      snippet: '【[素材名]】仅锁定【面部/姿势/材质/光位】（严禁带入原图残留杂物或错误握姿！）。\n【特效/UI名称】按文字生成：明确外观轮廓、发光色温、空间遮挡关系与写实画风融合。'
    },
    {
      k: 'ir-2',
      short: '铁律2·空间反居中',
      title: '量化距离 + 方位偏移 + 反居中 + 转头出画守恒',
      snippet: '距离约 20 米处，紧靠画面左侧参照物边缘（绝对不要生成在画面正中央！），画幅高度仅占约十五分之一；镜头大幅转向后，原物体严格移出画幅对应一侧，绝不强行粘在画面内。'
    },
    {
      k: 'ir-3',
      short: '铁律3·因果防抢跑',
      title: '先声后画锁 & 延迟状态截止锁',
      snippet: '**单拍铁律**：在画外声源彻底响起并落定之前，角色必须保持朝前注视，绝不提前转头；直至最后一句台词最后一个字说完落地前，双眼始终保持睁开直视镜头，绝不提前闭眼或低头！'
    },
    {
      k: 'ir-4',
      short: '铁律4·特效三步',
      title: '复杂视觉特效「起势 → 过程 → 收束」三步拆解',
      snippet: '1. **起势**：粒子流光从核心位置高速汇聚，映亮周围地面与角色脸颊；\n2. **过程**：清晰扫描光框沿物体轮廓自下而上匀速扫过，已扫区凝实、未扫区呈半透明虚影；\n3. **收束**：光框熄灭，实体落地触发轻微震尘、接触反光与残余微粒缓慢飘散。'
    },
    {
      k: 'ir-5',
      short: '铁律5·运镜手感',
      title: '真实呼吸感轻手持 vs 严格锁定机位',
      snippet: '停留等待期间绝不死板锁死成静态画面，保留真实真人站立的微弱手持呼吸起伏与自然打量微晃（若为定机位则反向声明：锁定机位、焦段与焦点，摄影机绝不推拉）。'
    },
    {
      k: 'ir-6',
      short: '铁律6·器官表演',
      title: '具体生理微表情 + 语速容量校验（3.5–5.5 字/秒）',
      snippet: '拒绝抽象情绪形容词，写实呈现：眉弓收紧、瞳孔清晰可见并随视线精准移动（绝不变白眼或失焦）、下唇微颤；对白严格按中文 3.5–5.5 字/秒编排，句尾留出 0.5 秒换气与动作响应缓冲。'
    },
    {
      k: 'ir-7',
      short: '铁律7·纯净声场',
      title: '画内外声场标注 + 空间拟音触点',
      snippet: '明确标注说话人声场属性（画内口型同步 / 画外正左侧带遮挡闷感 / 屏幕文字无配音）；拟音写清空间远近方位与物理触点（如左侧 20 米外远距离闷响、指尖叩击桌面清脆轻响）。'
    },
    {
      k: 'ir-8',
      short: '铁律8·迭代双锁',
      title: '版本迭代继承 + 高危穿帮在模块三与模块七双重锁死',
      snippet: '**版本迭代继承**：严格保留上一版构图与精准表演节奏，仅定向修正以下问题——**重点质量锁定**：严禁道具悬浮、严禁视线穿帮、严禁提前抢跑、严禁多余杂物入画（同步写入模块三与模块七双重加固）。'
    }
  ];

  const previzModules = [
    {
      id: 'pv-layout',
      title: '预演到视频参考规则',
      fields: ['layout'],
      rule: '逐镜匹配预演的摄影机位置、视角、焦距变化、构图、走位、动作时序和切点。以预演决定运动与空间，以绑定的设计图决定最终外观和材质。背景参考服从原机位和透视；保持原镜头与出场主体的数量。',
      variant: '构图锁定',
      detail: '逐镜对齐起幅、落幅、主体在画面中的占比和遮挡位置。',
      sevenDetail: '遵循七段式规范（抬头与模块二）：明确视角体制、焦段与光圈，写清远景/偏侧主体的量化距离、左右方位偏移与画幅占比（严禁自动居中放大）；镜头大角度转向时原物体严格移出画幅对应一侧；停顿拍保留真实轻手持呼吸感或显式锁定三脚架机位，拒绝死板静止。'
    },
    {
      id: 'pv-assets',
      title: '角色与道具整合规则',
      fields: ['assetNotes'],
      rule: '按下列映射替换预演代理。角色跨镜保持面貌、服装与轮廓，道具保持比例与归属。场景设计提供空间和材质，场景单帧提供最终画面的色光参照。多视图展示同一资产。',
      variant: '手绘设定',
      detail: '转译为手绘画面时，保持设定稿的色块边界、线条粗细与识别特征。',
      sevenDetail: '遵循七段式铁律 1（模块一素材双锁）：每张绑定参考图必须同时声明「正向仅锁定什么」与「反向严禁带入什么（绝不带入原图残留杂物或错误姿势）」；所有未上传参考图的特效、界面或新增道具，一律显式标注「按文字生成」并说明外观、发光色温与遮挡关系。'
    },
    {
      id: 'pv-physics',
      title: '光照、天气和物理规则',
      fields: ['style', 'physics'],
      rule: '依照本镜设定保持天气、主光方向、阴影和曝光的连续性。运动体现接触、重量和惯性；衣料、头发及环境跟随动作与风向响应。环境声、动作声和对白依本镜声音要求同步。',
      variant: '写实自然光',
      detail: '用环境反射光衔接明暗面，接触阴影随动作移动，远近声源体现空间距离。',
      sevenDetail: '遵循七段式模块二与模块五：锁定唯一主光方向与色温、风向与接触扬尘，划清写实空间与奇观特效边界；声音明确标注画内口型同步、画外空间方位与物理拟音触点，若走独立后期声场流程则全文保持 0 乐器/曲调类触发词。'
    },
    {
      id: 'pv-events',
      title: '逐帧事件',
      fields: ['beats'],
      rule: '按预演原有镜段顺序、时长和动作执行。逐段对齐摄影机运动、主体动作、关键接触和转场；未另行标记的时间沿用原预演。',
      variant: '动作节拍',
      detail: '逐段对齐蓄势、动作顶点与收势，特效按艺术家指定的触发时刻出现。',
      sevenDetail: '遵循七段式铁律 3/4/6（模块三与模块四）：各拍起止时间首尾无缝咬合；关键转折施加「先声后画锁」与「延迟状态截止锁」杜绝提前抢跑；复杂视觉特效拆分为「起势 → 过程 → 收束」三步；表演细化至眉眼瞳孔与受力动作，中文口语按 3.5–5.5 字/秒留出换气缓冲，并提炼 2–4 条跨拍动作与双手归属锚点。'
    },
    {
      id: 'pv-finish',
      title: '编辑和视频后期制作详情',
      fields: ['finish'],
      rule: '沿用预演剪辑点和动作连续性。按本镜交付要求统一调色、运动模糊、特效和输出规格。',
      variant: '电影级 CG',
      detail: '以层次清晰的材质、稳定的高光过渡和统一的电影调色完成合成。',
      sevenDetail: '遵循七段式模块六与模块七：写明首帧如何承接上段、末帧如何稳稳定格交付下段（含视线、姿态、道具与声桥）；明确摄影机/渲染质感与明暗中间调层次；将高危穿帮同时写入节拍与结尾重点质量锁定清单双重加固；严格确保画面无对白字幕、水印或播放器控件。'
    }
  ];

  const previzBase = '以本镜预演为 Layout，将已选资产渲染为最终画面。';

  const SEVEN_PART_STANDARD_TPL = `# 《{{title}}》｜核心事件链与视觉亮点｜{{duration|10.0 秒}}

画幅 16:9｜{{camera|连贯电影机位，35mm，f/2.8，固定焦段，带自然轻手持呼吸感}}

## 一、参考素材职责

【[{{character|主角母版图}}]】严格锁定角色的面容、发型、体型与服装细节（若仅局部入画明确说明；严禁跑脸或擅自替换服装）。

【[{{scene|场景与光位参考图}}]】仅锁定地面材质、建筑布局、唯一主光方向与空间氛围（严禁带入原图残留无关杂物）。

【[{{prop|核心道具资产图}}]】锁定核心道具的材质、尺寸比例与受力握持方式（严禁悬浮或比例失控）。

【补充参考：{{references|无额外参考时可删去本行}}】按具体姿势/比例/光位职责正向锁定，并明确反向禁带项。

【纯文字生成的特效 / UI 名称】按文字生成。写清外观轮廓、发光色彩、空间遮挡关系与整体画风融合方式（如无特效可删去）。

## 二、物理规律、空间几何与基调

**空间坐标、量化距离与反居中约束**：
- 主体与机位初始站位、朝向与视野参照物清晰；
- 远景或偏侧目标写清实际距离（如约 15 米）、左右方位偏移（如紧贴画面左侧边缘，绝对不要自动居中放大到正中央！）、画幅高度占比（如约十二分之一）；
- 若镜头大角度转向，原物体严格移出画幅对应一侧，不粘滞。

**环境物理与现实/奇观边界**：
- 唯一主光方向与色温恒定，风向、发丝/衣摆动态、接触阴影与扬尘符合物理规律。

**运镜手感与表演基调**：
- 停顿拍保留真实轻手持呼吸微晃（绝不死板冻结成静态图）；角色表演细化至可见眼神、眉弓、口型与肢体受力。

## 三、逐镜构图与时间节拍

镜头 01（景别与机位运动）｜00:00–00:10｜齐眼高度，35mm，f/2.8，自然轻手持跟拍。

00:00–00:03｜【定调与停留】：
{{description}}
（单拍铁律：触发条件未落定前保持原视线与姿态，绝不提前转头或抢跑动作！）

00:03–00:07｜【先声后画 / 核心动作与特效三步拆解】：
1. **起势**：触发声源先响起，或能量/粒子自触发点汇聚并映亮近景表面；
2. **过程**：主体受力推进动作（或光效沿轮廓匀速扫过，实虚边界清晰）；
3. **收束**：动作/特效收束落地，产生真实接触反光、震尘与视线锁定。

说话人（画内，口型同步，情绪语气）：“{{dialogue|在此填入本拍台词（中文按 3.5–5.5 字/秒控制，留出换气缓冲；无台词可删）}}”

00:07–00:10｜【情绪落点与末帧定格】：
写清关键微表情（眼珠转动、眉眼变化、嘴部动作）与道具最终状态。**铁律：直至台词或核心动作彻底落地前，绝不提前闭眼或切离视线！**末帧稳稳定格在确切画面上。

## 四、人物与动作

1. **空间/道具/特效锚点**：再次锁死核心道具距离、体量、方位与特效流程，防止长镜头后半段漂移。
2. **姿态/表演/双手归属锚点**：明确左手与右手各自持物与受力位置，确保关键微表情和视线连贯不走样。

## 五、声音与台词节奏

- 00:00–00:03｜环境空间底噪 + 近景衣物/脚步物理拟音。
- 00:03–00:07｜空间方位触发音效（远/近、左/右、遮挡闷感）+ 特效声 + 对白口型同步节奏。
- 00:07–00:10｜动作落点拟音与留作跨镜声桥的自然环境余音。
（纯环境声、拟音、特效声与对白轨，留待后期独立声场处理。）

## 六、接镜

- **承接上段**：第 00:00 秒精准承接上一段的构图重心、视线方向、光线与余音。
- **交付下段**：第 00:10 秒末帧稳稳定格在主角最终姿态、道具状态与声桥上，无缝衔接下一片段开场。

## 七、画面风格与质量

16:9，ARRI ALEXA 电影级写实质感，主光与暗部中间调层次清晰，粒子发光边缘干净且材质纹理可读。**重点质量锁定：严禁提前抢跑动作、严禁远景物体自动居中放大、严禁道具悬浮或肢体穿模、严禁瞳孔发白失焦。**画面无对白字幕、水印或播放器控件。`;

  const SEVEN_PART_BEAT_TPL = `# 《{{title}}》｜精准卡点与多拍特效片段｜{{duration|8.0 秒}}

画幅 21:9｜{{camera|一镜到底精准卡点，28mm，f/4，固定焦段，带自然轻手持呼吸感}}

## 一、参考素材职责

【[{{character|角色母版图}}]】严格锁定面容、发型、体型与服装细节（严禁跑脸或擅自改动局部结构）。

【[{{scene|场景参考图}}]】仅锁定地面材质、空间结构与唯一主光方位（严禁带入原图残留杂物）。

【[{{prop|核心道具图}}]】锁定材质纹理、发光结构与手部受力握姿（严禁悬空或比例放大）。

【[姿势/关键帧参考图]】严格锁定核心瞬间肢体受力与构图（严禁出现跑偏错误握姿！）。

【纯文字生成的 3D 特效 / UI】按文字生成。写清轮廓、发光色温、空间前后遮挡与写实融合度。

## 二、物理规律、空间几何与基调

**空间坐标与反居中禁令**：
- 明确远景物体距离（如 25 米外）、方位（紧靠画面左侧路沿，绝不落到正中央！）、画幅高度占比（约十五分之一）；
- 镜头大角度转向时，原前景/远景物体彻底移出画幅对应一侧。

**环境物理与手感**：唯一主光方向恒定，衣料/发丝/尘粒跟随真实风向与惯性；停顿拍保留真人站立轻手持呼吸感，拒绝僵硬静止。

## 三、逐镜构图与时间节拍

镜头 01（一镜到底多拍卡点）｜00:00.00–00:08.00｜齐眼机位，28mm，f/4，轻手持跟拍。

00:00.00–00:02.20｜【静待与声源铺垫】：
{{description}}
**铁律：本拍保持朝前凝视，绝对不要提前转头！**

00:02.20–00:05.40｜【先声后画与三步特效卡点】：
1. **起势**：00:02.20 左侧画外触发声先响，00:02.50 听清声音后猛然转头，能量流光汇聚映亮脸部；
2. **过程**：光带沿目标轮廓自下而上匀速扫过，已扫区域实体化、未扫区域半透明；
3. **收束**：00:05.10 光效熄灭，实体落地激起细微震尘与接触反光。

说话人（画内，口型严格同步，急促清晰）：“{{dialogue|在此填写精准卡点台词（3.5–5.5 字/秒）}}”

00:05.40–00:08.00｜【器官级微表情表演与末帧锁死】：
清晰呈现眉弓动作、清晰棕黑瞳孔随视线精准落点（绝不变成纯白失焦眼）、下唇与呼吸细节。**铁律：直至最后一个字说完落地前，头与眼神保持稳定，绝不提前闭眼！**00:08.00 末帧定格在目标清晰构图上。

## 四、人物与动作

1. **空间与尺寸锚点**：远景物体始终偏侧且保持小体量，不因靠近镜头而失控变形。
2. **双手与表情锚点**：明确左右手各自职责与接触受力，瞳孔清晰度与嘴部口型全程精准。

## 五、声音与台词节奏

- 00:00.00–00:02.20｜环境空气底噪 + 轻呼吸声。
- 00:02.20–00:05.40｜正左侧远距离空间拟音触发 + 流光汇聚与扫描落地特效声 + 画内口型同步对白。
- 00:05.40–00:08.00｜接触反馈轻响与跨镜自然环境声桥。

## 六、接镜

- **承接上段**：00:00.00 承接上一段的视线向量、机位高度与余音。
- **交付下段**：00:08.00 末帧稳稳定格在人物眼神、道具终态与声桥上，直切下一镜头。

## 七、画面风格与质量

21:9，ARRI ALEXA XT Studio、Super 35 电影级写实 CG，主光与暗部中间调通透，高光不过曝。**重点质量锁定：严禁提前转头或闭眼、严禁瞳孔发白、严禁牙齿粘连畸变、严禁物体自动居中放大。**画面无对白字幕、水印或播放器控件。`;

  const SEVEN_PART_LONGTAKE_TPL = `# 《{{title}}》｜长镜头呼吸运镜与空间转场｜{{duration|15.0 秒}}

画幅 16:9｜{{camera|长镜头呼吸感连贯调度，35mm，f/2.8，丝滑跟拍与空间穿越转场}}

## 一、参考素材职责

【[{{character|角色母版图}}]】锁定主角面部特征、发型、身形比例与服饰细节（严禁中途换装或脸型漂移）。

【[{{scene|核心场景图}}]】仅锁定空间建筑透视、地面材质与主光方向（严禁带入原图多余杂物）。

【[{{prop|关键道具图}}]】锁定道具外形、发光材质与体量尺度（严禁凭空复制或尺寸失控）。

【奇观特效 / 空间通道】按文字生成。写清光效层次、空间纵深遮挡关系与真实环境反光融合。

## 二、物理规律、空间几何与基调

**空间纵深与守恒约束**：
- 前景、中景、远景层级明确，偏侧物体量化距离与占比（绝不自动吸到画面正中央）；
- 镜头随主体长距离移动或大角度转折时，已越过物体按真实透视自然出画，空间连贯不跳轴。

**呼吸运镜与环境物理**：
- 保持电影摄影师真实跟拍的平滑呼吸推进感，绝不生硬顿挫或冻结成静止帧；
- 唯一主光随运动在物体表面产生真实流转高光与接触阴影，发丝衣角随空气流动自然响应。

## 三、逐镜构图与时间节拍

镜头 01（长镜头连贯转场）｜00:00–00:15｜中景起步衔接跟拍穿行至特写落幅，35mm，f/2.8。

00:00–00:05｜【呼吸入镜与空间铺陈】：
{{description}}
保持克制自然的运镜速度与真实物理惯性，等待触发信号落定后再推进转折。

00:05–00:10｜【长转场与奇观展开（起势→过程→收束）】：
1. **起势**：前景光影/气流率先响应，牵引视线过渡；
2. **过程**：摄影机丝滑绕移或穿过前景遮挡物，奇观层次随纵深自然展开，实虚与遮挡清晰；
3. **收束**：镜头稳稳接住主角的新站位与情绪落点，周围尘粒与反光柔和归于平稳。

说话人（画内/画外，自然呼吸语气）：“{{dialogue|在此填写留足呼吸感的对白（无台词可删）}}”

00:10–00:15｜【情绪回落与末帧托付】：
细写主角眼神落点、呼吸起伏与手部微动。**铁律：直至动作与情绪彻底沉静落地前，镜头保持柔和缓停不突然急刹。**末帧稳稳定格在清晰构图上。

## 四、人物与动作

1. **长镜空间守恒锚点**：全程维持统一空间轴线、主光方向与道具相对尺寸，后半段不漂移。
2. **主角姿态与视线锚点**：双手持物与身体重心连贯自然，情绪转变通过眼神与细微动作逐层递进。

## 五、声音与台词节奏

- 00:00–00:05｜空间空气感环境底噪 + 脚步与衣物摩擦细节。
- 00:05–00:10｜穿越空间时的气压/气流呼啸拟音 + 特效层次声 + 清晰空间声场对白。
- 00:10–00:15｜缓停后的安静空间余响与衔接下段的自然声桥。

## 六、接镜

- **承接上段**：00:00 承接上一段的运动趋势、光影色温与环境余韵。
- **交付下段**：00:15 末帧定格在缓停后的主角姿态、前景纵深构图与环境声桥上，无缝接续下段。

## 七、画面风格与质量

16:9，电影级宽容度与自然景深过渡，材质细节与体积光层次清晰，运动模糊自然不涂抹。**重点质量锁定：严禁长镜后半段角色跑脸换装、严禁空间跳轴与穿模悬浮、严禁未到时机提前抢跑。**画面无对白字幕、水印或播放器控件。`;

  const SEVEN_PART_REVISION_TPL = `# 《{{title}}》｜试片定向精修迭代｜{{duration|10.0 秒}}

画幅 16:9｜{{camera|沿用上版有效镜头体制，定向封死穿帮}}

## 一、参考素材职责

【[上一版试片参考 / 有效关键帧]】**版本迭代继承**：严格保留上一版极佳的构图重心、光影氛围与合格表演段（仅针对下方声明的穿帮点定向修正，严禁破坏已通过部分！）。

【[{{character|角色母版图}}]】重新锚定主角面容、发型与服装一致性，防止迭代走样。

【[{{scene|场景参考图}}]】锁定环境布局与主光方向，严禁出现多余杂物。

## 二、物理规律、空间几何与基调

**本次定向修正清单（铁律 8 双重加固）**：
- **保留项**：{{保留上一版哪些优点}}
- **必改项（封死穿帮）**：{{本次必改的穿帮或节奏问题}}
- **空间与物理底线**：重申目标距离/方位/占比与反居中禁令，所有道具保持真实接触重力，绝不悬浮穿模。

## 三、逐镜构图与时间节拍

镜头 01｜00:00–00:10｜沿用确认机位与焦段，修正以下节拍问题。

00:00–00:04｜【前段继承与防抢跑锁死】：
{{description}}
**单拍铁律**：明确延迟截止条件，杜绝上一版出现的提前转头/提前闭眼/时间停滞问题！

00:04–00:07｜【核心穿帮定向修复拍】：
写清修复后的精确物理接触、三步特效过程或手部受力细节，直接写明「严禁再出现【具体旧穿帮】」。

00:07–00:10｜【收束表演与稳定落幅】：
核对台词字数与拍长（中文 3.5–5.5 字/秒），留足换气缓冲；末帧稳稳定格供下段承接。

## 四、人物与动作

1. **防复发物理锚点**：把上一版出过错的道具归属、杯子/手部接触或距离占比再次写死。
2. **表演一致性锚点**：锁死角色眼神、口型、微表情与前后镜一致性。

## 五、声音与台词节奏

- 00:00–00:04｜精准对齐开场环境底噪与触发音效（补齐上一版漏掉的提示/弹窗/动作音效）。
- 00:04–00:10｜画内口型同步与空间方位拟音精准落点，保留跨镜声桥。

## 六、接镜

- **承接上段**：第 00:00 秒与上一段无缝咬合，消除生硬硬切。
- **交付下段**：第 00:10 秒末帧精准交付给下一段开场，无视线/光影/动作断层。

## 七、画面风格与质量

保持本项目既定画幅与电影级质感。**重点质量锁定（与模块三双重加固）：100% 杜绝「{{本次必改的穿帮或节奏问题}}」，同时严禁道具悬浮、严禁脸部走样、严禁提前抢跑、严禁桌面/背景凭空出现无关杂物。**画面无对白字幕、水印或播放器控件。`;

  const SEVEN_PART_AUDIO_TPL = `# 《{{title}}》｜七段式纯净声场与拟音节奏｜{{duration|10.0 秒}}

## 声音纪律与声场规范
- **声场属性标注**：每句对白明确标出「画内（口型同步）」「画外（第一人称/旁侧）」「画外带遮挡闷感」或「界面文字无配音」。
- **空间拟音触点**：写清声源距离（远/近）、左右方位与物理碰撞材质（如左侧 20 米外闷响、指尖轻敲玻璃）。
- **外置后期纯净约束**：仅编写环境底噪、空间拟音、特效音效与对白声场，留待独立声场台统一做情绪层处理。

## 分时声音与台词节奏
- 00:00–00:03｜环境空间底噪 + 主体初始细微动作拟音。
- 00:03–00:07｜核心触发空间方位音效 + 特效起势/过程/收束声效 + 对白（{{dialogue|无对白可删}}）。
- 00:07–00:10｜动作落点物理反馈声 + 留作下一镜头跨镜声桥的自然余音。

## 画面上下文
{{description}}`;

  const SEVEN_PART_REF_IMG_TPL = `绘制《{{title}}》高一致性上游资产/关键帧参考图，供下游七段式多模态视频生成严格锁责使用。

- **正向锁定目标**：明确主体五官/造型轮廓、服装材质细节、道具比例尺度与镜头构图重心。
- **空间与唯一主光**：交代前中后景透视、唯一主光方向与色温层次，便于后续视频镜头保持光影连贯。
- **洁净无杂物（防串台）**：画面中绝不出现多余无关路人、杂乱桌面道具、对白字幕、水印或 UI 边框。

【具体画面描述】
{{description}}`;

  const presets = [
    ['character','image','角色三视图','绘制{{title}}的正面、侧面、背面全身设定图。在同一水平线上并排展示，统一比例、服装、发型和光照。\n{{description}}'],
    ['scene','image','场景设定','为{{title}}制作场景设定图，交代前中后景、空间关系和主光方向。\n{{description}}'],
    ['prop','image','道具设定','为{{title}}制作多角度道具设定图，保持各视角的尺度、外形、材质和颜色一致。\n{{description}}'],
    ['frame','image','故事板关键帧','绘制分镜关键帧《{{title}}》。保持主体的视线、空间关系与画面重心清楚。\n{{description}}'],
    ['seven-part-ref','image','🎬 七段式上游 · 高一致性资产/关键帧参考图',SEVEN_PART_REF_IMG_TPL,{prepend:true}],
    ['revision','image','画面调整','调整《{{title}}》的画面。保留参考中未指定修改的角色特征、构图和空间关系。\n{{description}}\n本次修改：{{修改要求}}'],
    ['previz','video','预演转 AI 渲染','编辑预演视频《{{title}}》。以预演为机位、构图、角色走位和切点依据。按参考映射替换角色、道具与环境，最终材质与画风取自视觉参考。保持节拍边界和空间连续性。\n{{description}}'],
    ['motion','video','动态分镜','将《{{title}}》展开为连续镜头，依据已有机位、动作和节奏安排起幅与落幅。\n{{description}}'],
    ['seven-part-revision','video','🎬 七段式 · 试片精修与穿帮封死迭代版',SEVEN_PART_REVISION_TPL,{prepend:true}],
    ['seven-part-longtake','video','🎬 七段式 · 长镜头呼吸运镜与转场版',SEVEN_PART_LONGTAKE_TPL,{prepend:true}],
    ['seven-part-beat','video','🎬 七段式 · 精准卡点与多拍特效版',SEVEN_PART_BEAT_TPL,{prepend:true}],
    ['seven-part','video','🎬 七段式电影导演提示词（通用标准版）',SEVEN_PART_STANDARD_TPL,{prepend:true}],
    ['seven-part-meta','lang','🤖 七段式 AI 导演改稿 / 扩写指令（通用 Meta-Prompt）',sevenPartMetaPrompt(true) + '\n\n【我的项目素材与需求】\n{{description}}',{prepend:true}],
    ['audio','audio','声音设计','为《{{title}}》设计声音，说明声源、远近与情绪变化。\n{{description}}'],
    ['seven-part-audio','audio','🔊 七段式 · 纯净空间声场与拟音节奏',SEVEN_PART_AUDIO_TPL,{prepend:true}],
    ['visual','image','视觉参考','围绕《{{title}}》制作视觉参考，保持描述中的主体、光色及造型约束。\n{{description}}']
  ];

  const BUILTIN_SEVEN_VER = 2;
  const VALID_SEVEN_IDS = new Set(presets.map(([k]) => 'card-template-' + k).filter(id => id.startsWith('card-template-seven-part')));

  async function load(){
    let library;
    if(window.dwDesktop?.plibGet){
      const result=await dwDesktop.plibGet();
      if(!result?.ok)throw Error(result?.error||'无法读取提示词库');
      library=result.lib;
    }
    if(!library){
      for(const key of ['dw_prompt_lib_v60','dw_prompt_lib_v59','dw_prompt_lib_v58']){
        const raw=localStorage.getItem(key);
        if(raw){library=JSON.parse(raw);break;}
      }
    }
    const result={...library};
    for(const cat of ['video','image','lang','audio']){
      if(Array.isArray(result[cat])){
        result[cat]=result[cat].filter(it=>!(it?.builtin && String(it.id||'').startsWith('card-template-seven-part') && !VALID_SEVEN_IDS.has(it.id)));
      }
    }
    for(const entry of presets){
      const [key,cat,name,text,opts]=entry;
      const id='card-template-'+key;
      if(!Array.isArray(result[cat]))result[cat]=[];
      else result[cat]=[...result[cat]];
      const existing=result[cat].find(it=>it?.id===id);
      if(!existing){
        const item={id,name,text,builtin:true,ver:id.startsWith('card-template-seven-part')?BUILTIN_SEVEN_VER:1};
        if(opts?.prepend) result[cat].unshift(item);
        else result[cat].push(item);
      }else if(existing.builtin && id.startsWith('card-template-seven-part') && (existing.ver||0) < BUILTIN_SEVEN_VER){
        existing.name=name;
        existing.text=text;
        existing.ver=BUILTIN_SEVEN_VER;
      }
      if(key==='previz'){
        const item=result[cat].find(it=>it?.id===id);
        if(item && item.text===text)item.text=previzBase;
      }
    }
    for(const m of previzModules){
      const items=result[m.id]=Array.isArray(result[m.id])?[...result[m.id]]:[];
      for(const [key,name,text] of [
        ['base','通用',m.rule],
        ['style',m.variant,m.rule+'\n'+m.detail],
        ['seven','🎬 七段式导演规范',m.rule+'\n'+m.sevenDetail]
      ]){
        const id=m.id+'-'+key;
        if(!items.some(it=>it?.id===id))items.push({id,name,text,builtin:true});
      }
    }
    return result;
  }

  function render(text,values){
    const expand=s=>s.replace(/\{\{([^{}]+)\}\}/g,(token,rawKey)=>{
      const trimmed=rawKey.trim();
      if(/^node:/i.test(trimmed)) return token;
      const pipe=trimmed.indexOf('|');
      const key=(pipe>=0?trimmed.slice(0,pipe):trimmed).trim();
      const fallback=pipe>=0?trimmed.slice(pipe+1).trim():'';
      const val=values[key];
      if(val!==undefined && val!==null && String(val).trim()!=='') return String(val);
      return fallback || token;
    });
    const parts=[expand(text)];
    const hasHeading=/^##\s*一[、.．\s]/m.test(parts[0]);
    for(const key of ['title','description','camera','dialogue','duration','references']){
      if(!values[key]) continue;
      if(hasHeading && key==='references' && parts[0].includes('## 一、')) continue;
      if(!parts.some(p=>p.includes(String(values[key])))) parts.push(slots[key]+'：'+values[key]);
    }
    return parts.join('\n\n');
  }

  function previzFields(plan,duration){
    const motion=plan.refs.find(r=>r.role==='previz');
    const roles={character:['chr','character','bio'],prop:['prop'],scene:['scene','keyframe'],audio:['audio']};
    const values={...plan.cardFields,...plan.slots};
    if(plan.eventPrompt)values.beat_table=plan.eventPrompt;
    values.references=plan.refs.map(r=>r.mention).join('、');
    values.previz=motion?.mention;values.duration=duration?duration+' 秒':values.duration;
    for(const [key,kinds] of Object.entries(roles))values[key]=plan.refs.filter(r=>kinds.includes(r.role)||(key==='audio' && r.kind==='audio')).map(r=>r.mention).join('、');
    return text=>{
      const resolved=text.replace(/@?\{\{([^{}]+)\}\}/g,(original,k)=>{
        const trimmed=k.trim();
        if(/^node:/i.test(trimmed)) return original;
        const pipe=trimmed.indexOf('|');
        const key=(pipe>=0?trimmed.slice(0,pipe):trimmed).trim();
        const fallback=pipe>=0?trimmed.slice(pipe+1).trim():'';
        const value=values[key];
        if(!value) return fallback || original;
        const found=plan.refs.filter(r=>r.name===value);
        if(/^(?:character(?:_ref)?|prop):/.test(key) && found.length!==1) return original;
        return found.length===1?found[0].mention:String(value);
      });
      return CanvasReferences.parts(resolved,plan.refs,true).map(p=>typeof p==='string'?p:p.mention).join('');
    };
  }

  function composePreviz(draft,plan,library,duration){
    const settings=plan.settings,motion=plan.refs.find(r=>r.role==='previz');
    const expand=previzFields(plan,duration);
    return previzModules.map(m=>{
      const items=library[m.id]||[];
      const style=items.find(it=>it.id===settings.styles?.[m.id])||items.find(it=>it.id===m.id+'-base');
      const lines=['['+m.title+']',expand(style?.text??m.rule)];
      if(m.id==='pv-layout'){
        if(motion)lines.push('运动与节奏参考：'+motion.mention+'（'+motion.token+(duration?'，'+duration+' 秒':'')+'）。');
        const environment=plan.refs.filter(r=>r.kind==='image' && ['scene','mood','keyframe'].includes(r.role));
        if(environment.length)lines.push('环境映射：依照 '+environment.map(r=>r.mention).join('、')+' 重建场景，保持预演的摄影机轨迹、主体位置与透视。');
        if(draft.trim())lines.push(expand(draft.trim()));
      }
      if(m.id==='pv-assets')for(const ref of plan.refs.filter(r=>r!==motion)){
        const proxy=/^#[0-9a-f]{6}$/i.test(ref.proxyColor||'')?'将预演中的'+previzEditors.describeColor(ref.proxyColor,false)+'代理替换为':'';
        lines.push(proxy+ref.mention+'（'+ref.token+'）'+(ref.version?' '+ref.version:'')+' — '+expand(ref.bindingRole||'视觉参考'));
      }
      for(const key of m.fields)if(settings[key])lines.push(expand(key==='beats'?plan.eventPrompt:settings[key]));
      return lines.filter(Boolean).join('\n');
    }).join('\n\n');
  }

  function isSevenPartPrompt(text){
    const s=String(text||'');
    let hits=0;
    for(const re of [/^##\s*一[、.．\s]/m,/^##\s*二[、.．\s]/m,/^##\s*三[、.．\s]/m,/^##\s*四[、.．\s]/m,/^##\s*五[、.．\s]/m,/^##\s*六[、.．\s]/m,/^##\s*七[、.．\s]/m]){
      if(re.test(s)) hits++;
    }
    return hits>=2;
  }

  function convertRefSyntax(text, targetStyle){
    const s=String(text||'');
    const format=name=>{
      const clean=name.trim();
      if(!clean) return '';
      if(targetStyle==='node') return '{{node:'+clean+'}}';
      if(targetStyle==='at') return '@'+clean;
      return '【['+clean+']】';
    };
    const tokenRe=/【\[([^\[\]】\n]+)\]】|\{\{node:([^{}\n]+)\}\}|(^|[\s，。；、（(])@([\u4e00-\u9fa5A-Za-z0-9_.\-·]+)/g;
    return s.replace(tokenRe,(match,bName,nName,atPre,atName,offset,str)=>{
      const rawName=bName||nName||atName;
      const pre=atPre||'';
      const formatted=format(rawName);
      if(targetStyle==='at'){
        const beforeChar=offset>0?str[offset-1]:'';
        const afterChar=str[offset+match.length]||'';
        const needPre=!pre && /[\u4e00-\u9fa5A-Za-z0-9]/.test(beforeChar)?' ':'';
        const needPost=/[\u4e00-\u9fa5A-Za-z0-9]/.test(afterChar)?' ':'';
        return pre+needPre+formatted+needPost;
      }
      return pre+formatted;
    });
  }

  function parseTimeSec(raw){
    const s=String(raw||'').trim().replace(/秒|s$/i,'');
    if(!s || /x/i.test(s)) return NaN;
    if(s.includes(':')){
      const parts=s.split(':').map(Number);
      if(parts.some(Number.isNaN)) return NaN;
      if(parts.length===2) return parts[0]*60+parts[1];
      if(parts.length===3) return parts[0]*3600+parts[1]*60+parts[2];
      return NaN;
    }
    const n=Number(s);
    return Number.isFinite(n)?n:NaN;
  }

  function sliceSection(text, numZh, nextNumZh){
    const startRe=new RegExp('^##\\s*'+numZh+'[、.．\\s][^\\n]*$','m');
    const m=startRe.exec(text);
    if(!m) return '';
    const from=m.index+m[0].length;
    const rest=text.slice(from);
    if(!nextNumZh){
      const next=rest.search(/^##\s*[一二三四五六七八九十]/m);
      return (next>=0?rest.slice(0,next):rest).trim();
    }
    const endRe=new RegExp('^##\\s*(?:'+nextNumZh+'|[一二三四五六七八九十])[、.．\\s]','m');
    const end=rest.search(endRe);
    return (end>=0?rest.slice(0,end):rest).trim();
  }

  function auditSevenPart(rawText, opts={}){
    const text=String(rawText||'').replace(/\r\n/g,'\n').trim();
    const noMusicMode=opts.noMusicMode!==false;
    const checks=[];

    // 1. 抬头齐备
    const firstLines=text.split('\n').slice(0,6).join('\n');
    const hasTitle=/^#\s+\S+/m.test(firstLines);
    const durMatch=firstLines.match(/(\d+(?:\.\d+)?)\s*(?:秒|s(?![a-z]))/i);
    const totalDur=durMatch?parseFloat(durMatch[1]):NaN;
    const hasSpec=/(21:9|16:9|9:16|4:3|2\.39:1|画幅|\d+mm|f\/\d|一镜到底|手持|固定机位|景别|跟拍|定焦|推进|拉镜|镜头体制)/i.test(firstLines);
    const hasHeaderPlaceholder=/XX\.?0?\s*秒/i.test(firstLines);
    checks.push({
      id:'header',
      title:'1. 抬头与镜头体制齐备',
      status:(hasTitle && !Number.isNaN(totalDur) && hasSpec && !hasHeaderPlaceholder)?'pass':(hasTitle && hasSpec?'warn':'fail'),
      msg:!hasTitle
        ? '缺少「# 《片名》片段｜核心事件｜时长」抬头标题。'
        : hasHeaderPlaceholder
          ? '抬头时长仍含占位符（XX 秒），请填写实际时长。'
          : (!Number.isNaN(totalDur) && hasSpec)
            ? `抬头齐备：已锁定总时长 ${totalDur}s 与画幅/镜头体制参数。`
            : `${Number.isNaN(totalDur)?'抬头缺少明确总时长（如 10.0 秒）；':''}${!hasSpec?'缺少画幅、焦段、光圈或运镜手感参数。':''}`
    });

    // 2. 素材双锁（模块一）
    const sec1=sliceSection(text,'一','二');
    const hasRefTag=/【\[[^\[\]】\n]+\]】|\{\{node:[^{}\n]+\}\}|@[\u4e00-\u9fa5A-Za-z0-9_.\-]+/.test(sec1);
    const hasNegLock=/(严禁|绝不|不要|禁止|不带入|勿带入|不可)/.test(sec1);
    const hasTextGen=/按文字生成/.test(sec1);
    checks.push({
      id:'refs',
      title:'2. 参考素材「正向锁责 + 反向禁带」双锁',
      status:!sec1?'fail':(hasRefTag && hasNegLock?'pass':'warn'),
      msg:!sec1
        ? '缺少「## 一、参考素材职责」模块。'
        : (hasRefTag && hasNegLock)
          ? `素材双锁到位${hasTextGen?'，并已标明纯文字生成特效/UI 项':''}。`
          : `${!hasRefTag?'未检测到参考素材引用标签（如【[素材名]】/{{node:...}}/@素材）；':''}${!hasNegLock?'建议为参考图补上反向禁带项（如「严禁带入…」）。':''}`
    });

    // 3. 空间防漂移（模块二）
    const sec2=sliceSection(text,'二','三');
    const hasQuant=/(\d+\s*(?:米|步|厘米|m)|左侧|右侧|正左|正右|前景|中景|远景|占比|分之|路沿|边上|边缘|偏左|偏右)/i.test(sec2);
    const hasAntiCenterOrFeel=/(居中|正中央|移出画幅|出画|手持|呼吸|固定机位|锁定机位|推拉)/.test(sec2);
    checks.push({
      id:'space',
      title:'3. 空间几何量化、反居中与运镜手感',
      status:!sec2?'fail':(hasQuant && hasAntiCenterOrFeel?'pass':'warn'),
      msg:!sec2
        ? '缺少「## 二、物理规律、空间几何与基调」模块。'
        : (hasQuant && hasAntiCenterOrFeel)
          ? '已具备空间距离/方位量化与反居中/运镜呼吸感约束。'
          : `${!hasQuant?'建议补充量化距离、左右方位或画幅占比；':''}${!hasAntiCenterOrFeel?'建议补充反居中禁令或轻手持/锁定机位手感说明。':''}`
    });

    // 4. 时序不抢跑（模块三因果与铁律）
    const sec3=sliceSection(text,'三','四');
    const hasCausality=/(铁律|严禁提前|绝不提前|不要提前|先声后画|听清|说完|落地前|落地之前|直至|抢跑|之后才)/.test(sec3);
    const hasVfxWords=/(特效|粒子|流光|全息|扫描|光框|光带|魔法|解体|弹窗)/.test(sec3);
    const hasVfxSteps=/起势/.test(sec3) && /过程/.test(sec3) && /收束/.test(sec3);
    checks.push({
      id:'causality',
      title:'4. 因果时序防抢跑与特效三步拆解',
      status:!sec3?'fail':(hasCausality && (!hasVfxWords || hasVfxSteps)?'pass':'warn'),
      msg:!sec3
        ? '缺少「## 三、逐镜构图与时间节拍」模块。'
        : !hasCausality
          ? '模块三未检测到防提前触发铁律（如「先声后画」「绝不提前转头/闭眼」）。'
          : (hasVfxWords && !hasVfxSteps)
            ? '检测到特效描写，建议按「起势 → 过程 → 收束」三步拆解避免糊成一团。'
            : '因果防抢跑铁律清晰' + (hasVfxSteps?'，且特效已按三步拆解。':'。')
    });

    // 5. 时间轴无断层（模块三时间码）
    const beats=[];
    let hasPlaceholderTime=false;
    if(sec3){
      const lines=sec3.split('\n');
      let curBeat=null;
      for(const line of lines){
        if(/^\s*镜头\s*\d+/i.test(line)) continue;
        if(/00:XX|XX\.XX/i.test(line)) hasPlaceholderTime=true;
        const tm=line.match(/^\s*(?:[-•*]\s*)?(?:c\d+[a-z]?\s*)?(\d{1,2}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:s|秒)?)\s*[–—\-~～至]+\s*(\d{1,2}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:s|秒)?)\s*[｜|·:：]/i);
        if(tm){
          const st=parseTimeSec(tm[1]), ed=parseTimeSec(tm[2]);
          if(!Number.isNaN(st) && !Number.isNaN(ed)){
            curBeat={raw:tm[1].trim()+'–'+tm[2].trim(),start:st,end:ed,lines:[line]};
            beats.push(curBeat);
            continue;
          }
        }
        if(curBeat) curBeat.lines.push(line);
      }
    }
    const timeIssues=[];
    for(let i=0;i<beats.length;i++){
      const b=beats[i];
      if(b.end<=b.start) timeIssues.push(`节拍 ${b.raw} 结束时间须大于起始时间`);
      if(i>0){
        const prev=beats[i-1];
        if(b.start < prev.end - 0.05) timeIssues.push(`节拍 ${b.raw} 与上一拍存在时间重叠`);
        else if(b.start > prev.end + 0.15) timeIssues.push(`节拍 ${prev.raw} → ${b.raw} 存在 ${(b.start-prev.end).toFixed(2)}s 空档断层`);
      }
    }
    if(beats.length && !Number.isNaN(totalDur)){
      const lastEnd=beats[beats.length-1].end;
      if(Math.abs(lastEnd - totalDur) > 0.5){
        timeIssues.push(`末拍止于 ${lastEnd}s，与抬头总时长 ${totalDur}s 不一致`);
      }
    }
    checks.push({
      id:'timeline',
      title:'5. 时间轴无缝咬合与总时长对齐',
      status:!sec3?'fail':(hasPlaceholderTime?'warn':(beats.length===0?'warn':(timeIssues.length===0?'pass':'fail'))),
      msg:hasPlaceholderTime
        ? '存在未替换的占位时间码（如 00:XX），投喂模型前请改为真实秒数。'
        : beats.length===0
          ? '模块三未识别到明确「00:00–00:03｜」节拍时间码（长镜可用自然呼吸节拍，强卡点建议补精确时间码）。'
          : timeIssues.length===0
            ? `已解析 ${beats.length} 个节拍（${beats[0].start}s–${beats[beats.length-1].end}s），首尾无缝衔接。`
            : timeIssues.join('；')
    });

    // 6. 语速可念完（台词字数 ÷ 拍长）
    const paceIssues=[];
    let dialogueCount=0, maxCps=0;
    for(const b of beats){
      const dur=b.end-b.start;
      if(!(dur>0)) continue;
      const body=b.lines.join('\n');
      const dlgMatches=[...body.matchAll(/[：:]\s*[“"「]([^”"」\n]+)[”"」]/g)];
      if(!dlgMatches.length) continue;
      let chars=0;
      for(const dm of dlgMatches){
        const content=dm[1].trim();
        if(/在此填|无台词可删|台词正文/.test(content)) continue;
        dialogueCount++;
        chars+=content.replace(/[\s，。！？、；：…—·,.!?;:()（）\[\]【】]/g,'').length;
      }
      if(chars>0){
        const cps=+(chars/dur).toFixed(1);
        if(cps>maxCps) maxCps=cps;
        if(cps>6.5){
          paceIssues.push(`拍段 ${b.raw}（${chars}字/${dur.toFixed(1)}s ≈ ${cps}字/秒，建议拉长拍段或精简台词）`);
        }
      }
    }
    checks.push({
      id:'pacing',
      title:'6. 台词字数与中文语速容量核验',
      status:paceIssues.length===0?'pass':'warn',
      msg:dialogueCount===0
        ? '本段无实质台词对白（或尚未填入具体台词）。'
        : paceIssues.length===0
          ? `共检出 ${dialogueCount} 句台词，最高语速约 ${maxCps} 字/秒，处于自然可念完区间（3.5–5.5 字/秒）。`
          : paceIssues.join('；')
    });

    // 7. 声音洁净同步 & 外置配乐纯净度扫描
    const sec4=sliceSection(text,'四','五');
    const sec5=sliceSection(text,'五','六');
    const musicHits=[];
    if(noMusicMode){
      MUSIC_FORBIDDEN_RE.lastIndex=0;
      let hm;
      while((hm=MUSIC_FORBIDDEN_RE.exec(text))!==null){
        if(!musicHits.includes(hm[0])) musicHits.push(hm[0]);
      }
    }
    checks.push({
      id:'audio_purity',
      title:'7. 动作锚点、声画轨与外置配乐纯净扫描',
      status:(noMusicMode && musicHits.length>0)?'fail':((sec4 && sec5)?'pass':'warn'),
      msg:(noMusicMode && musicHits.length>0)
        ? `纯净模式警报！检测到违禁音乐触发词：「${musicHits.join('、')}」，请彻底删除（连“无背景音乐”等否定词也不要保留）！`
        : (!sec4 || !sec5)
          ? `${!sec4?'缺少「## 四、人物与动作」跨拍锚点；':''}${!sec5?'缺少「## 五、声音与台词节奏」模块；':''}${noMusicMode?'当前全文 0 音乐触发词。':''}`
          : noMusicMode
            ? '模块四锚点与模块五声画轨齐备，且全文 0 音乐/乐器触发词，可直接进独立配乐台。'
            : '模块四锚点与模块五声画轨齐备（当前未开启外置配乐纯净模式）。',
      musicHits
    });

    // 8. 接镜与避坑双重加固（模块六+七）
    const sec6=sliceSection(text,'六','七');
    const sec7=sliceSection(text,'七',null);
    const hasDelivery=/(交付下段|末帧|定格|衔接下|下段)/.test(sec6);
    const hasQualityLock=/(重点质量锁定|严禁|无对白字幕|无字幕|无水印|播放器控件)/.test(sec7);
    checks.push({
      id:'bridge_quality',
      title:'8. 前后接镜与高危穿帮双重锁死',
      status:(!sec6 || !sec7)?'fail':(hasDelivery && hasQualityLock?'pass':'warn'),
      msg:(!sec6 || !sec7)
        ? `${!sec6?'缺少「## 六、接镜」；':''}${!sec7?'缺少「## 七、画面风格与质量」。':''}`
        : (hasDelivery && hasQualityLock)
          ? '前后接镜交付清晰，已锁定摄影机画风、重点穿帮禁令与无字幕水印底线。'
          : `${!hasDelivery?'「模块六」建议明确末帧如何交付给下一段；':''}${!hasQualityLock?'「模块七」建议补上重点穿帮锁定清单与「无对白字幕/水印/播放器控件」。':''}`
    });

    const passCount=checks.filter(c=>c.status==='pass').length;
    const warnCount=checks.filter(c=>c.status==='warn').length;
    const failCount=checks.filter(c=>c.status==='fail').length;
    return {checks,passCount,warnCount,failCount,total:checks.length,musicHits,beats};
  }

  return {
    load,
    slots,
    assetSlots,
    render,
    previzModules,
    previzFields,
    composePreviz,
    MUSIC_FORBIDDEN_RE,
    defaultGeneralRewriteRule,
    sevenPartMetaPrompt,
    sevenPartProfiles,
    sevenPartModels: sevenPartProfiles,
    sevenPartModules,
    sevenPartIronRules,
    isSevenPartPrompt,
    convertRefSyntax,
    auditSevenPart
  };
})();
