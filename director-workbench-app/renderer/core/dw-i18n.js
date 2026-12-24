/*
 * 导演工作台 · Director Workbench (DWB)
 * Copyright (c) 2026 二次元bug
 * Repository: https://github.com/Jackiepph/director-workbench
 * License: PolyForm-Noncommercial-1.0.0 (Non-Commercial Open Source)
 */
/* 导演工作台 · 全界面多语言引擎 (简体中文 / English / 日本語 / 한국어) */
(function (root) {
  'use strict';
  if (root.DW_I18N) return;

  const LANGS = ['zh', 'en', 'ja', 'ko'];
  const LANG_NAMES = { zh: '简体中文', en: 'English', ja: '日本語', ko: '한국어' };

  // [en, ja, ko] keyed by exact Simplified Chinese UI string
  const DICT = {
    ...(root.DWScoreStrings||{}),
    // 顶栏与主菜单
    '导演工作台': ['Director Workbench', 'ディレクターズ・ワークベンチ', '디렉터 워크벤치'],
    '文件': ['File', 'ファイル', '파일'],
    '编辑': ['Edit', '編集', '편집'],
    '项目': ['Project', 'プロジェクト', '프로젝트'],
    '环节': ['Stages', '工程', '단계'],
    '工具': ['Tools', 'ツール', '도구'],
    '协作': ['Cloud', 'クラウド', '협업'],
    '视图': ['View', '表示', '보기'],
    '帮助': ['Help', 'ヘルプ', '도움말'],

    '＋ 新建创意': ['+ New Idea', '+ 新規アイデア', '+ 새 아이디어'],
    '回收站…': ['Trash…', 'ゴミ箱…', '휴지통…'],
    '导出 / 报告': ['Export / Report', '書き出し / レポート', '내보내기 / 보고서'],
    '导出视频 / 字幕…': ['Export Video / Subtitles…', '動画 / 字幕を書き出し…', '영상 / 자막 내보내기…'],
    '导出待审列表 CSV': ['Export Pending CSV', '承認待ちリスト CSV', '검토 대기 CSV 내보내기'],
    '导出镜头表 CSV': ['Export Shot List CSV', 'カット表 CSV', '샷 리스트 CSV 내보내기'],
    '打开导出文件夹': ['Open Export Folder', '出力フォルダを開く', '내보내기 폴더 열기'],
    '搜索…': ['Search…', '検索…', '검색…'],
    '成片规格…': ['Output Specs…', '出力仕様…', '완성본 규격…'],
    '标准模式 · 默认': ['Standard · Default', '標準モード · 既定', '표준 모드 · 기본'],
    '专家模式（沉浸工作）': ['Expert (Immersive)', 'エキスパート（没入）', '전문가 (몰입)'],
    'Agent 模式': ['Agent Mode', 'Agent モード', 'Agent 모드'],
    '审片布局': ['Review Layout', 'レビュー配置', '검토 레이아웃'],
    '时间轴剪辑布局': ['Timeline Edit Layout', 'タイムライン編集', '타임라인 편집'],

    // 首页大厅补充
    '文件夹': ['Folder', 'フォルダ', '폴더'],
    '张卡待验收': ['cards pending review', '枚が検収待ち', '개 카드 검수 대기'],
    '去验收 ›': ['Review ›', '確認 ›', '검수 ›'],
    '张卡上游已变更，待重审': ['cards need re-review', '枚が再審査待ち', '개 카드 재검토 대기'],
    '查看 ›': ['Inspect ›', '表示 ›', '보기 ›'],
    '格故事板素材缺失': ['storyboard frames missing media', 'コマの素材が未登録', '개 스토리보드 미디어 누락'],
    '定位 ›': ['Locate ›', '移動 ›', '이동 ›'],
    '全部 ›': ['All ›', 'すべて ›', '전체 ›'],
    '点击直达环节': ['Click to open stage', 'クリックで工程へ', '클릭하여 단계 이동'],
    '名称': ['Name', '名前', '이름'],
    '待处理优先': ['Pending First', '要対応順', '처리 필요순'],
    '项目变更记录': ['Project Change Log', '変更履歴', '프로젝트 변경 기록'],
    '搜索项目、创意…': ['Search projects, ideas…', 'プロジェクト・アイデア検索…', '프로젝트, 아이디어 검색…'],
    '当前没有待处理事项，可直接进入继续创作': ['All caught up — ready to create', '要対応項目はありません', '처리할 항목이 없습니다'],

    // 导演中枢 & 思维导图
    '整体流程思维导图': ['Pipeline Mind Map', '制作パイプライン図', '파이프라인 마인드맵'],
    '只看待处理': ['Pending Only', '要対応のみ', '처리 필요만'],
    '流光': ['Glow', 'グロー', '글로우'],
    '⚙ 参数': ['⚙ Params', '⚙ 設定', '⚙ 설정'],
    '滚轮缩放': ['Wheel Zoom', 'ホイール拡縮', '휠 확대/축소'],
    '画布参数': ['Canvas Params', 'キャンバス設定', '캔버스 설정'],
    '斥力': ['Repulsion', '反発力', '척력'],
    '环节间距': ['Stage Spacing', '工程間隔', '단계 간격'],
    '引力 X': ['Gravity X', '引力 X', '인력 X'],

    // 环节工具栏 & 时间轴 NLE
    '▾ 环节概况': ['▾ Stage Overview', '▾ 工程概要', '▾ 단계 개요'],
    '每行': ['Per Row', '1行', '행당'],
    '自适应 ▾': ['Auto ▾', '自動 ▾', '자동 ▾'],
    '自适应': ['Auto', '自動', '자동'],
    'Agent 建议通过': ['Agent: Approve', 'AI: 承認推奨', 'AI: 승인 권장'],
    'Agent 建议修改': ['Agent: Revise', 'AI: 修正推奨', 'AI: 수정 권장'],
    '▶ 播放': ['▶ Play', '▶ 再生', '▶ 재생'],
    '‹ 上一格': ['‹ Prev', '‹ 前へ', '‹ 이전'],
    '下一格 ›': ['Next ›', '次へ ›', '다음 ›'],
    '速度': ['Speed', '速度', '속도'],
    '磁吸 S': ['Snap S', 'スナップ S', '스냅 S'],
    '切分 C': ['Razor C', 'カット C', '자르기 C'],
    '入点 I': ['In I', 'イン点 I', '시작 I'],
    '出点 O': ['Out O', 'アウト点 O', '종료 O'],
    '播放顺序 · 手动编排': ['Order: Manual', '再生順: 手動', '재생 순서: 수동'],
    '手动上传': ['Uploaded', '手動追加', '수동 업로드'],
    '磁盘扫入': ['Scanned', '読込済', '디스크 스캔'],
    '入:': ['In:', 'イン:', '시작:'],
    '占:': ['Dur:', '尺:', '길이:'],
    '源位:': ['Src:', '位置:', '위치:'],

    // 数据模式副文案
    '等待导演审阅': ['Awaiting director review', '監督の承認待ち', '감독 검토 대기'],
    '当前已清空': ['All clear', 'クリア済み', '모두 완료'],
    '上游变更触发': ['Triggered by upstream edits', '上流変更により発生', '상위 변경으로 발생'],
    '无上游冲突': ['No upstream conflicts', '競合なし', '충돌 없음'],
    '氛围（气氛图）': ['Atmosphere (Mood)', '雰囲気（ムード）', '분위기 (무드)'],
    '色彩（色卡）': ['Color Script', 'カラースクリプト', '컬러 스크립트'],
    '参考·公共库引用': ['Refs & Public Library', '参考・共有ライブラリ', '참고 및 공용 라이브러리'],
    '暂无资产分类数据': ['No asset categories yet', 'アセットデータなし', '에셋 분류 데이터 없음'],

    // 文件菜单
    '新建创意': ['New Idea', '新規アイデア', '새 아이디어'],
    '+ 新建创意': ['+ New Idea', '+ 新規アイデア', '+ 새 아이디어'],
    '新建项目…': ['New Project…', '新規プロジェクト…', '새 프로젝트…'],
    '打开创意 / 项目文件夹…': ['Open Idea / Project Folder…', 'フォルダを開く…', '폴더 열기…'],
    '最近打开': ['Recent', '最近開いた項目', '최근 항목'],
    '项目管理…': ['Manage Projects…', 'プロジェクト管理…', '프로젝트 관리…'],
    '导出…': ['Export…', '書き出し…', '내보내기…'],
    '回到启动页': ['Start Page', 'スタート画面へ', '시작 화면으로'],
    '首选项…': ['Preferences…', '環境設定…', '환경설정…'],
    '退出': ['Quit', '終了', '종료'],
    '清除最近打开记录': ['Clear Recent', '履歴をクリア', '최근 기록 지우기'],
    '暂无打开记录': ['No Recent Items', '履歴なし', '최근 기록 없음'],

    // 编辑菜单
    '撤销': ['Undo', '元に戻す', '실행 취소'],
    '重做': ['Redo', 'やり直し', '다시 실행'],
    '剪切': ['Cut', '切り取り', '잘라내기'],
    '复制': ['Copy', 'コピー', '복사'],
    '粘贴': ['Paste', '貼り付け', '붙여넣기'],
    '全选当前面板': ['Select All', 'すべて選択', '모두 선택'],
    '取消选择': ['Clear Selection', '選択解除', '선택 해제'],
    '命令面板 / 全局搜索…': ['Command Palette…', 'コマンドパレット…', '명령 팔레트…'],

    // 项目菜单
    '项目主页（导演中枢）': ['Director Hub', 'ディレクターハブ', '디렉터 허브'],
    '导演意图卡': ['Director Intent', '演出意図カード', '연출 의도 카드'],
    '孵化为项目…': ['Incubate to Project…', 'プロジェクト化…', '프로젝트로 전환…'],
    '搁置 / 恢复': ['Shelve / Restore', '保留 / 復元', '보류 / 복원'],
    '审查': ['Review', 'レビュー', '검토'],
    '改动影响范围…': ['Impact Rules…', '影響範囲ルール…', '변경 영향 범위…'],
    '历史': ['History', '履歴', '기록'],
    '项目设置…': ['Project Settings…', 'プロジェクト設定…', '프로젝트 설정…'],
    '关闭项目': ['Close Project', 'プロジェクトを閉じる', '프로젝트 닫기'],
    '待审': ['Pending Review', '承認待ち', '검토 대기'],
    '待重审': ['Re-review', '再審査待ち', '재검토 대기'],
    '提交预审': ['Submit Pre-review', '事前レビュー提出', '사전 검토 제출'],
    '连续性检查（中枢）': ['Continuity Check', '整合性チェック', '연속성 검사'],
    '时间线': ['Timeline', 'タイムライン', '타임라인'],
    '版本图': ['Version Graph', 'バージョン図', '버전 그래프'],
    '版本比较': ['Compare Versions', 'バージョン比較', '버전 비교'],
    '校验历史完整性': ['Verify History', '履歴の整合性検証', '기록 무결성 확인'],
    '打开历史文件夹': ['Open History Folder', '履歴フォルダを開く', '기록 폴더 열기'],

    // 9 环节
    '00 创意': ['00 Idea', '00 アイデア', '00 아이디어'],
    '01 导演意图': ['01 Director Intent', '01 演出意図', '01 연출 의도'],
    '02 剧本': ['02 Script', '02 脚本', '02 대본'],
    '03 分镜头脚本': ['03 Shot Script', '03 絵コンテ脚本', '03 샷 스크립트'],
    '04 资产': ['04 Assets', '04 アセット', '04 에셋'],
    '05 故事板': ['05 Storyboard', '05 ストーリーボード', '05 스토리보드'],
    '06 镜头卡': ['06 Shot Cards', '06 カットカード', '06 샷 카드'],
    '07 成片': ['07 Final Cut', '07 完成映像', '07 완성본'],
    '08 外部平台': ['08 External', '08 外部連携', '08 외부 플랫폼'],
    '创意': ['Idea', 'アイデア', '아이디어'],
    '导演意图': ['Director Intent', '演出意図', '연출 의도'],
    '剧本': ['Script', '脚本', '대본'],
    '分镜头脚本': ['Shot Script', '絵コンテ脚本', '샷 스크립트'],
    '资产': ['Assets', 'アセット', '에셋'],
    '故事板': ['Storyboard', 'ストーリーボード', '스토리보드'],
    '镜头卡': ['Shot Cards', 'カットカード', '샷 카드'],
    '成片': ['Final Cut', '完成映像', '완성본'],
    '外部平台': ['External', '外部連携', '외부 플랫폼'],
    'API 生成…': ['API Generate…', 'API 生成…', 'API 생성…'],
    '手动上传…': ['Manual Upload…', '手動アップロード…', '수동 업로드…'],
    '新建空白卡片': ['New Blank Card', '空のカードを作成', '빈 카드 만들기'],

    // 工具与协作菜单
    '公共资产库（跨项目共享）…': ['Public Asset Library…', '共有アセットライブラリ…', '공용 에셋 라이브러리…'],
    '提示词库…': ['Prompt Library…', 'プロンプト集…', '프롬프트 라이브러리…'],
    'API 用量统计': ['API Usage', 'API 使用量', 'API 사용량'],
    '历史生成记录': ['Generation History', '生成履歴', '생성 기록'],
    '打开全局日历': ['Open Global Calendar', '全体カレンダー', '전체 캘린더 열기'],
    '日历视图': ['Calendar Views', 'カレンダー表示', '캘린더 보기'],
    '月视图': ['Month', '月表示', '월간 보기'],
    '周视图': ['Week', '週表示', '주간 보기'],
    '日视图': ['Day', '日表示', '일간 보기'],
    '回到今天': ['Today', '今日へ', '오늘로 이동'],
    '添加里程碑…': ['Add Milestone…', 'マイルストーン追加…', '마일스톤 추가…'],
    '只看当前项目': ['Current Project Only', '現在のプロジェクトのみ', '현재 프로젝트만'],
    '显示全部项目': ['Show All Projects', 'すべて表示', '모든 프로젝트 표시'],

    '云端同步与团队协作中心…': ['Cloud & Team Center…', 'クラウド同期・チーム協業…', '클라우드 및 팀 협업 센터…'],
    '云端同步与团队协作中心': ['Cloud & Team Center', 'クラウド同期・チーム協業', '클라우드 및 팀 협업 센터'],
    '灵感收件箱（手机同步）': ['Mobile Idea Inbox', 'モバイル受信箱', '모바일 아이디어 수신함'],
    '项目同步与网盘备份': ['Project Sync & Backup', '同期とバックアップ', '프로젝트 동기화 및 백업'],
    '加密配置保险库': ['Encrypted Config Vault', '暗号化設定ボールト', '암호화 설정 볼트'],
    '切换为云端协作模式': ['Switch to Cloud Mode', 'クラウドモードへ切替', '클라우드 모드로 전환'],
    '切换为本地单机模式': ['Switch to Local Mode', 'ローカルモードへ切替', '로컬 모드로 전환'],

    // 视图菜单
    '左侧栏': ['Left Sidebar', '左サイドバー', '왼쪽 사이드바'],
    '检查器': ['Inspector', 'インスペクタ', '인스펙터'],
    '左右面板一起': ['Toggle Both Panes', '左右パネル切替', '양쪽 패널 전환'],
    '状态栏': ['Status Bar', 'ステータスバー', '상태 표시줄'],
    '收起时保留轨道条': ['Keep Rail When Collapsed', '格納時にレール維持', '접을 때 레일 유지'],
    '环节概况条': ['Stage Overview Strip', '工程サマリーバー', '단계 요약 표시줄'],
    '卡片板 / 列表': ['Board / List', 'ボード / リスト', '보드 / 목록'],
    '时间轴': ['Timeline', 'タイムライン', '타임라인'],
    '卡片显示模式': ['Card Display Mode', 'カード表示モード', '카드 표시 모드'],
    '重置布局（回到标准模式）': ['Reset Layout (Standard)', 'レイアウトをリセット', '레이아웃 초기화'],
    '外观主题': ['Theme', 'テーマ', '테마'],
    '界面语言': ['Language', '言語', '언어'],
    '缩放': ['Zoom', 'ズーム', '확대/축소'],
    '深色（导演暗黑）': ['Dark (Studio)', 'ダーク（スタジオ）', '다크 (스튜디오)'],
    '柔和暖灰（午夜护眼）': ['Midnight Slate', 'ミッドナイトスレート', '미드나잇 슬레이트'],
    '柔和暖灰（护眼）': ['Midnight Slate', 'ミッドナイトスレート', '미드나잇 슬레이트'],
    '浅色（日光审片）': ['Light (Daylight)', 'ライト（デイライト）', '라이트 (데이라이트)'],
    '网格（故事板墙）': ['Grid (Wall)', 'グリッド', '그리드'],
    '条带': ['Strip', 'ストリップ', '스트립'],
    '列表': ['List', 'リスト', '목록'],
    '信息模式（标准）': ['Info (Standard)', '情報モード', '정보 모드'],
    '图文模式': ['Caption Mode', '画像+テキスト', '이미지+텍스트'],
    '审图模式': ['Review Mode', 'レビューモード', '검토 모드'],

    // 帮助菜单
    '快捷键': ['Shortcuts', 'ショートカット', '단축키'],
    '快捷键速查': ['Keyboard Shortcuts', 'キーボードショートカット', '단축키 안내'],
    '数据目录说明': ['Data Directories', 'データディレクトリ', '데이터 폴더 안내'],
    '查看日志': ['View Logs', 'ログを表示', '로그 보기'],
    '关于': ['About', 'バージョン情報', '정보'],
    '关于导演工作台': ['About Director Workbench', 'このアプリについて', '디렉터 워크벤치 정보'],

    // 左侧栏与导航
    '创意 / 项目': ['Ideas / Projects', 'アイデア / プロジェクト', '아이디어 / 프로젝트'],
    '更多项目': ['More Projects', '他のプロジェクト', '더 많은 프로젝트'],
    '导演中枢': ['Director Hub', 'ディレクターハブ', '디렉터 허브'],
    '项目主页': ['Project Home', 'プロジェクトホーム', '프로젝트 홈'],
    '环节导航 · 可任意跳转': ['Stages · Quick Jump', '工程ナビ · 自由移動', '단계 탐색 · 바로 이동'],
    '库与设置': ['Libraries & Tools', 'ライブラリと設定', '라이브러리 및 도구'],
    '声场配乐台': ['Score Desk', 'スコア制作', '스코어 데스크'],
    '按镜头编曲与配乐': ['Score by shot', 'カット別の作曲・音楽', '장면별 작곡 및 편곡'],
    '配乐': ['Score', '作曲', '배경음악'],
    '全局日历': ['Global Calendar', '全体カレンダー', '전체 캘린더'],
    '公共资产库': ['Public Library', '共有アセット', '공용 에셋'],
    'API 用量': ['API Usage', 'API 使用量', 'API 사용량'],
    '提示词库': ['Prompt Library', 'プロンプト集', '프롬프트'],
    '历史生成': ['Gen History', '生成履歴', '생성 기록'],
    '制作排期与节点回顾': ['Schedule & milestones', '制作日程とマイルストーン', '제작 일정 및 마일스톤'],
    '跨项目角色与场景复用': ['Cross-project reuse', 'プロジェクト横断の再利用', '프로젝트 간 에셋 재사용'],
    '模型调用与额度监控': ['Model calls & quota', 'モデル利用と上限監視', '모델 호출 및 사용량'],
    '导演风格与镜头模板': ['Style & shot templates', '演出スタイルとテンプレート', '연출 스타일 및 템플릿'],
    '查看全部生图/视频批次': ['All image/video batches', '画像・動画の生成履歴', '모든 이미지/영상 배치'],
    '种子': ['Seed', 'シード', '시드'],
    '孵化中': ['Incubating', '進行中', '진행 중'],
    '搁置': ['Shelved', '保留', '보류'],

    // 工具栏、卡片与检查器
    '锁定环节': ['Lock Stage', '工程をロック', '단계 잠금'],
    '已锁定': ['Locked', 'ロック中', '잠김'],
    '环节概况': ['Stage Overview', '工程概要', '단계 개요'],
    '环节概况已折叠': ['Stage overview collapsed', '工程概要は折りたたみ中', '단계 개요 접힘'],
    '全部': ['All', 'すべて', '전체'],
    '待验收': ['Pending', '検収待ち', '검수 대기'],
    '草稿': ['Draft', '下書き', '초안'],
    '已通过': ['Approved', '承認済み', '승인됨'],
    '预审中': ['Pre-review', '事前審査中', '사전 검토 중'],
    '需修改': ['Needs Changes', '要修正', '수정 필요'],
    '管理': ['Manage', '管理', '관리'],
    '网格': ['Grid', 'グリッド', '그리드'],
    '图文': ['Caption', '図文', '캡션'],
    '审图': ['Review', '検図', '검토'],
    '搜索': ['Search', '検索', '검색'],
    '进入': ['Open', '開く', '열기'],
    '→ 进入': ['→ Open', '→ 開く', '→ 열기'],
    '未落盘': ['Unsaved', '未保存', '미저장'],
    '有描述': ['Described', '説明あり', '설명 있음'],
    '无描述': ['No Desc', '説明なし', '설명 없음'],
    '素材缺失': ['Missing Media', '素材なし', '미디어 없음'],
    '无法预览': ['No Preview', 'プレビュー不可', '미리보기 불가'],
    '版本': ['Versions', 'バージョン', '버전'],
    '备注': ['Notes', 'メモ', '메모'],
    '预审': ['Pre-review', '事前審査', '사전검토'],
    '未选中卡片。单击卡片查看；Ctrl 点选可多选。': ['No card selected. Click to inspect; Ctrl+click for multi-select.', 'カード未選択。クリックで詳細、Ctrl+クリックで複数選択。', '선택된 카드 없음. 클릭하여 확인, Ctrl+클릭으로 다중 선택.'],
    '创意意图卡': ['Idea Intent Cards', 'アイデア意図カード', '아이디어 의도 카드'],
    '参考素材': ['Reference Media', '参考素材', '참고 자료'],
    '情绪板': ['Mood Board', 'ムードボード', '무드보드'],
    '角色': ['Characters', 'キャラクター', '캐릭터'],
    '场景': ['Scenes', 'シーン', '장면'],
    '道具': ['Props', '小道具', '소품'],
    '音频': ['Audio', '音声', '오디오'],
    '氛围': ['Atmosphere', '雰囲気', '분위기'],
    '色彩': ['Color', 'カラー', '색상'],
    '参考': ['Refs', '参考', '참고'],

    // 工作区与云端胶囊
    '标准模式': ['Standard', '標準モード', '표준 모드'],
    '数据模式': ['Data Mode', 'データモード', '데이터 모드'],
    '专家模式': ['Expert Mode', 'エキスパート', '전문가 모드'],
    '云端': ['Cloud', 'クラウド', '클라우드'],
    '本地': ['Local', 'ローカル', '로컬'],
    '本地单机': ['Local', 'ローカル', '로컬'],
    '云端协作': ['Cloud', 'クラウド', '클라우드'],
    '切云端': ['Cloud', 'クラウドへ', '클라우드'],
    '切单机': ['Offline', 'オフライン', '오프라인'],
    '本地单机模式': ['Local Offline Mode', 'ローカル単独モード', '로컬 오프라인 모드'],
    '云端协作模式': ['Cloud Collaboration Mode', 'クラウド協業モード', '클라우드 협업 모드'],

    // 03 分镜头脚本 & 表格
    '表格': ['Table', 'テーブル', '표'],
    '导入 CSV': ['Import CSV', 'CSV 読込', 'CSV 가져오기'],
    '导出 CSV': ['Export CSV', 'CSV 出力', 'CSV 내보내기'],
    '版本管理': ['Versions', 'バージョン管理', '버전 관리'],
    '分镜版本信息': ['Shot Script Version Info', '絵コンテ脚本バージョン情報', '샷 스크립트 버전 정보'],
    '镜号': ['Shot #', 'カット', '샷 번호'],
    '场号': ['Scene #', 'シーン', '씬 번호'],
    '景别': ['Shot Size', 'サイズ', '샷 크기'],
    '运镜': ['Camera Move', 'カメラワーク', '카메라 무빙'],
    '视角': ['Angle', 'アングル', '앵글'],
    '内容': ['Action / Visual', '内容', '내용'],
    '对白': ['Dialogue', 'セリフ', '대사'],
    '时长': ['Duration', '尺', '길이'],
    '画面': ['Visuals', '画面', '화면'],
    '声音音效': ['Sound / SFX', '音響・SE', '음향/효과음'],
    '转场': ['Transition', 'トランジション', '전환'],
    '当前': ['Current', '現在', '현재'],
    '镜头': ['Shots', 'カット', '샷'],
    '拆出资产': ['Extract Assets', 'アセット抽出', '에셋 추출'],
    '本环节摘要': ['Stage Summary', '工程サマリー', '단계 요약'],
    '未锁定': ['Unlocked', 'ロック解除', '잠금 해제'],

    // 独立子窗口：提示词库 / 生成窗口 / 历史生成 / 管理窗口 / 版本对比
    '提示词库 · 常用模板': ['Prompt Library · Templates', 'プロンプト集・テンプレート', '프롬프트 라이브러리 · 템플릿'],
    '常用模板': ['Templates', 'テンプレート', '템플릿'],
    '新建模板': ['New Template', '新規テンプレート', '새 템플릿'],
    '搜索提示词': ['Search prompts', 'プロンプト検索', '프롬프트 검색'],
    '分类': ['Category', 'カテゴリ', '분류'],
    '模板名称': ['Template Name', 'テンプレート名', '템플릿 이름'],
    '提示词': ['Prompt', 'プロンプト', '프롬프트'],
    '正向提示词': ['Positive Prompt', 'ポジティブプロンプト', '긍정 프롬프트'],
    '负向提示词': ['Negative Prompt', 'ネガティブプロンプト', '부정 프롬프트'],
    'AI 改写': ['AI Rewrite', 'AI リライト', 'AI 재작성'],
    '保存规则': ['Save Rule', 'ルール保存', '규칙 저장'],
    '全部模块': ['All Modules', 'すべてのモジュール', '모든 모듈'],
    '表单生成': ['Form Generate', 'フォーム生成', '폼 생성'],
    '节点画布': ['Node Canvas', 'ノードキャンバス', '노드 캔버스'],
    '生图': ['Image Gen', '画像生成', '이미지 생성'],
    '生视频': ['Video Gen', '動画生成', '영상 생성'],
    '生音频': ['Audio Gen', '音声生成', '오디오 생성'],
    '图片': ['Image', '画像', '이미지'],
    '视频': ['Video', '動画', '영상'],
    '模型': ['Model', 'モデル', '모델'],
    '分辨率': ['Resolution', '解像度', '해상도'],
    '比例': ['Aspect Ratio', '比率', '비율'],
    '数量': ['Count', '枚数', '수량'],
    '参考图': ['Ref Image', '参考画像', '참고 이미지'],
    '开始生成': ['Generate', '生成開始', '생성 시작'],
    '队列': ['Queue', 'キュー', '대기열'],
    '适配画布': ['Fit Canvas', '全体表示', '캔버스 맞춤'],
    '清空画布': ['Clear Canvas', 'クリア', '캔버스 비우기'],
    '添加节点': ['Add Node', 'ノード追加', '노드 추가'],
    '参数设置': ['Parameters', 'パラメータ', '매개변수'],
    '全部类型': ['All Types', 'すべて', '전체 유형'],
    '筛选': ['Filter', '絞り込み', '필터'],
    '重新生成': ['Regenerate', '再生成', '재생성'],
    '下载': ['Download', 'ダウンロード', '다운로드'],
    '打开目录': ['Open Folder', 'フォルダを開く', '폴더 열기'],
    '清空记录': ['Clear History', '履歴クリア', '기록 지우기'],
    '成功': ['Success', '成功', '성공'],
    '失败': ['Failed', '失敗', '실패'],
    '生成中': ['Generating', '生成中', '생성 중'],
    '放大编辑提示词': ['Expand Prompt Editor', 'プロンプト拡大編集', '프롬프트 확대 편집'],
    '应用回卡片': ['Apply to Card', 'カードへ適用', '카드에 적용'],
    '今日调用': ['Calls Today', '本日の呼び出し', '오늘 호출'],
    '本月调用': ['Calls This Month', '今月の呼び出し', '이번 달 호출'],
    '按模型': ['By Model', 'モデル別', '모델별'],
    '按功能': ['By Feature', '機能別', '기능별'],
    '按环节': ['By Stage', '工程別', '단계별'],
    '引用到当前项目': ['Import to Project', 'プロジェクトへ引用', '현재 프로젝트로 가져오기'],
    '发布新版本': ['Publish Version', '新バージョン公開', '새 버전 게시'],
    '打开': ['Open', '開く', '열기'],
    '重命名': ['Rename', '名前変更', '이름 바꾸기'],
    '归档': ['Archive', 'アーカイブ', '보관'],
    '音效': ['SFX', '効果音', '효과음'],
    '背景音乐': ['BGM', 'BGM', '배경음악'],
    '特效': ['VFX', 'VFX', '특수효과'],
    '+ 新建': ['+ New', '+ 新規', '+ 새로 만들기'],
    '副本': ['Duplicate', '複製', '복제'],
    '保存模板': ['Save Template', 'テンプレート保存', '템플릿 저장'],
    '默认改写规则': ['Default Rewrite Rule', '既定リライトルール', '기본 재작성 규칙'],
    '插入卡片字段': ['Insert Card Field', 'カード項目を挿入', '카드 필드 삽입'],
    '卡片标题': ['Card Title', 'カード名', '카드 제목'],
    '卡片描述': ['Card Description', 'カード説明', '카드 설명'],
    '关联素材': ['Linked Media', '関連素材', '연결된 미디어'],
    '机位': ['Camera', 'カメラ', '카메라'],
    '主体': ['Subject', '被写体', '주제'],
    '动作': ['Action', '動き', '동작'],
    '风格': ['Style', 'スタイル', '스타일'],
    '搜索本分类的名称或正文': ['Search templates in this category…', 'このカテゴリ内を検索…', '이 카테고리에서 검색…'],
    '提示词内容…': ['Prompt content…', 'プロンプト内容…', '프롬프트 내용…'],
    '卷帘对比': ['Wipe Compare', 'ワイプ比較', '와이프 비교'],
    '并排对比': ['Side-by-Side', '並列比較', '나란히 비교'],

    // 首页大厅
    '继续工作': ['Continue Working', '作業を続ける', '작업 이어하기'],
    '全部项目与创意': ['All Projects & Ideas', '全プロジェクトとアイデア', '모든 프로젝트 및 아이디어'],
    '打开文件夹': ['Open Folder', 'フォルダを開く', '폴더 열기'],
    '日历': ['Calendar', 'カレンダー', '캘린더'],
    '进入导演中枢': ['Enter Director Hub', 'ハブへ入る', '디렉터 허브 열기'],
    '项目管理': ['Manage Projects', 'プロジェクト管理', '프로젝트 관리'],
    '最近修改': ['Recently Modified', '更新日順', '최근 수정순'],
    '卡片': ['Cards', 'カード', '카드'],
    '置顶': ['Pinned', 'ピン留め', '고정'],
    '需要处理': ['Action Required', '要対応', '처리 필요'],
    '制作进度': ['Production Progress', '制作進捗', '제작 진행률'],

    // 数据驾驶舱
    '数据驾驶舱': ['Production Cockpit', '制作コックピット', '제작 데이터 대시보드'],
    '可视化概览': ['Visual Overview', 'ビジュアル概要', '시각화 개요'],
    '数据明细': ['Data Table', 'データ明細', '데이터 상세'],
    '项目卡片': ['Project Cards', '総カード数', '프로젝트 카드'],
    '预估片长': ['Est. Runtime', '推定尺', '예상 러닝타임'],
    '素材就绪': ['Media Ready', '素材準備率', '미디어 준비율'],
    '审阅状态全景': ['Review Status Overview', 'レビュー状況一覧', '검토 상태 전체'],
    '总通过率': ['Pass Rate', '承認率', '승인율'],
    '当前瓶颈': ['Bottleneck', 'ボトルネック', '현재 병목'],
    '管线健康': ['Pipeline Healthy', 'パイプライン正常', '파이프라인 정상'],
    '暂无阻塞环节': ['No Blocked Stages', '遅延工程なし', '지연 단계 없음'],
    '前往处理 →': ['Handle Now →', '対応する →', '처리하기 →'],
    '00–08 各环节进度与分布': ['Stage 00–08 Progress & Breakdown', '00–08 工程別進捗', '00–08 단계별 진행 현황'],
    '制作环节': ['Stage', '制作工程', '제작 단계'],
    '审阅状态分布（点击下钻明细）': ['Status Breakdown (Click to drill down)', 'ステータス分布（クリックで詳細）', '검토 상태 분포 (클릭하여 상세 보기)'],
    '待重审/通过率': ['Re-review / Pass', '再審査 / 承認率', '재검토 / 승인율'],
    '近 14 天制作活跃度': ['14-Day Activity', '直近14日間の活動', '최근 14일 제작 활동'],
    '04 资产构成分布': ['04 Asset Composition', '04 アセット構成', '04 에셋 구성 분포'],
    '待优先处理队列': ['Priority Review Queue', '優先対応キュー', '우선 처리 대기열'],
    '近期项目动态': ['Recent Project Activity', '最近の更新履歴', '최근 프로젝트 활동'],
    '最近更新卡片': ['Recently Updated Cards', '最近更新されたカード', '최근 업데이트된 카드'],

    // 首选项 & 云端弹窗 & 通用按钮
    '首选项': ['Preferences', '環境設定', '환경설정'],
    '外观与语言': ['Appearance & Language', '外観と言語', '외관 및 언어'],
    '云端与协作': ['Cloud & Sync', 'クラウド協業', '클라우드 및 협업'],
    'API 配置': ['API & Models', 'API 設定', 'API 설정'],
    '存储占用': ['Storage', 'ストレージ', '저장 공간'],
    '数据目录': ['Data Folder', 'データフォルダ', '데이터 폴더'],
    '应用': ['Apply', '適用', '적용'],
    '关闭': ['Close', '閉じる', '닫기'],
    '取消': ['Cancel', 'キャンセル', '취소'],
    '保存': ['Save', '保存', '저장'],
    '删除': ['Delete', '削除', '삭제'],
    '刷新': ['Refresh', '更新', '새로고침'],
    '连接与登录': ['Connect & Sign In', '接続とログイン', '연결 및 로그인'],
    '灵感收件箱': ['Idea Inbox', 'アイデア受信箱', '아이디어 수신함'],
    '项目同步与备份': ['Sync & Backup', '同期とバックアップ', '동기화 및 백업'],
    '成员与权限': ['Members & Roles', 'メンバーと権限', '멤버 및 권한'],
    '当前模式': ['Current Mode', '現在のモード', '현재 모드'],
    '服务器地址': ['Server URL', 'サーバーURL', '서버 주소'],
    '当前账号': ['Account', 'アカウント', '계정'],
    '未登录': ['Not Signed In', '未ログイン', '로그인 안 됨'],
    '尚未配置': ['Not Configured', '未設定', '미설정'],
    '未配置服务器': ['Server Not Set', 'サーバー未設定', '서버 미설정'],
    '打开云端同步与团队协作中心…': ['Open Cloud & Team Center…', 'クラウド協業センターを開く…', '클라우드 협업 센터 열기…'],
    '选择您的工作模式': ['Choose Your Work Mode', '作業モードを選択', '작업 모드 선택'],
    '开启云端协作配置': ['Configure Cloud Sync', 'クラウド設定を開く', '클라우드 설정 열기'],
    '使用本地单机模式': ['Use Local Offline Mode', 'ローカルで使用', '로컬 모드 사용']
  };

  function getLang() {
    try {
      const l = (typeof S !== 'undefined' && S.lang) || localStorage.getItem('dw_lang') || 'zh';
      return LANGS.includes(l) ? l : 'zh';
    } catch (_) { return 'zh'; }
  }

  function translateText(raw, lang) {
    if (!raw || lang === 'zh') return raw;
    const idx = lang === 'en' ? 0 : (lang === 'ja' ? 1 : 2);
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    if (DICT[trimmed]) {
      return raw.replace(trimmed, DICT[trimmed][idx]);
    }
    // Common dynamic patterns
    let m;
    if ((m = trimmed.match(/^正在[:：]\s*(\d\d)\s+(.+)$/))) {
      const st = DICT[m[1] + ' ' + m[2]]?.[idx] || (m[1] + ' ' + (DICT[m[2]]?.[idx] || m[2]));
      const pfx = ['Active: ', '現在: ', '현재: '][idx];
      return pfx + st;
    }
    if ((m = trimmed.match(/^(全部|角色|场景|道具|音频|氛围|色彩|参考)\s+(\d+)$/))) {
      const lbl = DICT[m[1]]?.[idx] || m[1];
      return lbl + ' ' + m[2];
    }
    if ((m = trimmed.match(/^共\s*(\d+)\s*张卡片$/))) {
      return [`${m[1]} cards`, `計 ${m[1]} 枚`, `총 ${m[1]}장`][idx];
    }
    if ((m = trimmed.match(/^覆盖\s*(\d+\/\d+)\s*环节$/))) {
      return [`${m[1]} stages active`, `${m[1]} 工程稼働`, `${m[1]} 단계 활성`][idx];
    }
    if ((m = trimmed.match(/^通过率\s*(\d+%)$/))) {
      return [`Pass rate ${m[1]}`, `承認率 ${m[1]}`, `승인율 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^累计\s*(\d+)\s*条记录$/))) {
      return [`${m[1]} events total`, `累計 ${m[1]} 件`, `누적 ${m[1]}건`][idx];
    }
    if ((m = trimmed.match(/^共\s*(\d+)\s*项资产$/))) {
      return [`${m[1]} assets`, `計 ${m[1]} 件`, `총 ${m[1]}개`][idx];
    }
    if ((m = trimmed.match(/^共\s*(\d+)\s*项\s*·\s*点击直达$/))) {
      return [`${m[1]} items · Click to open`, `${m[1]} 件 · クリックで開く`, `${m[1]}건 · 클릭하여 열기`][idx];
    }
    if ((m = trimmed.match(/^最新\s*(\d+)\s*条记录$/))) {
      return [`Latest ${m[1]} events`, `最新 ${m[1]} 件`, `최신 ${m[1]}건`][idx];
    }
    if ((m = trimmed.match(/^待审队列\s*(\d+)$/))) {
      return [`Review Queue ${m[1]}`, `審査待ち ${m[1]}`, `검토 대기 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^已通过\s*(\d+\s*\/\s*\d+)$/))) {
      return [`Approved ${m[1]}`, `承認済 ${m[1]}`, `승인 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^(.+?)\s*·\s*(\d\d)\s+(.+)$/))) {
      const st = DICT[m[2] + ' ' + m[3]]?.[idx];
      if (st) return m[1] + ' · ' + st;
    }
    if ((m = trimmed.match(/^每行\s*自适应/))) {
      return trimmed.replace('每行 自适应', ['Per row: Auto', '1行: 自動', '행당: 자동'][idx]);
    }
    if ((m = trimmed.match(/^制作库\s*·\s*(.+)$/))) {
      return (['Library · ', '制作ライブラリ · ', '라이브러리 · '][idx]) + m[1];
    }
    if ((m = trimmed.match(/^当前环节\s*·\s*(\d\d)\s+(.+)$/))) {
      const st = DICT[m[1] + ' ' + m[2]]?.[idx] || (m[1] + ' ' + (DICT[m[2]]?.[idx] || m[2]));
      return (['Stage · ', '現在工程 · ', '현재 단계 · '][idx]) + st;
    }
    if ((m = trimmed.match(/^前\s*(\d+)\s*\/\s*(\d+)\s*格$/))) {
      return [`First ${m[1]} / ${m[2]}`, `${m[1]} / ${m[2]} コマ`, `${m[1]} / ${m[2]} 컷`][idx];
    }
    if ((m = trimmed.match(/^镜头卡\s*(\d+)\s*镜$/))) {
      return [`${m[1]} shots`, `${m[1]} カット`, `${m[1]} 샷`][idx];
    }
    if ((m = trimmed.match(/^故事板\s*(\d+)\s*格$/))) {
      return [`${m[1]} frames`, `${m[1]} コマ`, `${m[1]} 프레임`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*\/\s*(\d+)\s*张有画面$/))) {
      return [`${m[1]} / ${m[2]} with media`, `${m[1]} / ${m[2]} 枚素材あり`, `${m[1]} / ${m[2]} 미디어 있음`][idx];
    }
    if ((m = trimmed.match(/^(\d+)秒$/))) {
      return [`${m[1]}s`, `${m[1]}秒`, `${m[1]}초`][idx];
    }
    if ((m = trimmed.match(/^缩放\s*(\d+%)$/))) {
      return [`Zoom ${m[1]}`, `ズーム ${m[1]}`, `확대 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^待验收\s*(\d+)$/))) {
      return [`Pending ${m[1]}`, `検収待ち ${m[1]}`, `검수 대기 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^待重审\s*(\d+)$/))) {
      return [`Re-review ${m[1]}`, `再審査 ${m[1]}`, `재검토 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^预审中\s*(\d+)$/))) {
      return [`Pre-review ${m[1]}`, `事前審査 ${m[1]}`, `사전검토 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^导演工作台\s+V(.+)$/))) {
      return `${DICT['导演工作台'][idx]} V${m[1]}`;
    }
    return raw;
  }

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  let applying = false;

  function processElement(el, lang) {
    if (!el || el.nodeType !== 1) return;
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || el.hasAttribute('data-no-i18n') || el.classList.contains('ad-b')) return;
    if (tag === 'TEXTAREA' && el.id!=='ad_in' && !el.hasAttribute('data-score-el'))return;

    // Handle data-sub, title, placeholder attributes
    for (const attr of ['data-sub', 'title', 'placeholder', ...(el.hasAttribute('data-score-el')?['aria-label']:[])]) {
      if (el.hasAttribute(attr)) {
        let rec = origAttrMap.get(el);
        if (!rec) { rec = {}; origAttrMap.set(el, rec); }
        if (rec[attr] === undefined) rec[attr] = el.getAttribute(attr);
        const targetVal = lang === 'zh' ? rec[attr] : translateText(rec[attr], lang);
        if (el.getAttribute(attr) !== targetVal) el.setAttribute(attr, targetVal);
      }
    }

    if(tag==='TEXTAREA')return;
    // Handle child text nodes
    for (let n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) {
        const val = n.nodeValue;
        if (!val || !val.trim()) continue;
        let orig = origTextMap.get(n);
        if (orig === undefined) {
          // Only cache original if it looks like Chinese or matches our dictionary
          orig = val;
          origTextMap.set(n, orig);
        }
        const nextVal = lang === 'zh' ? orig : translateText(orig, lang);
        if (n.nodeValue !== nextVal) n.nodeValue = nextVal;
      } else if (n.nodeType === 1) {
        processElement(n, lang);
      }
    }
  }

  let origDocTitle = null;
  let everTranslated = false;
  function apply(rootNode) {
    if (applying) return;
    const lang = getLang();
    if (lang === 'zh' && !everTranslated) {
      if (document.documentElement.lang !== 'zh-CN') document.documentElement.lang = 'zh-CN';
      return;
    }
    if (lang !== 'zh') everTranslated = true;
    applying = true;
    try {
      if (origDocTitle === null && document.title) origDocTitle = document.title;
      if (origDocTitle) {
        const nextTitle = lang === 'zh' ? origDocTitle : translateText(origDocTitle, lang);
        if (document.title !== nextTitle) document.title = nextTitle;
      }
      const target = rootNode || document.body;
      if (target) processElement(target, lang);
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    } finally {
      applying = false;
    }
  }

  let queued = false;
  function scheduleApply() {
    if (queued || applying) return;
    if (getLang() === 'zh') return;
    queued = true;
    Promise.resolve().then(() => {
      queued = false;
      apply();
    });
  }

  function init() {
    root.DW_RUNTIME?.on?.('render:after', () => apply());
    // Sync language across all open BrowserWindows in real time
    window.addEventListener('storage', (e) => {
      if (e.key === 'dw_lang' || e.key === 'dw_lang_v12') {
        try { if (typeof S !== 'undefined') S.lang = getLang(); } catch (_) {}
        apply();
      }
    });
    const mo = new MutationObserver(() => scheduleApply());
    const modals = document.getElementById('modals');
    const bar = document.getElementById('menubar');
    if (modals || bar) {
      if (modals) mo.observe(modals, { childList: true, subtree: true });
      if (bar) mo.observe(bar, { childList: true, subtree: true });
      const bodyMo = new MutationObserver((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType === 1 && (n.id === 'dw_cloud_mask' || n.id === 'dw_cloud_onboard')) {
              apply(n);
              mo.observe(n, { childList: true, subtree: true });
            }
          }
        }
      });
      if (document.body) bodyMo.observe(document.body, { childList: true });
    } else if (document.body) {
      // Secondary standalone windows (plib, api, hist, manager, prompt, diff)
      mo.observe(document.body, { childList: true, subtree: true });
    }
    setTimeout(() => apply(), 120);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  root.DW_I18N = {
    LANGS,
    LANG_NAMES,
    DICT,
    getLang,
    t: (zh) => translateText(zh, getLang()),
    apply
  };
})(typeof window !== 'undefined' ? window : globalThis);
