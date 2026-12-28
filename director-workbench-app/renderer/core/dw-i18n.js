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
    '使用本地单机模式': ['Use Local Offline Mode', 'ローカルで使用', '로컬 모드 사용'],

    // ===== P0: 社区公告 / 支持弹窗 / 顶栏 =====
    '📢 公告': ['📢 Updates', '📢 お知らせ', '📢 공지'],
    '☕ 支持': ['☕ Support', '☕ 応援', '☕ 후원'],
    '公告': ['Updates', 'お知らせ', '공지'],
    '支持': ['Support', '応援', '후원'],
    '开源免费': ['Free & Open Source', '無料・オープンソース', '무료 오픈소스'],
    '把导演的思维，写成自己的工具': ['Turn a director’s mindset into your own tool', '監督の思考を、自分のツールに', '감독의 사고를 나만의 도구로'],
    '把导演的思维，写成自己的工具 · 作者：二次元bug（一位在 AI 时代探索的动画人）': ['Turn a director’s mindset into your own tool · by 二次元bug (an animator building tools for the AI era)', '監督の思考を自分のツールに · 作者：二次元bug（AI 時代のアニメーター）', '감독의 사고를 나만의 도구로 · 제작: 二次元bug (AI 시대의 애니메이터)'],
    '覆盖「00 创意 → 09 声场配乐台」全流程动画导演管线，内置专业审片灯箱（洋葱皮 / 2.39:1 安全框 / 手绘帧批注）、NLE 非编时间轴、跨环节血缘联动与无限画布。': ['Full-pipeline AI animation workbench from 00 Idea to 09 Score Desk — with review lightbox (onion skin / 2.39:1 safe frames / frame draw-over), NLE timeline, lineage graph & infinite canvas.', '00 アイデアから 09 スコア制作まで一貫対応。オニオンスキン・安全枠・手描き注釈レビュー、NLE タイムライン、工程連携、無限キャンバスを搭載。', '00 아이디어부터 09 스코어 데스크까지 전 공정 워크벤치. 어니언 스킨·안전 프레임·프레임 드로잉 시사실, NLE 타임라인, 계보 추적, 무한 캔버스 내장.'],
    '★ 官方开源渠道永久免费、无任何功能解锁门槛，谨防闲鱼 / 淘宝付费倒卖上当。': ['★ 100% free & open source forever — no paywalls or paid unlock tiers.', '★ 公式オープンソース版は永久無料・機能制限なし。有料転売にご注意ください。', '★ 공식 오픈소스 버전은 영구 무료이며 기능 제한이 없습니다. 유료 재판매에 주의하세요.'],
    '🎬 官方宣传片 (YouTube)': ['🎬 Official Trailer (YouTube)', '🎬 公式トレイラー (YouTube)', '🎬 공식 트레일러 (YouTube)'],
    '🎬 官方宣传片 (B站)': ['🎬 Official Trailer (Bilibili)', '🎬 公式動画 (Bilibili)', '🎬 공식 영상 (Bilibili)'],
    '⭐ GitHub 开源仓库': ['⭐ GitHub Repository', '⭐ GitHub リポジトリ', '⭐ GitHub 저장소'],
    '📦 最新版下载 (Releases)': ['📦 Latest Releases', '📦 最新版ダウンロード', '📦 최신 버전 다운로드'],
    '📺 B站主页 · 二次元bug': ['📺 Bilibili · 二次元bug', '📺 Bilibili チャンネル', '📺 Bilibili 채널'],
    '👥 QQ 交流群：': ['👥 QQ Group (CN): ', '👥 QQ グループ (中国語): ', '👥 QQ 커뮤니티 (중국어): '],
    '（点击复制）': [' (Click to copy)', '（クリックでコピー）', ' (클릭하여 복사)'],
    'QQ 交流群号': ['QQ Group ID', 'QQ グループ番号', 'QQ 그룹 번호'],
    '微信赞赏': ['WeChat Tip', 'WeChat 応援', 'WeChat 후원'],
    '微信赞赏码': ['WeChat Tip QR', 'WeChat QR', 'WeChat QR'],
    '随缘投喂一杯咖啡 ☕': ['Buy me a coffee ☕', 'コーヒーを一杯 ☕', '커피 한 잔 후원 ☕'],
    '支付宝支持': ['Alipay Tip', 'Alipay 応援', 'Alipay 후원'],
    '支付宝收款码': ['Alipay Tip QR', 'Alipay QR', 'Alipay QR'],
    '支持继续做动画与工具': ['Support more animation & tools', '制作と開発を応援', '애니메이션과 도구 개발 후원'],
    '工具完全免费开源，自愿赞赏无任何附加权益；感谢每一位动画同行与创作者的支持！': ['Completely free & open source. Voluntary tips unlock no extra features — thank you to every animator & creator!', '完全無料・オープンソース。任意のご支援に特典はありません。すべてのクリエイターに感謝します！', '완전 무료 오픈소스입니다. 자발적 후원에 추가 권한은 없으며, 모든 창작자분들께 감사드립니다!'],
    '📢 检查公告与新版本': ['📢 Check Updates & Notices', '📢 お知らせ・更新を確認', '📢 공지 및 업데이트 확인'],
    '公告与版本检查': ['Notices & Update Check', 'お知らせ・更新確認', '공지 및 버전 확인'],
    '公告与版本更新': ['Notices & Updates', 'お知らせと更新', '공지 및 업데이트'],
    '正在检查公告与版本更新': ['Checking Notices & Updates', '更新を確認中', '공지 및 업데이트 확인 중'],
    '查看官方公告与版本更新': ['View official notices & updates', '公式お知らせと更新を確認', '공식 공지 및 버전 업데이트 보기'],
    '关于导演工作台与支持作者': ['About Director Workbench & Support', 'このアプリと作者への応援', '디렉터 워크벤치 정보 및 후원'],
    '关于导演工作台与随缘支持作者': ['About & Support the Author', 'アプリ情報・作者を応援', '정보 및 제작자 후원'],
    '正在连接公告源，请稍候…': ['Connecting to release feed…', 'お知らせソースへ接続中…', '공지 서버에 연결 중…'],
    '正在检查最新公告与版本更新（若离线或仓库暂未公开，数秒后自动显示离线提示）…': ['Checking for announcements and updates (shows offline notice automatically if disconnected)…', '最新のお知らせと更新を確認中（オフライン時は数秒後に通知）…', '최신 공지와 업데이트 확인 중 (오프라인 시 자동 안내)…'],
    '← 返回关于与支持': ['← Back to About & Support', '← 情報・応援へ戻る', '← 정보 및 후원으로'],
    '当前未能连接到公告源（可能处于离线或网络受限环境），软件本地全部功能可正常使用。': ['Could not reach the release feed (offline or restricted network). All local workbench features work normally.', 'お知らせソースに接続できませんでした。ローカル機能はすべて通常通り利用できます。', '공지 서버에 연결할 수 없습니다(오프라인/네트워크 제한). 모든 로컬 기능은 정상 작동합니다.'],
    '你也可以随时前往 GitHub 仓库查看最新版本与更新日志。': ['You can check the GitHub repository anytime for releases and changelogs.', '最新版や変更履歴は GitHub リポジトリでいつでも確認できます。', 'GitHub 저장소에서 언제든 최신 버전과 변경 로그를 확인할 수 있습니다.'],
    '☕ 关于与支持': ['☕ About & Support', '☕ 情報と応援', '☕ 정보 및 후원'],
    '我知道了': ['Got it', '了解', '확인'],
    '当前版本': ['Current', '現在', '현재 버전'],
    '发现新版本': ['New Version', '新バージョン', '새 버전 발견'],
    '发布日期：': ['Published: ', '公開日：', '게시일: '],
    '来自 二次元bug 的同步公告': ['Release notice from 二次元bug', '二次元bug からの公式お知らせ', '二次元bug 공식 공지'],
    '前往 GitHub Releases': ['Open GitHub Releases', 'GitHub Releases を開く', 'GitHub Releases 열기'],
    '前往 GitHub 仓库主页': ['Open GitHub Repository', 'GitHub リポジトリを開く', 'GitHub 저장소 열기'],
    '前往下载新版本': ['Download Latest Release', '最新版をダウンロード', '최신 버전 다운로드'],
    '↗ 正在浏览器打开…': ['↗ Opening in browser…', '↗ ブラウザで開いています…', '↗ 브라우저에서 여는 중…'],
    '✅ 已复制 ': ['✅ Copied ', '✅ コピーしました: ', '✅ 복사됨: '],
    '已复制 ': ['Copied ', 'コピーしました: ', '복사됨: '],
    '号码': ['ID', '番号', '번호'],

    // ===== P0: 首页大厅 / 空白页 / 新建创意 / 状态栏 =====
    '还没有创意或项目': ['No Ideas or Projects Yet', 'アイデアやプロジェクトがありません', '아직 아이디어 또는 프로젝트가 없습니다'],
    '新建一个创意开始制作，或点击「制作库」切换到已有的项目库目录。': ['Create a new idea to start, or click “Library” above to open an existing project folder.', '新規アイデアを作成するか、上の「制作ライブラリ」から既存フォルダを選択してください。', '새 아이디어를 만들거나 상단의 「라이브러리」를 눌러 기존 프로젝트 폴더를 여세요.'],
    '选择项目库目录': ['Choose Library Folder', 'ライブラリフォルダを選択', '라이브러리 폴더 선택'],
    '项目库目前为空，点击右上角「＋ 新建创意」开始': ['Your library is empty — click “+ New Idea” at top right to start', 'ライブラリが空です。右上の「+ 新規アイデア」から始めましょう', '라이브러리가 비어 있습니다. 우측 상단의 「+ 새 아이디어」로 시작하세요'],
    '没有匹配的项目或创意': ['No matching projects or ideas', '一致するプロジェクトがありません', '일치하는 프로젝트나 아이디어가 없습니다'],
    '清除搜索与筛选': ['Clear Search & Filters', '検索と絞込をクリア', '검색 및 필터 지우기'],
    '孵化成项目…': ['Incubate to Project…', 'プロジェクト化…', '프로젝트로 전환…'],
    '打开创意工作区': ['Open Idea Workspace', 'アイデア作業場を開く', '아이디어 워크스페이스 열기'],
    '进入创意工作区添加参考图后会自动展示在这里': ['Add reference images in the Idea Workspace to preview them here', 'アイデア作業場で参考画像を追加するとここに表示されます', '아이디어 워크스페이스에 참고 이미지를 추가하면 여기에 표시됩니다'],
    '进入项目上传或生成画面后会自动展示在这里': ['Upload or generate shots inside the project to preview them here', 'プロジェクト内で素材を追加・生成するとここに表示されます', '프로젝트에서 이미지를 업로드하거나 생성하면 여기에 표시됩니다'],
    '创意摘要': ['Idea Summary', 'アイデア概要', '아이디어 요약'],
    '状态': ['Status', '状態', '상태'],
    '梗概': ['Logline', 'あらすじ', '로그라인'],
    '（待填写）': ['(Not filled yet)', '（未入力）', '(미입력)'],
    '素材': ['Media', '素材', '미디어'],
    '记录于': ['Created', '作成日', '생성일'],
    '正在读取项目…': ['Loading projects…', 'プロジェクトを読込中…', '프로젝트 불러오는 중…'],
    '项目详情': ['Project Details', 'プロジェクト詳細', '프로젝트 상세'],
    '单击左侧任意项目或创意查看详情': ['Click any project or idea on the left for details', '左のプロジェクトを選択すると詳細を表示します', '왼쪽에서 프로젝트나 아이디어를 클릭하면 상세 정보가 표시됩니다'],
    '核心冲突': ['Core Conflict', '核となる対立', '핵심 갈등'],
    '情绪目标': ['Emotional Arc', '感情ターゲット', '감정 목표'],
    '最近历史': ['Recent History', '最近の履歴', '최근 기록'],
    '项目目录与记录': ['Directory & Log', 'フォルダと履歴', '폴더 및 기록'],
    '目录': ['Folder', 'フォルダ', '폴더'],
    '来源': ['Source', 'ソース', '출처'],
    '创建': ['Create', '作成', '만들기'],
    '制作库': ['Library', '制作ライブラリ', '라이브러리'],
    '制作库：—': ['Library: —', '制作ライブラリ：—', '라이브러리: —'],
    '公共资产库：—': ['Public Library: —', '共有アセット：—', '공용 라이브러리: —'],
    '打开项目文件夹': ['Open Project Folder', 'プロジェクトフォルダを開く', '프로젝트 폴더 열기'],
    '打开故事板': ['Open Storyboard', '絵コンテを開く', '스토리보드 열기'],
    '单击预览 · 双击或 Enter 进入': ['Click to preview · Double-click or Enter to open', 'クリックでプレビュー · ダブルクリック/Enter で開く', '클릭 미리보기 · 더블클릭/Enter로 열기'],
    '关闭 (Esc)': ['Close (Esc)', '閉じる (Esc)', '닫기 (Esc)'],
    '点击查看或切换制作库目录': ['Click to view or switch library folder', 'クリックでライブラリフォルダを確認・切替', '클릭하여 라이브러리 폴더 보기/전환'],
    '清除 (Esc)': ['Clear (Esc)', 'クリア (Esc)', '지우기 (Esc)'],
    '打开公共资产库': ['Open Public Library', '共有アセットを開く', '공용 라이브러리 열기'],
    '在独立窗口管理全部项目与公共资产': ['Manage all projects & shared assets in a dedicated window', '独立ウィンドウで全プロジェクトと共有アセットを管理', '별도 창에서 모든 프로젝트와 공용 에셋 관리'],
    '排序方式': ['Sort By', '並び替え', '정렬 방식'],
    '网格视图': ['Grid View', 'グリッド表示', '그리드 보기'],
    '列表视图': ['List View', 'リスト表示', '목록 보기'],
    '未打开项目': ['No project open', 'プロジェクト未選択', '열린 프로젝트 없음'],
    '创意名称': ['Idea Name', 'アイデア名', '아이디어 이름'],
    '项目名称': ['Project Name', 'プロジェクト名', '프로젝트 이름'],
    '创建位置': ['Location', '保存場所', '저장 위치'],
    '浏览…': ['Browse…', '参照…', '찾아보기…'],
    '选择创作目录后，创意将保存在其 project 文件夹中。也可以直接选择已有项目库。': ['Your idea will be saved inside the selected folder’s project directory, or pick an existing library.', '選択したフォルダ内の project に保存されます。既存の制作ライブラリも選べます。', '선택한 폴더의 project 디렉터리에 저장됩니다. 기존 라이브러리를 선택할 수도 있습니다.'],
    '本次启动暂无界面异常或模型调用记录。': ['No UI errors or model call logs in this session.', '今回の起動では異常やモデル呼び出し記録はありません。', '이번 세션에 UI 오류나 모델 호출 기록이 없습니다.'],
    '最近项目': ['Recent Projects', '最近のプロジェクト', '최근 프로젝트'],
    '← 返回创意库': ['← Back to Library', '← ライブラリへ戻る', '← 라이브러리로 돌아가기'],
    '创意记录于': ['Created on', '作成日', '생성일'],
    '最后修改': ['Last Modified', '最終更新', '최근 수정'],
    '选中一个创意查看摘要': ['Select an idea to view its summary', 'アイデアを選ぶと概要が表示されます', '아이디어를 선택하면 요약이 표시됩니다'],
    '悬停预览 · 点 » 固定展开': ['Hover to preview · Click » to pin', 'ホバーでプレビュー · » で固定', '호버 미리보기 · » 클릭하여 고정'],
    '创意工作区': ['Idea Workspace', 'アイデア作業場', '아이디어 워크스페이스'],
    '环节导航': ['Stages', '工程ナビ', '단계 탐색'],
    '孵化后出现 01–07': ['Stages 01–07 unlock after incubation', 'プロジェクト化後に 01–07 が開放されます', '프로젝트 전환 후 01–07 단계가 열립니다'],
    '红线守则': ['Creative Guardrails', '演出レッドライン', '연출 레드라인'],
    '全局工作台工具': ['Global Workbench Tools', '全体ツール', '전체 워크벤치 도구'],
    '更多工具': ['More Tools', 'その他のツール', '추가 도구'],

    // ===== P1: 引导与云端协作中心 (dw-cloud-ui.js) =====
    '导演工作台支持': ['Director Workbench supports', 'Director Workbench は', 'Director Workbench는'],
    '与': ['and', 'と', '및'],
    'NAS 云端协作': ['NAS Cloud Sync', 'NAS クラウド協業', 'NAS 클라우드 협업'],
    '（含手机备忘录同步、跨电脑加密备份与团队权限）。可随时在顶栏或「协作 / 首选项」菜单中一键切换。': ['(mobile idea sync, encrypted cross-PC backup & team permissions). Switch anytime from the top bar or Cloud / Preferences.', '（モバイル同期・暗号化バックアップ・チーム権限）に対応。上部バーや設定からいつでも切替できます。', '(모바일 메모 동기화, 암호화 백업, 팀 권한 포함). 상단 바나 협업/환경설정에서 언제든 전환할 수 있습니다.'],
    '提示：若本机系统日期与证书不一致或使用自签/内网证书，请校对系统时间，或勾选上方「允许自签/跳过 TLS 校验」后重试。': ['Tip: If using a self-signed/LAN cert or mismatched clock, check system time or enable “Allow self-signed / skip TLS” above.', 'ヒント：自己署名・LAN 証明書の場合は時刻を確認するか、上の「TLS 検証をスキップ」を有効にして再試行してください。', '팁: 자체 서명/사설 인증서 사용 시 시스템 날짜를 확인하거나 위의 「자체 서명 허용 / TLS 검증 건너뛰기」를 체크하세요.'],
    '已有账号登录': ['Sign In', 'ログイン', '기존 계정 로그인'],
    '首次初始化管理员': ['Initialize Admin', '管理者初期設定', '최초 관리자 설정'],
    '首次连接全新云端服务器时，请在此创建总导演管理员账号与密码（设置后手机端和桌面端均使用此账号登录）。': ['When connecting a fresh cloud server, create the Director Admin account here (shared by desktop & mobile).', '新しいクラウドサーバー接続時に管理者アカウントを作成します（PC・モバイル共通）。', '새 클라우드 서버 최초 연결 시 총감독 관리자 계정을 생성합니다 (PC/모바일 공용).'],
    '管理员用户名': ['Admin Username', '管理者ユーザー名', '관리자 아이디'],
    '显示名称': ['Display Name', '表示名', '표시 이름'],
    '管理员密码（至少 6 位）': ['Admin Password (6+ chars)', '管理者パスワード（6文字以上）', '관리자 비밀번호 (6자 이상)'],
    '创建管理员并登录': ['Create Admin & Sign In', '管理者を作成してログイン', '관리자 생성 및 로그인'],
    '用户名': ['Username', 'ユーザー名', '아이디'],
    '密码': ['Password', 'パスワード', '비밀번호'],
    '登录服务器': ['Sign In to Server', 'サーバーにログイン', '서버 로그인'],
    '当前已登录账号': ['Signed-in Account', 'ログイン中のアカウント', '현재 로그인 계정'],
    '退出登录': ['Sign Out', 'ログアウト', '로그아웃'],
    '云端服务器配置': ['Cloud Server Settings', 'クラウドサーバー設定', '클라우드 서버 설정'],
    '服务器类型 / 服务商': ['Server Type / Provider', 'サーバー種別', '서버 유형 / 제공사'],
    '允许自签 / 内网证书（跳过 TLS 校验）': ['Allow self-signed / LAN certificate (skip TLS check)', '自己署名／LAN 証明書を許可（TLS 検証スキップ）', '자체 서명 / 사설 인증서 허용 (TLS 검증 건너뛰기)'],
    '保存配置': ['Save Config', '設定を保存', '설정 저장'],
    '测试连通性': ['Test Connection', '接続テスト', '연결 테스트'],
    '请先在「连接与登录」中登录云端服务器，即可接收手机伴侣端上传的创意灵感。': ['Sign in under “Connect & Sign In” first to receive ideas from the mobile companion app.', '先に「接続とログイン」でサインインすると、モバイルからのアイデアを受信できます。', '먼저 「연결 및 로그인」에서 로그인하면 모바일 앱에서 보낸 아이디어를 받을 수 있습니다.'],
    '← 返回灵感列表': ['← Back to Inbox', '← リストへ戻る', '← 목록으로 돌아가기'],
    '复制正文': ['Copy Text', '本文をコピー', '본문 복사'],
    '导入为新创意': ['Import as New Idea', '新規アイデアとして取込', '새 아이디어로 가져오기'],
    '导入并孵化项目': ['Import & Incubate Project', '取込してプロジェクト化', '가져와서 프로젝트로 전환'],
    '编辑与查看灵感': ['View & Edit Idea', 'アイデアを表示・編集', '아이디어 보기 및 편집'],
    '灵感标题': ['Idea Title', 'タイトル', '아이디어 제목'],
    '创意正文': ['Idea Notes', '本文', '아이디어 본문'],
    '标签（空格或逗号分隔）': ['Tags (space or comma separated)', 'タグ（スペースまたはカンマ区切り）', '태그 (공백 또는 쉼표 구분)'],
    '保存修改到云端': ['Save Changes to Cloud', 'クラウドへ保存', '클라우드에 저장'],
    '删除此灵感': ['Delete Idea', '削除', '아이디어 삭제'],
    '✦ 文本灵感': ['✦ Text Idea', '✦ テキストメモ', '✦ 텍스트 아이디어'],
    '查看/编辑': ['View / Edit', '表示・編集', '보기 / 편집'],
    '当前筛选下暂无灵感。在手机浏览器访问': ['No ideas match this filter. Open your mobile browser at', '該当するメモはありません。スマホでアクセス：', '해당 필터에 아이디어가 없습니다. 모바일 브라우저에서 접속:'],
    '写入灵感或分享手机备忘录即可同步到这里。': ['to jot ideas or share notes straight here.', 'からメモを送るとここへ同期されます。', '에서 메모를 작성하거나 공유하면 여기로 동기화됩니다.'],
    '导入选中为新创意': ['Import Selected as Ideas', '選択を新規アイデア化', '선택 항목 새 아이디어로 가져오기'],
    '导入并直接孵化项目': ['Import & Incubate', '取込してプロジェクト化', '가져와서 바로 프로젝트화'],
    '未读': ['Unread', '未読', '읽지 않음'],
    '已导入': ['Imported', '取込済', '가져옴'],
    '全量拉取': ['Full Pull', 'フル取得', '전체 가져오기'],
    '极速拉取(按需原片)': ['Fast Pull (On-Demand)', '高速取得（オンデマンド）', '초고속 가져오기 (온디맨드)'],
    '云端暂无已备份项目，可先在上方上传本地项目。': ['No backed-up projects on cloud yet — upload a local project above first.', 'クラウドにバックアップ済みプロジェクトはありません。上からアップロードしてください。', '클라우드에 백업된 프로젝트가 없습니다. 위에서 로컬 프로젝트를 먼저 업로드하세요.'],
    '登录后可查看与拉取云端服务器上的项目。': ['Sign in to browse and pull projects from your cloud server.', 'ログインするとクラウド上のプロジェクトを閲覧・取得できます。', '로그인하면 클라우드 서버의 프로젝트를 조회하고 가져올 수 있습니다.'],
    '上传本地项目到云端服务器（SHA-256 秒传去重 + 4MB 分片断点续传）': ['Upload local projects to cloud (SHA-256 dedup + 4MB resumable chunks)', 'ローカルプロジェクトをアップロード（SHA-256 重複排除・再開対応）', '로컬 프로젝트 클라우드 업로드 (SHA-256 중복 제거 + 4MB 이어올리기)'],
    '暂无本地项目': ['No local projects', 'ローカルプロジェクトなし', '로컬 프로젝트 없음'],
    '增量上传备份': ['Incremental Upload', '差分アップロード', '증분 업로드 백업'],
    '刷新云端列表': ['Refresh Cloud List', 'クラウド一覧を更新', '클라우드 목록 새로고침'],
    '云端项目列表（在新电脑一键拉取继续制作）': ['Cloud Projects (One-click pull on any PC)', 'クラウド一覧（別PCでワンクリック取得）', '클라우드 프로젝트 목록 (새 PC에서 원클릭 가져오기)'],
    '多网盘冷备与归档导出': ['Multi-Drive Cold Backup & Export', 'クラウドストレージ冷保存・書き出し', '멀티 드라이브 백업 및 아카이브 내보내기'],
    '选择备份网盘 / 通道': ['Backup Target / Channel', 'バックアップ先', '백업 드라이브 / 채널 선택'],
    'WebDAV 服务地址': ['WebDAV Server URL', 'WebDAV URL', 'WebDAV 서버 주소'],
    '账号 / 用户名': ['Account / Username', 'アカウント / ユーザー名', '계정 / 아이디'],
    '密码 / 应用授权码': ['Password / App Token', 'パスワード / アプリトークン', '비밀번호 / 앱 토큰'],
    '保存网盘配置': ['Save Drive Config', '設定を保存', '드라이브 설정 저장'],
    '导出当前项目到此网盘': ['Export Current Project to Drive', '現在プロジェクトを書き出し', '현재 프로젝트를 이 드라이브로 내보내기'],
    '网盘本地同步目录': ['Local Cloud-Sync Folder', 'ローカル同期フォルダ', '로컬 동기화 폴더'],
    '保存目录配置': ['Save Folder Config', 'フォルダ設定を保存', '폴더 설정 저장'],
    '导出当前项目到同步目录': ['Export Project to Sync Folder', '同期フォルダへ書き出し', '동기화 폴더로 내보내기'],
    '请先登录云端服务器后使用端到端加密配置保险库。': ['Sign in to your cloud server first to use the E2E encrypted vault.', '暗号化ボールトを使うには先にログインしてください。', '종단간 암호화 볼트를 사용하려면 먼저 클라우드 서버에 로그인하세요.'],
    '软件配置与 API 密钥端到端加密保险库（AES-256-GCM）': ['End-to-End Encrypted Config & API Key Vault (AES-256-GCM)', '設定・APIキー エンドツーエンド暗号化ボールト（AES-256-GCM）', '설정 및 API 키 종단간 암호화 볼트 (AES-256-GCM)'],
    '所有 API 密钥、模型路由、提示词库和界面偏好均在': ['All API keys, model routes, prompt libraries & preferences are', 'すべての API キー・モデル設定・プロンプト集・環境設定は', '모든 API 키, 모델 라우팅, 프롬프트 라이브러리 및 환경설정은'],
    '本机加密': ['encrypted locally', 'ローカルで暗号化', '로컬에서 암호화'],
    '后再上传至云端，服务器仅保存密文。换新电脑后登录并输入同一密码即可完整还原。': ['before upload — the server stores ciphertext only. Sign in on a new PC with the same passphrase to restore.', 'してからアップロードされ、サーバーには暗号文のみ保存されます。別PCで同じパスワードを入れれば復元できます。', '된 후 업로드되며 서버에는 암호문만 저장됩니다. 새 PC에서 같은 암호로 완전히 복원할 수 있습니다.'],
    '独立保险库密码（建议 8 位以上，切勿遗忘）': ['Vault Passphrase (8+ chars recommended — do not forget)', 'ボールト専用パスワード（8文字以上推奨）', '별도 볼트 암호 (8자 이상 권장, 분실 주의)'],
    '加密并上传本机配置与 API': ['Encrypt & Upload Local Config', '暗号化してクラウドへアップロード', '암호화 후 로컬 설정 및 API 업로드'],
    '从云端拉取并解密还原': ['Pull & Decrypt from Cloud', 'クラウドから復号して復元', '클라우드에서 복호화 복원'],
    '仅管理员账户可访问成员与权限管理。': ['Only admin accounts can manage members & permissions.', 'メンバーと権限の管理は管理者のみ利用できます。', '관리자 계정만 멤버 및 권한 관리에 접근할 수 있습니다.'],
    '已禁用': ['Disabled', '無効', '비활성화됨'],
    '配置权限': ['Permissions', '権限設定', '권한 설정'],
    '无权限': ['No Access', '権限なし', '권한 없음'],
    '仅查看与批注': ['View & Comment Only', '閲覧・注釈のみ', '보기 및 메모만'],
    '可编辑与上传': ['Edit & Upload', '編集・アップロード可', '편집 및 업로드 가능'],
    '允许导演终审定级': ['Allow Director Final Sign-off', '監督最終承認を許可', '감독 최종 승인 허용'],
    '新建协作成员': ['Add Team Member', 'メンバー追加', '협업 멤버 추가'],
    '初始密码': ['Initial Password', '初期パスワード', '초기 비밀번호'],
    '协作成员': ['Member', 'メンバー', '협업 멤버'],
    '管理员': ['Admin', '管理者', '관리자'],
    '创建账户': ['Create Account', 'アカウント作成', '계정 생성'],
    '按「项目 × 环节」分配细粒度权限': ['Assign granular permissions per Project × Stage', 'プロジェクト × 工程ごとの詳細権限を設定', '프로젝트 × 단계별 세부 권한 할당'],
    '保存权限矩阵': ['Save Permissions', '権限を保存', '권한 매트릭스 저장'],
    '访问与编辑权限': ['Access & Edit Level', 'アクセス・編集権限', '접근 및 편집 권한'],
    '终审权': ['Final Sign-off', '最終承認', '최종 승인권'],
    '先在上方创建至少一个普通协作成员，即可按环节分配权限。': ['Create at least one team member above to assign per-stage permissions.', '上でメンバーを作成すると工程ごとの権限を割り当てられます。', '위에서 일반 멤버를 하나 이상 생성하면 단계별 권한을 설정할 수 있습니다.'],
    '稍后再说': ['Later', 'あとで', '나중에'],
    '未读手机灵感': ['Unread mobile ideas', '未読モバイルメモ', '읽지 않은 모바일 아이디어'],
    '设置管理员密码': ['Set admin password', '管理者パスワードを設定', '관리자 비밀번호 설정'],
    '输入用户名': ['Enter username', 'ユーザー名を入力', '아이디 입력'],
    '输入密码': ['Enter password', 'パスワードを入力', '비밀번호 입력'],
    '输入标题': ['Enter title', 'タイトルを入力', '제목 입력'],
    '输入创意正文…': ['Write idea notes…', 'アイデア本文を入力…', '아이디어 본문 입력…'],
    '例如 赛博 悬疑': ['e.g. cyber thriller', '例: サイバー サスペンス', '예: 사이버 스릴러'],
    '状态筛选': ['Filter by status', '状態フィルタ', '상태 필터'],
    '视图模式': ['View mode', '表示モード', '보기 모드'],
    '输入 WebDAV 用户名': ['WebDAV username', 'WebDAV ユーザー名', 'WebDAV 아이디 입력'],
    '留空保持已保存': ['Leave blank to keep saved', '空欄で保存済みを維持', '비워 두면 기존 값 유지'],
    '输入加密/解密保险库密码': ['Enter vault passphrase', 'ボールトパスワードを入力', '암호화/복호화 볼트 암호 입력'],
    '至少 6 位': ['At least 6 chars', '6文字以上', '6자 이상'],
    '云端同步与协作中心': ['Cloud Sync & Team Center', 'クラウド同期・協業センター', '클라우드 동기화 및 협업 센터'],
    '已切换为「本地单机模式」（完全离线运行）': ['Switched to Local Offline Mode', 'ローカル単独モードへ切替（完全オフライン）', '로컬 오프라인 모드로 전환됨'],
    '已切换为「云端协作模式」': ['Switched to Cloud Collaboration Mode', 'クラウド協業モードへ切替', '클라우드 협업 모드로 전환됨'],
    '云端协作模式（点击打开云端同步与团队协作中心）': ['Cloud Mode (click to open Cloud & Team Center)', 'クラウド協業モード（クリックで管理画面を開く）', '클라우드 협업 모드 (클릭하여 협업 센터 열기)'],
    '切换为本地单机模式（纯离线运行）': ['Switch to Local Offline Mode', 'ローカル単独モードへ切替', '로컬 오프라인 모드로 전환'],
    '当前已是本地单机模式': ['Already in Local Offline Mode', '既にローカル単独モードです', '이미 로컬 오프라인 모드입니다'],
    '当前账号无此环节访问权限': ['Your account does not have access to this stage', 'この工程へのアクセス権限がありません', '현재 계정은 이 단계에 접근 권한이 없습니다'],

    // ===== P1: 全环节时间轴音画升级 & 换配乐 (timeline-audio-pro.js) =====
    '换配乐': ['Swap Score', '音楽変更', '음악 교체'],
    '换曲 ▾': ['Score ▾', '曲変更 ▾', '곡 교체 ▾'],
    '换配乐 ▾': ['Score ▾', '曲変更 ▾', '음악 교체 ▾'],
    '全局静音': ['Mute All', '全体ミュート', '전체 음소거'],
    '全部静音': ['Mute All', '全体ミュート', '전체 음소거'],
    '轨道高度': ['Track Height', 'トラック高さ', '트랙 높이'],
    '横向缩放': ['Time Zoom', '横ズーム', '가로 확대'],
    '增高轨道': ['Increase track height', 'トラックを高く', '트랙 높이 늘리기'],
    '降低轨道': ['Decrease track height', 'トラックを低く', '트랙 높이 줄이기'],
    '选区 → 09': ['Send → 09', '選択 → 09', '선택 → 09'],
    '+ 新增音轨': ['+ Audio Track', '+ 音声トラック', '+ 오디오 트랙'],
    '＋ 音轨': ['+ Track', '＋ 音声', '＋ 트랙'],
    'M 静音': ['M Mute', 'M ミュート', 'M 음소거'],
    'S 独奏': ['S Solo', 'S ソロ', 'S 솔로'],
    '＋ 加音频': ['+ Add Audio', '＋ 音声追加', '＋ 오디오 추가'],
    '🔊 音效轨': ['🔊 SFX Track', '🔊 効果音トラック', '🔊 효과음 트랙'],
    '🎵 音乐轨': ['🎵 Music Track', '🎵 音楽トラック', '🎵 음악 트랙'],
    '🎙 旁白/配音轨': ['🎙 Voiceover Track', '🎙 ナレーション', '🎙 내레이션/보이스 트랙'],
    '轨道名称（可选，留空自动编号）': ['Track name (optional, auto-numbered if blank)', 'トラック名（任意・空欄で自動採番）', '트랙 이름 (선택 사항, 비우면 자동 번호)'],
    '轨道名称': ['Track Name', 'トラック名', '트랙 이름'],
    '例如：环境底噪 / BGM 过渡 / 旁白': ['e.g. Ambience / BGM Transition / VO', '例: 環境音 / BGM つなぎ / セリフ', '예: 환경음 / BGM 전환 / 내레이션'],
    '添加轨道': ['Add Track', 'トラック追加', '트랙 추가'],
    '确认删除': ['Confirm Delete', '削除を確定', '삭제 확인'],
    '删除轨道仅移除时间轴上的排列，不会删除磁盘上的原始音频文件。': ['Deleting a track only removes it from the timeline — original audio files on disk are kept.', 'トラック削除はタイムライン配置のみ削除し、元ファイルは保持されます。', '트랙 삭제는 타임라인 배치만 제거하며 디스크의 원본 오디오 파일은 보존됩니다.'],
    '✓ 已采用': ['✓ Active', '✓ 採用中', '✓ 적용됨'],
    '▶ 试听': ['▶ Audition', '▶ 試聴', '▶ 미리듣기'],
    '■ 停止': ['■ Stop', '■ 停止', '■ 정지'],
    '替换音乐轨': ['Replace Music', '音楽を置換', '음악 트랙 교체'],
    '秒切替换': ['Instant Swap', '即座に置換', '즉시 교체'],
    '替换现有音乐': ['Replace existing music', '既存の音楽を置換', '기존 음악 교체'],
    '追加到当前位置': ['Append at playhead', '再生位置に追加', '현재 위치에 추가'],
    '自动渲染 48kHz WAV 并同步波形': ['Auto-renders 48kHz WAV & syncs waveform', '48kHz WAV を自動書き出し＆波形同期', '48kHz WAV 자동 렌더링 및 파형 동기화'],
    '直接替换，无需重新渲染': ['Swap instantly without re-rendering', '再レンダリング不要で即座に切替', '재렌더링 없이 즉시 교체'],
    '正在渲染 48 kHz 立体声配乐…': ['Rendering 48 kHz stereo score…', '48 kHz ステレオ楽曲を書き出し中…', '48 kHz 스테레오 음악 렌더링 중…'],
    '请勿关闭此窗口，渲染完成后将自动替换音乐轨并更新波形。': ['Please keep this dialog open — the music track & waveform update automatically when done.', '完了すると自動で音楽トラックと波形を更新します。ウィンドウを閉じないでください。', '창을 닫지 마세요. 렌더링이 완료되면 음악 트랙과 파형이 자동 업데이트됩니다.'],
    '09 配乐台暂无已生成方案。可先点击右侧「前往 09 配乐台」创作后再回来一键切换。': ['No generated scores from 09 Score Desk yet. Click “Open 09 Score Desk” to compose one first.', '09 スコア制作の楽曲がまだありません。「09 スコア制作へ」から作成してください。', '09 스코어 데스크에서 생성된 곡이 없습니다. 「09 스코어 데스크 열기」에서 먼저 작곡하세요.'],
    '前往 09 配乐台': ['Open 09 Score Desk', '09 スコア制作へ', '09 스코어 데스크 열기'],
    '换配乐 · 选择并替换音乐方案': ['Swap Score · Choose & Replace Music', '音楽切替 · スコア案を選択', '음악 교체 · 음악 버전 선택'],
    '音乐': ['Music', '音楽', '음악'],
    '旁白': ['Voiceover', 'ナレーション', '내레이션'],
    '请先打开时间轴视图': ['Open Timeline view first', '先にタイムライン表示を開いてください', '먼저 타임라인 보기를 여세요'],
    '请先切换到时间轴视图': ['Switch to Timeline view first', '先にタイムライン表示へ切り替えてください', '먼저 타임라인 보기로 전환하세요'],
    '准备中…': ['Preparing…', '準備中…', '준비 중…'],
    '正在试听（实时声场引擎）…': ['Auditioning via live score engine…', 'リアルタイム音源で試聴中…', '실시간 스코어 엔진으로 미리 듣는 중…'],
    '正在试听项目音频文件…': ['Auditioning project audio file…', '音声ファイルを試聴中…', '프로젝트 오디오 파일 미리 듣는 중…'],
    '该音频文件无法播放。': ['Unable to play this audio file.', 'この音声ファイルを再生できません。', '이 오디오 파일을 재생할 수 없습니다.'],
    '配乐模块尚未就绪，请稍候重试': ['Score module not ready yet — please retry shortly', 'スコアモジュール準備中です。少し待って再試行してください', '스코어 모듈이 아직 준비되지 않았습니다. 잠시 후 다시 시도하세요'],
    '写入中…': ['Writing…', '書き込み中…', '저장 중…'],
    '开场': ['Opening', 'オープニング', '오프닝'],

    // ===== P1: 06 审片灯箱 & 07 审片室 & 07 成片 =====
    'A|B 对比': ['A|B Compare', 'A|B 比較', 'A|B 비교'],
    '洋葱皮': ['Onion Skin', 'オニオンスキン', '어니언 스킨'],
    '安全框': ['Safe Guides', '安全枠', '안전 프레임'],
    '🎨 批注': ['🎨 Draw', '🎨 注釈', '🎨 그리기'],
    '保存批注': ['Save Notes', '注釈を保存', '메모 저장'],
    '清空': ['Clear', 'クリア', '지우기'],
    '1 通过': ['1 Approve', '1 承認', '1 승인'],
    '2 修改': ['2 Revise', '2 修正', '2 수정'],
    '3 重审': ['3 Re-review', '3 再審査', '3 재검토'],
    '跨环节血缘图谱': ['Cross-Stage Lineage Graph', '工程横断リネージュ図', '단계 간 계보 그래프'],
    '上游依赖': ['Upstream', '上流依存', '상위 의존'],
    '下游受影响': ['Downstream Impacted', '下流への影響', '하위 영향'],
    'A/B 卷帘版本对比': ['A/B wipe version comparison', 'A/B ワイプバージョン比較', 'A/B 와이프 버전 비교'],
    '叠加前一镜洋葱皮': ['Overlay previous shot onion skin', '前カットのオニオンスキンを表示', '이전 샷 어니언 스킨 겹치기'],
    '切换安全框与构图辅助线': ['Toggle safe frames & composition guides', '安全枠と構図ガイドを切替', '안전 프레임 및 구도 가이드 전환'],
    '在画面上直接手绘批注 ([ ] 粗细 / X 换色)': ['Sketch directly on frame ([ ] size / X color)', '画面に直接描画（[ ] 太さ / X 色切替）', '화면에 직접 그리기 ([ ] 굵기 / X 색상)'],
    '快捷键 1：通过并下一张': ['Shortcut 1: Approve & Next', 'ショートカット 1：承認して次へ', '단축키 1: 승인 후 다음'],
    '快捷键 2：退回修改': ['Shortcut 2: Request Revision', 'ショートカット 2：修正差し戻し', '단축키 2: 수정 요청'],
    '快捷键 3：标记待重审': ['Shortcut 3: Flag Re-review', 'ショートカット 3：再審査マーク', '단축키 3: 재검토 표시'],
    '版本 A': ['Version A', 'バージョン A', '버전 A'],
    '洋葱皮上一帧': ['Onion skin prev frame', 'オニオンスキン前フレーム', '어니언 스킨 이전 프레임'],
    '请先在画面上绘制批注轨迹': ['Sketch on the frame first before saving', '先に画面へ注釈を描いてください', '먼저 화면에 메모를 그려 주세요'],
    '已保存帧批注到当前卡片审阅记录': ['Frame annotation saved to card review log', 'フレーム注釈をレビュー履歴に保存しました', '프레임 주석이 카드 검토 기록에 저장됨'],
    '当前卡片暂无历史版本或备选素材可对比': ['No alternate versions or takes to compare yet', '比較できる別バージョンや素材がありません', '비교할 이전 버전이나 대체 소재가 없습니다'],
    '已在第一张，暂无上一镜可叠加': ['Already on the first card — no previous shot to overlay', '最初のカードのため前カットがありません', '첫 번째 카드라 이전 샷이 없습니다'],
    '穿帮': ['Continuity', 'ミス/破綻', '옥에 티'],
    '表演': ['Acting', '演技', '연기'],
    '光影色彩': ['Lighting & Color', '光影・色彩', '조명/색감'],
    '剪辑节奏': ['Pacing', '編集リズム', '편집 리듬'],
    '声音': ['Audio', '音響', '사운드'],
    '拉片笔记': ['Study Notes', '分析メモ', '분석 노트'],
    '未分类': ['Uncategorized', '未分類', '미분류'],
    '单帧': ['1f', '単フレーム', '1프레임'],
    '保持 2f': ['Hold 2f', '2f 保持', '2f 유지'],
    '保持 4f': ['Hold 4f', '4f 保持', '4f 유지'],
    '保持 8f': ['Hold 8f', '8f 保持', '8f 유지'],
    '当前区间': ['Current Range', '現在区間', '현재 구간'],
    '全部分类': ['All Categories', '全カテゴリ', '전체 분류'],
    '只看未解决': ['Open Only', '未解決のみ', '미해결만'],
    '新建批注': ['New Note', '新規注釈', '새 메모'],
    '暂无匹配的批注（开启上方画笔可直接逐帧涂鸦）': ['No matching notes yet (enable brush above to draw frame-by-frame)', '該当する注釈はありません（上のブラシでフレーム描画できます）', '일치하는 메모 없음 (위 브러시로 프레임별 드로잉 가능)'],
    '返回 Esc': ['Back Esc', '戻る Esc', '돌아가기 Esc'],
    '画笔自动绑定当前帧，切帧即消失（支持逐帧动画反馈）': ['Brush binds to current frame and clears on frame step (frame-by-frame animation notes)', 'ブラシは現在フレームに紐づき、切替で消えます（コマ単位の演出指示向け）', '브러시는 현재 프레임에 고정되며 프레임 이동 시 사라집니다 (프레임별 애니메이션 피드백)'],
    '手绘涂鸦停留帧数（默认单帧逐帧绘制）': ['Draw-over hold duration (default 1 frame)', '描画の保持フレーム数（既定 1f）', '드로잉 유지 프레임 수 (기본 1프레임)'],
    '涂鸦停留帧数': ['Hold Frames', '保持フレーム', '유지 프레임'],
    '绘制时淡透显示前后 2 帧涂鸦，方便检查动画弧线与间距（快捷键 G）': ['Ghost previous/next 2 draw-over frames to inspect animation arcs & spacing (G)', '前後 2 フレームの描画を透かし表示し、軌道と間隔を確認（G）', '앞뒤 2프레임 드로잉을 반투명 표시해 애니메이션 아크와 간격 확인 (G)'],
    '撤销当前帧涂鸦（Ctrl+Z）': ['Undo frame stroke (Ctrl+Z)', '現在フレーム描画を元に戻す（Ctrl+Z）', '현재 프레임 드로잉 실행 취소 (Ctrl+Z)'],
    '重做当前帧涂鸦（Ctrl+Y / Ctrl+Shift+Z）': ['Redo frame stroke (Ctrl+Y / Ctrl+Shift+Z)', '現在フレーム描画をやり直す（Ctrl+Y）', '현재 프레임 드로잉 다시 실행 (Ctrl+Y)'],
    '清空当前帧涂鸦（保留文字意见，可 Ctrl+Z 撤销）': ['Clear strokes on this frame (keeps text note, undoable via Ctrl+Z)', '現在フレームの描画を消去（テキスト保持・Ctrl+Z 可）', '현재 프레임 드로잉 지우기 (텍스트 유지, Ctrl+Z 가능)'],
    '导入本地影片进入拉片学习模式': ['Import a local video for frame-by-frame study mode', 'ローカル動画を読み込んでフレーム分析モードへ', '로컬 영상을 가져와 프레임 분석 모드로 진입'],
    '复制全部逐帧批注为 Markdown': ['Copy all frame notes as Markdown', '全フレーム注釈を Markdown でコピー', '모든 프레임 메모를 Markdown으로 복사'],
    '输入当前帧意见…（M）': ['Add note for this frame… (M)', 'このフレームのメモを入力…（M）', '현재 프레임 의견 입력… (M)'],
    '播放进度': ['Playhead', '再生位置', '재생 위치'],
    '跳到上一处批注/涂鸦帧（快捷键 , ）': ['Jump to previous note/drawing frame ( , )', '前の注釈/描画フレームへ（ , ）', '이전 메모/드로잉 프레임으로 이동 ( , )'],
    '跳到下一处批注/涂鸦帧（快捷键 . ）': ['Jump to next note/drawing frame ( . )', '次の注釈/描画フレームへ（ . ）', '다음 메모/드로잉 프레임으로 이동 ( . )'],
    '播放倍速': ['Playback Speed', '再生速度', '재생 속도'],
    '编辑批注': ['Edit Note', '注釈を編集', '메모 편집'],
    '确定删除该条批注？': ['Delete this annotation?', 'この注釈を削除しますか？', '이 메모를 삭제할까요?'],
    '影片加载失败，请检查文件路径与视频编码。': ['Failed to load video — check file path & codec.', '動画の読み込みに失敗しました。パスとコーデックを確認してください。', '영상 로드 실패. 파일 경로와 코덱을 확인하세요.'],
    '正在读取学习记录…': ['Loading study sessions…', '学習履歴を読み込み中…', '분석 기록 불러오는 중…'],
    '定版': ['Master Cut', '定版', '최종본'],
    '布局': ['Layout', 'レイアウト', '레이아웃'],
    '成片分类': ['Delivery Category', '完成版カテゴリ', '완성본 분류'],
    '点击进入拉片审片室': ['Click to open Screening Room', 'クリックで試写室を開く', '클릭하여 시사실 열기'],
    '时间轴装填源': ['Timeline Source', 'タイムラインソース', '타임라인 소스'],
    '切换母版': ['Switch Master', 'マスター切替', '마스터 전환'],
    '点击继续拉片学习': ['Click to resume frame study', 'クリックで分析を再開', '클릭하여 프레임 분석 이어하기'],
    '还没有学习记录，导入影片开始拉片。': ['No study sessions yet — import a film to start.', '学習履歴がありません。動画を読み込んで始めましょう。', '아직 분석 기록이 없습니다. 영상을 가져와 시작하세요.'],
    '学习记录读取失败': ['Failed to load study records', '学習履歴の読込に失敗しました', '분석 기록 불러오기 실패'],

    // ===== P1: 02 剧本笔记 / 批注 / 资产入库 / 复用到下一镜 / 双Take对比 =====
    '创作笔记': ['Script Notes', '執筆メモ', '창작 노트'],
    '＋ 笔记': ['+ Note', '＋ メモ', '＋ 노트'],
    '一般': ['Normal', '通常', '일반'],
    '关注': ['Watch', '注目', '관심'],
    '重要': ['Important', '重要', '중요'],
    '保存笔记': ['Save Note', 'メモを保存', '노트 저장'],
    '暂无笔记': ['No notes yet', 'メモはありません', '노트 없음'],
    '给 Agent 的提示': ['Prompt for Agent', 'Agent への指示', 'Agent에게 보낼 지시'],
    '发送到当前环节': ['Send to Current Stage', '現在工程へ送信', '현재 단계로 전송'],
    'Agent 协作': ['Agent Workshop', 'Agent 協働', 'Agent 협업'],
    '复制原文': ['Copy Excerpt', '原文をコピー', '원문 복사'],
    '新增笔记': ['New Note', 'メモを追加', '노트 추가'],
    '收起笔记分栏': ['Collapse notes pane', 'メモ欄を閉じる', '노트 패널 접기'],
    '笔记重要程度': ['Note priority', '重要度', '노트 중요도'],
    '笔记内容': ['Note content', 'メモ内容', '노트 내용'],
    '写下修改想法或待办…': ['Write revision notes or to-dos…', '修正案やメモを入力…', '수정 아이디어나 할 일 작성…'],
    '编辑笔记': ['Edit Note', 'メモを編集', '노트 편집'],
    '删除笔记': ['Delete Note', 'メモを削除', '노트 삭제'],
    '定位到剧本原文': ['Jump to script line', '脚本の原文へ移動', '대본 원문으로 이동'],
    '例如：这段对白怎样更符合人物的语气？': ['e.g. How can this dialogue better fit the character’s voice?', '例: この台詞をキャラらしく自然にするには？', '예: 이 대사를 캐릭터 말투에 더 맞게 다듬으려면?'],
    '放弃这条笔记尚未保存的修改？': ['Discard unsaved edits to this note?', '未保存の変更を破棄しますか？', '저장되지 않은 변경 내용을 버릴까요?'],
    '删除这条创作笔记？': ['Delete this script note?', 'このメモを削除しますか？', '이 노트를 삭제할까요?'],
    '已保存到当前项目': ['Saved to current project', '現在のプロジェクトに保存しました', '현재 프로젝트에 저장됨'],
    '请先在剧本正文中选中要讨论的文字': ['Select script text first to discuss with Agent', '先に脚本内で議論する箇所を選択してください', '먼저 대본에서 논의할 텍스트를 선택하세요'],
    '当前环节对话尚未就绪，请重试': ['Stage chat not ready yet — please retry', '工程チャットが準備中です。再試行してください', '현재 단계 채팅이 아직 준비되지 않았습니다. 다시 시도하세요'],
    '复制失败': ['Copy failed', 'コピー失敗', '복사 실패'],
    '显示正文批注': ['Show inline annotations', '本文注釈を表示', '본문 주석 표시'],
    '下划线样式': ['Underline Style', '下線スタイル', '밑줄 스타일'],
    '虚线': ['Dashed', '破線', '파선'],
    '点线': ['Dotted', '点線', '점선'],
    '实线': ['Solid', '実線', '실선'],
    '下划线颜色': ['Underline Color', '下線の色', '밑줄 색상'],
    '这是一段有笔记的剧本原文。': ['Sample script passage with an attached note.', 'メモが付いた脚本テキストのサンプルです。', '노트가 연결된 대본 원문 예시입니다.'],
    '保存设置': ['Save Settings', '設定を保存', '설정 저장'],
    '继续编辑': ['Keep Editing', '編集を続ける', '계속 편집'],
    '请先点选要填色的单元格': ['Select a cell to color first', '先に着色するセルを選択してください', '색칠할 셀을 먼저 선택하세요'],
    '粘贴文本或链接': ['Paste Text or URL', 'テキスト/URLを貼付', '텍스트 또는 링크 붙여넣기'],
    '加入待入库列表': ['Add to Import Queue', '取込リストへ追加', '가져오기 대기열 추가'],
    '目标环节': ['Target Stage', '取り込み先工程', '대상 단계'],
    '入库方式': ['Import Mode', '取り込み方法', '가져오기 방식'],
    '每个文件新建一张卡片': ['Create a new card per file', 'ファイルごとに新規カード作成', '파일마다 새 카드 생성'],
    '添加到已有卡片的备选素材': ['Add as alternate take to existing card', '既存カードの候補素材へ追加', '기존 카드의 후보 소재로 추가'],
    '保存为已有卡片的新版本': ['Save as new version of existing card', '既存カードの新バージョンとして保存', '기존 카드의 새 버전으로 저장'],
    '目标卡片': ['Target Card', '対象カード', '대상 카드'],
    '来源与备注': ['Source & Notes', 'ソースとメモ', '출처 및 메모'],
    '素材来源': ['Media Source', '素材ソース', '소재 출처'],
    '平台名称': ['Platform Name', 'プラットフォーム名', '플랫폼 이름'],
    '链接或任务号': ['URL or Task ID', 'URL / タスクID', '링크 또는 작업 ID'],
    '导演备注': ['Director Notes', '監督メモ', '감독 메모'],
    '入库': ['Import', '取り込み', '가져오기'],
    '新卡片名称': ['New card title', '新規カード名', '새 카드 이름'],
    '文本或链接': ['Text or URL', 'テキスト / URL', '텍스트 또는 링크'],
    '移除': ['Remove', '削除', '제거'],
    '正在复制素材…': ['Copying media…', '素材をコピー中…', '미디어 복사 중…'],
    '正在保存卡片…': ['Saving cards…', 'カードを保存中…', '카드 저장 중…'],
    '已入库': ['Imported', '取り込み完了', '가져오기 완료'],
    '从当前项目移除': ['Remove from project', 'プロジェクトから削除', '현재 프로젝트에서 제거'],
    '复用到下一镜': ['Reuse for Next Shot', '次カットへ再利用', '다음 샷에 재사용'],
    '来源素材': ['Source Take', '元素材', '원본 소재'],
    '目标镜头': ['Target Shot', '対象カット', '대상 샷'],
    '模板、参考版本与模型参数': ['Template, references & model params', 'テンプレート・参照・モデル設定', '템플릿, 참조 버전 및 모델 매개변수'],
    '生成时的实际提示词': ['Actual Prompt Used', '生成時の実プロンプト', '생성 시 실제 프롬프트'],
    '可以在原文中选中一段，再点「标为机位」或「标为动作」。没有对应原文时，新内容会另起一行。': ['Highlight a span and click “Mark Camera” or “Mark Action”. Unmatched text appends on a new line.', '原文の一部を選んで「カメラ指定」か「動き指定」を押します。該当がなければ改行して追加されます。', '원문 일부를 선택해 「카메라 지정」 또는 「동작 지정」을 누르세요. 대응 문구가 없으면 새 줄에 추가됩니다.'],
    '新机位': ['New Camera', '新しいカメラ', '새 카메라'],
    '标为机位': ['Mark Camera', 'カメラ指定', '카메라 지정'],
    '新动作': ['New Action', '新しい動き', '새 동작'],
    '标为动作': ['Mark Action', '動き指定', '동작 지정'],
    '发送到 API 画布': ['Send to API Canvas', 'API キャンバスへ送る', 'API 캔버스로 전송'],
    '同屏对比': ['Sync Compare', '同時比較', '동시 비교'],
    '选 2 至 4 个版本': ['Select 2–4 takes', '2〜4 バージョンを選択', '2~4개 버전 선택'],
    '同步播放': ['Sync Play', '同期再生', '동기 재생'],
    '同步暂停': ['Sync Pause', '同期一時停止', '동기 일시정지'],
    '生成差异': ['Gen Diff', '生成差分', '생성 차이'],
    '设为主素材': ['Set as Primary', 'メイン素材に設定', '메인 소재로 지정'],
    '放弃草稿': ['Discard Draft', '下書きを破棄', '초안 버리기'],
    '关闭对比': ['Close Compare', '比較を閉じる', '비교 닫기'],
    '对比版本': ['Compare Takes', '比較バージョン', '비교 버전'],
    '上一帧': ['Prev Frame', '前フレーム', '이전 프레임'],
    '下一帧': ['Next Frame', '次フレーム', '다음 프레임'],
    '同步播放位置': ['Sync playhead', '同期再生位置', '동기 재생 위치'],
    '画面批注': ['Frame Note', 'フレーム注釈', '화면 메모'],
    '为选中版本的当前画面写批注…': ['Write a note for this frame…', 'このフレームへの注釈を入力…', '선택 버전의 현재 프레임 메모 입력…'],
    '此版本的批注': ['Notes on this take', 'このバージョンの注釈', '이 버전의 메모'],
    '至少需要两个不同的素材': ['Need at least two distinct takes', '異なる素材が 2 つ以上必要です', '서로 다른 소재가 2개 이상 필요합니다'],
    '旧记录仅包含部分生成设置。': ['Legacy record contains partial generation params.', '旧記録には一部の生成設定のみ含まれます。', '이전 기록에는 일부 생성 설정만 포함되어 있습니다.'],
    '已记录的生成设置相同': ['Recorded generation settings are identical', '記録された生成設定は同一です', '기록된 생성 설정이 동일합니다'],
    '素材无法读取': ['Unable to read media', '素材を読み込めません', '소재를 읽을 수 없습니다'],
    '提示词模板': ['Prompt Template', 'プロンプトテンプレート', '프롬프트 템플릿'],
    '卡片描述与参考素材': ['Card Description & References', 'カード説明と参照素材', '카드 설명 및 참고 소재'],
    '使用参考映射与节拍': ['Use Ref Mapping & Beats', '参照マップとビートを使用', '참조 매핑 및 비트 사용'],
    '参考映射与节拍': ['Ref Mapping & Beats', '参照マップとビート', '참조 매핑 및 비트'],
    '保存镜头设置': ['Save Shot Settings', 'カット設定を保存', '샷 설정 저장'],
    '根据描述建议节拍': ['Suggest beats from description', '説明からビートを提案', '설명 기반 비트 제안'],
    '建议节拍': ['Suggest Beats', 'ビート提案', '비트 제안'],
    '采用节拍': ['Apply Beats', 'ビート採用', '비트 적용'],
    '提示词草稿': ['Prompt Draft', 'プロンプト下書き', '프롬프트 초안'],
    'AI 润色': ['AI Polish', 'AI ブラッシュアップ', 'AI 다듬기'],
    '✅ 七段式自检': ['✅ 7-Part Check', '✅ 7段式チェック', '✅ 7단식 점검'],
    '🔇 纯净无配乐': ['🔇 Zero-Music Mode', '🔇 音楽なしモード', '🔇 무음악 모드'],
    '查看发送全文': ['View Full Payload', '送信全文を確認', '전송 전문 보기'],
    'AI 建议': ['AI Suggestion', 'AI 提案', 'AI 제안'],
    '采用建议': ['Accept Suggestion', '提案を採用', '제안 적용'],
    '正在读取提示词库…': ['Loading Prompt Library…', 'プロンプト集を読込中…', '프롬프트 라이브러리 읽는 중…'],
    '发送到列表': ['Send to Form', 'フォームへ送信', '목록으로 전송'],
    '发送到内置画布': ['Send to Canvas', '内蔵キャンバスへ', '내장 캔버스로 전송'],
    '发送到其它画布': ['Send to External', '外部プラットフォームへ', '외부 캔버스로 전송'],
    '补连已有画布': ['Link Existing Canvas', '既存キャンバスに補完', '기존 캔버스 보완 연결'],
    '选择模板后，可在这里调整画面和约束': ['Choose a template, then refine visuals and constraints here', 'テンプレート選択後、ここで画面と制約を調整できます', '템플릿 선택 후 여기서 화면과 제약 조건을 조정하세요'],
    '参考用途 / 预演中的对应物': ['Ref role / previz mapping', '参照用途 / プリビズ対応', '참조 용도 / 프리비즈 대응'],
    '代理与资产的对应关系': ['Proxy-to-asset mapping', 'プロキシとアセットの対応', '프록시-에셋 대응 관계'],
    '节拍原文': ['Beat script', 'ビート原文', '비트 원문'],
    '文字参考': ['Text Reference', 'テキスト参照', '텍스트 참조'],
    '复制提示词': ['Copy Prompt', 'プロンプトをコピー', '프롬프트 복사'],
    '投放到外部平台': ['Send to Web AI', '外部 AI へ送る', '외부 플랫폼으로 전송'],
    '放入当前画布': ['Drop into Canvas', '現在のキャンバスへ配置', '현재 캔버스에 넣기'],
    '收起本次发送': ['Hide Staging Bar', '送信バーを閉じる', '전송 바 접기'],
    '素材环节': ['Media Stage', '素材工程', '소재 단계'],
    '卡片名称': ['Card Name', 'カード名', '카드 이름'],
    '搜索卡片名称': ['Search card names', 'カード名を検索', '카드 이름 검색'],
    '素材类型': ['Media Type', '素材種別', '소재 유형'],
    '全选本组': ['Select Group', 'グループ全選択', '그룹 전체 선택'],
    '提示词已复制，可粘贴到画布文本框': ['Prompt copied — paste into the web canvas box', 'コピーしました。キャンバス入力欄へ貼り付けられます', '프롬프트 복사됨 — 캔버스 입력란에 붙여넣으세요'],
    '画布导航': ['Canvas Minimap', 'ナビゲーター', '캔버스 탐색'],
    '适配全图': ['Fit All', '全体表示', '전체 맞춤'],
    '快速搜索节点类型…': ['Search node types…', 'ノードを検索…', '노드 유형 검색…'],
    '图像生成节点': ['Image Gen Node', '画像生成ノード', '이미지 생성 노드'],
    '视频生成节点': ['Video Gen Node', '動画生成ノード', '영상 생성 노드'],
    '音频 / 配音节点': ['Audio / Voice Node', '音声ノード', '오디오 / 보이스 노드'],
    '文本 / 剧本节点': ['Text / Script Node', 'テキストノード', '텍스트 / 대본 노드'],
    '参考素材上传节点': ['Media Upload Node', '素材アップロードノード', '참고 소재 업로드 노드'],
    '将选中节点编组': ['Group selected nodes', '選択ノードをグループ化', '선택 노드 그룹화'],
    '切换节点旁路 Bypass': ['Toggle node Bypass', 'バイパス切替', '노드 바이패스 전환'],
    '连接流式输出…': ['Connecting stream…', 'ストリーム接続中…', '스트림 연결 중…'],
    '⏹ 终止': ['⏹ Abort', '⏹ 中断', '⏹ 중지'],
    '编组': ['Group', 'グループ', '그룹'],
    '编组选中节点 (Ctrl+G)': ['Group selected (Ctrl+G)', '選択をグループ化 (Ctrl+G)', '선택 노드 그룹화 (Ctrl+G)'],
    '旁路': ['Bypass', 'バイパス', '바이패스'],
    '旁路选中节点 (Ctrl+Shift+D)': ['Bypass selected (Ctrl+Shift+D)', '選択をバイパス (Ctrl+Shift+D)', '선택 노드 바이패스 (Ctrl+Shift+D)'],
    '⏹ 全部终止': ['⏹ Abort All', '⏹ すべて中断', '⏹ 전체 중지'],
    '立即终止所有进行中的 AI 请求 (<50ms)': ['Immediately abort all active AI requests', '進行中の全 AI リクエストを即中断', '진행 중인 모든 AI 요청 즉시 중지'],
    '请先打开项目': ['Open a project first', '先にプロジェクトを開いてください', '먼저 프로젝트를 여세요'],
    '所有环节无积压待审与待重审卡片': ['Zero pending or stale cards across all stages', '全工程で未処理・再審査カードはありません', '모든 단계에 대기 또는 재검토 카드가 없습니다'],
    '当前所有卡片均已审阅完毕': ['All cards have been reviewed', 'すべてのカードがレビュー済みです', '모든 카드가 검토 완료되었습니다'],
    '暂无近期动态': ['No recent activity', '最近の活動はありません', '최근 활동 없음'],
    '审阅状态': ['Review Status', 'レビュー状態', '검토 상태'],
    '来源文件': ['Source File', '元ファイル', '원본 파일'],
    '备选': ['Alternates', '候補', '후보'],
    '当前筛选条件下暂无卡片': ['No cards match current filter', '条件に一致するカードがありません', '현재 필터에 맞는 카드가 없습니다'],
    '模型调用次数': ['Model Calls', 'モデル呼び出し数', '모델 호출 횟수'],
    '当前筛选范围暂无调用': ['No calls in this range', 'この範囲の呼び出しなし', '이 범위에 호출 기록 없음'],
    '审阅状态分布': ['Review Breakdown', 'レビュー分布', '검토 상태 분포'],
    '近14天制作活跃度': ['14-Day Activity', '直近14日の活動', '최근 14일 제작 활동'],
    '筛选卡片名称 / ID…': ['Filter card name / ID…', 'カード名 / ID で絞込…', '카드 이름 / ID 필터…'],
    '预览缩放': ['Preview Zoom', 'プレビュー拡縮', '미리보기 확대/축소'],
    '已孵化': ['Incubated', 'プロジェクト済', '프로젝트화됨'],
    '已保存模型选择': ['Model selection saved', 'モデル選択を保存しました', '모델 선택 저장됨'],
    '连接正常': ['Connected', '接続正常', '연결 정상'],
    '自定义图片': ['Custom Icon', 'カスタム画像', '사용자 지정 이미지'],
    '更换服务商图标': ['Change provider icon', 'アイコンを変更', '제공사 아이콘 변경'],
    '更换': ['Change', '変更', '변경'],
    '未配置 API': ['API Not Configured', 'API 未設定', 'API 미설정'],
    '对话': ['Chat', 'チャット', '대화'],

    // ===== P2: 独立子窗口 (API画布 / 提示词库 / 历史生成 / 管理 / 对比 / 提示词) =====
    'API 生成 — 导演工作台': ['API Generate — Director Workbench', 'API 生成 — Director Workbench', 'API 생성 — Director Workbench'],
    '双击/右键 · 添加节点菜单': ['Double-click / Right-click to add nodes', 'ダブルクリック／右クリックでノード追加', '더블클릭 / 우클릭으로 노드 추가'],
    '文本': ['Text', 'テキスト', '텍스트'],
    '上传': ['Upload', 'アップロード', '업로드'],
    'API 生成': ['API Generate', 'API 生成', 'API 생성'],
    '列表/表单': ['Form Mode', 'フォーム', '목록/폼'],
    '无限画布': ['Infinite Canvas', '無限キャンバス', '무한 캔버스'],
    '独立窗口 · 不遮挡主界面': ['Standalone window · Non-blocking', '独立ウィンドウ・メイン画面を遮りません', '독립 창 · 메인 화면 가리지 않음'],
    '生成目标': ['Target', '生成先', '생성 대상'],
    '新建卡片（本环节主组）': ['New Card (Main Group)', '新規カード（メイン）', '새 카드 (현재 단계 메인)'],
    '环节素材': ['Stage Media', '工程素材', '단계 소재'],
    '成功后写入主窗口当前项目；画布模式是本功能的节点版。主界面环节仍为卡片网格。': ['Results write back to the active project; Canvas mode is the node view of this generator.', '結果は現在のプロジェクトに保存されます。キャンバスはノード版です。', '완료 시 메인 창의 현재 프로젝트에 저장됩니다. 캔버스 모드는 이 기능의 노드 버전입니다.'],
    '语言': ['LLM / Text', 'テキスト/LLM', '언어/LLM'],
    '加载密钥状态…': ['Checking API keys…', 'API キーを確認中…', 'API 키 상태 확인 중…'],
    '流式预览': ['Stream Preview', 'ストリームプレビュー', '스트리밍 미리보기'],
    '等待开始…': ['Waiting to start…', '開始待機中…', '시작 대기 중…'],
    '工作画布': ['Canvas', 'キャンバス', '작업 캔버스'],
    '新建画布': ['New Canvas', '新規キャンバス', '새 캔버스'],
    '改名': ['Rename', '名前変更', '이름 변경'],
    '+ 图片': ['+ Image', '+ 画像', '+ 이미지'],
    '+ 视频': ['+ Video', '+ 動画', '+ 영상'],
    '+ 音频': ['+ Audio', '+ 音声', '+ 오디오'],
    '+ 文本': ['+ Text', '+ テキスト', '+ 텍스트'],
    '+ 上传': ['+ Upload', '+ 取込', '+ 업로드'],
    '连线': ['Connect', '接続', '연결'],
    '对选中生成': ['Run Selected', '選択を実行', '선택 노드 생성'],
    '预览选中': ['Preview Selected', '選択をプレビュー', '선택 미리보기'],
    '创建副本': ['Duplicate', '複製', '복제'],
    '删除选中': ['Delete Selected', '選択を削除', '선택 삭제'],
    '环节自适应': ['Pull Stage Refs', '工程素材を読込', '단계 소재 자동 배치'],
    '适配视图': ['Fit View', '全体表示', '화면 맞춤'],
    '导入旧画布': ['Import Legacy', '旧キャンバス読込', '이전 캔버스 가져오기'],
    '节点预览': ['Node Preview', 'ノードプレビュー', '노드 미리보기'],
    '选中节点后预览': ['Select a node to preview', 'ノードを選択してプレビュー', '노드를 선택해 미리보기'],
    '生成预览': ['Preview', '生成プレビュー', '생성 미리보기'],
    '仅模拟': ['Mock Only', '模擬のみ', '시뮬레이션만'],
    '停止': ['Stop', '停止', '정지'],
    '已可真实请求': ['Live API Ready', 'API 実行可能', '실제 API 요청 가능'],
    '未检测到密钥，将走模拟': ['No API key detected — mock mode', 'キー未検出のため模擬モード', '키가 감지되지 않아 시뮬레이션 모드'],
    '▶ 音频生视频': ['▶ Audio to Video', '▶ 音声から動画', '▶ 오디오로 영상 생성'],
    '＋ 参考': ['+ Ref', '＋ 参照', '＋ 참조'],
    '标记': ['Tag', 'タグ', '태그'],
    '画布参考': ['Canvas Refs', 'キャンバス参照', '캔버스 참조'],
    '… 更多': ['… More', '… その他', '… 더보기'],
    '编辑图片': ['Edit Image', '画像編集', '이미지 편집'],
    '全屏': ['Fullscreen', '全画面', '전체 화면'],
    '无可用模型': ['No models available', '利用可能なモデルなし', '사용 가능한 모델 없음'],
    '视频生成模式': ['Video Gen Mode', '動画生成モード', '영상 생성 모드'],
    '参数 · 再点关闭': ['Params (click to close)', 'パラメータ（再クリックで閉じる）', '매개변수 (다시 클릭해 닫기)'],
    '根据提示词编辑原图 · 输出 1 张': ['Edit image from prompt · outputs 1 image', 'プロンプトで元画像を編集・1枚出力', '프롬프트로 원본 이미지 편집 · 1장 출력'],
    '清晰度': ['Quality', '解像度', '해상도'],
    '视频时长': ['Clip Length', '動画の長さ', '영상 길이'],
    '生成音频': ['Generate Audio', '音声を生成', '오디오 생성'],
    '开启': ['On', 'オン', '켜기'],
    '生成数量': ['Count', '枚数', '생성 수량'],
    '语种': ['Language', '言語', '언어'],
    '采样率': ['Sample Rate', 'サンプルレート', '샘플레이트'],
    '输出格式': ['Format', '出力形式', '출력 형식'],
    '边长': ['Size', 'サイズ', '크기'],
    '提示词扩写': ['Prompt Expand', 'プロンプト拡張', '프롬프트 확장'],
    '开': ['On', 'オン', '켜기'],
    '关': ['Off', 'オフ', '끄기'],
    '无可调参数': ['No adjustable params', '調整項目なし', '조정 가능한 매개변수 없음'],
    '已通知主窗口（模拟）': ['Sent to main window (mock)', 'メインウィンドウへ通知（模擬）', '메인 창에 전달됨 (시뮬레이션)'],
    '已提交主窗口处理': ['Submitted to main window', 'メインウィンドウへ送信しました', '메인 창으로 전송됨'],
    '描述要生成的内容…': ['Describe what to generate…', '生成する内容を入力…', '생성할 내용을 설명하세요…'],
    '生成进度': ['Progress', '進捗', '생성 진행률'],
    '图片节点': ['Image Node', '画像ノード', '이미지 노드'],
    '视频节点': ['Video Node', '動画ノード', '영상 노드'],
    '音频节点': ['Audio Node', '音声ノード', '오디오 노드'],
    '文本节点': ['Text Node', 'テキストノード', '텍스트 노드'],
    '引用': ['Refs', '参照', '참조'],
    '移除参考': ['Remove Ref', '参照を外す', '참조 제거'],
    '从画布选择参考素材': ['Pick ref from canvas', 'キャンバスから参照選択', '캔버스에서 참고 소재 선택'],
    '上传素材': ['Upload Media', '素材をアップロード', '소재 업로드'],
    '标记节点': ['Tag Node', 'ノードをマーク', '노드 태그'],
    '参数': ['Params', 'パラメータ', '매개변수'],
    '引用参考素材': ['Attach Refs', '参照を添付', '참고 소재 첨부'],
    '生成': ['Generate', '生成', '생성'],
    '图片编辑工具': ['Image Edit Tools', '画像編集ツール', '이미지 편집 도구'],
    '提示词库 · 常用模板 — 导演工作台 · DWB': ['Prompt Library · Templates — Director Workbench', 'プロンプト集 — Director Workbench', '프롬프트 라이브러리 — Director Workbench'],
    '电影级七段式 v2.0': ['7-Part Director Spec v2.0', '映画7段式仕様 v2.0', '시네마 7단식 규격 v2.0'],
    '📖 七段式导演规范速查': ['📖 7-Part Spec Cheat Sheet', '📖 7段式ガイド', '📖 7단식 감독 규격 가이드'],
    '视频（含七段式）': ['Video (7-Part)', '動画（7段式含む）', '영상 (7단식 포함)'],
    '语言 / AI 指令': ['LLM / Instructions', 'LLM / AI 指示', '언어 / AI 지시'],
    '音频 / 声场': ['Audio / Score', '音声 / スコア', '오디오 / 스코어'],
    '通用': ['General', '汎用', '일반'],
    '🔁 切换素材引用格式…': ['🔁 Ref Syntax…', '🔁 参照書式…', '🔁 참조 형식 전환…'],
    '通用方括号：『【[素材]】』': ['Brackets: 【[Asset]】', '角括弧：【[素材]】', '대괄호: 【[소재]】'],
    '@提及格式：『@素材』': ['@Mention: @Asset', '@メンション：@素材', '@멘션: @소재'],
    '基础模块管理': ['Base Modules', '基本モジュール管理', '기본 모듈 관리'],
    '🎬 七段式模块 (1+7)': ['🎬 7-Part Blocks (1+7)', '🎬 7段式モジュール', '🎬 7단식 모듈 (1+7)'],
    '⚡ 八大导演铁律': ['⚡ 8 Golden Rules', '⚡ 8大監督鉄則', '⚡ 8대 감독 철칙'],
    '🧩 基础模块': ['🧩 Base Blocks', '🧩 基本モジュール', '🧩 기본 모듈'],
    '＋ 补齐缺失模块': ['+ Fill Missing Blocks', '＋ 不足モジュールを補完', '＋ 누락 모듈 채우기'],
    '✅ 七段式 8 项导演自检 ▾': ['✅ 8-Point Director Check ▾', '✅ 8項目セルフチェック ▾', '✅ 7단식 8항목 자가점검 ▾'],
    '🔇 外置配乐纯净模式（0 音乐触发词）': ['🔇 Zero-Music Mode (0 music keywords)', '🔇 音楽なし純粋モード（音楽語句ゼロ）', '🔇 외부 음악 전용 순수 모드 (음악 키워드 0)'],
    '删除当前': ['Delete Current', '現在を削除', '현재 항목 삭제'],
    'AI 改写系统规则': ['AI Rewrite System Rules', 'AI リライト規則', 'AI 재작성 시스템 규칙'],
    '🎬 七段式规则': ['🎬 7-Part Rules', '🎬 7段式ルール', '🎬 7단식 규칙'],
    '✨ 通用润色': ['✨ General Polish', '✨ 汎用リライト', '✨ 일반 다듬기'],
    '基础模块提示词管理': ['Base Prompt Blocks', '基本モジュール管理', '기본 모듈 프롬프트 관리'],
    '保存模块': ['Save Blocks', 'モジュールを保存', '모듈 저장'],
    '复制通用 AI 改稿指令': ['Copy AI Rewrite Prompt', 'AI 改稿指示をコピー', 'AI 수정 지시 복사'],
    '此分类暂无模板。点「新建」添加。': ['No templates in this category — click “+ New” to add one.', 'このカテゴリにはテンプレートがありません。「新規」から追加してください。', '이 분류에 템플릿이 없습니다. 「+ 새로 만들기」를 눌러 추가하세요.'],
    '内置': ['Built-in', '内蔵', '내장'],
    '没有匹配的模板': ['No matching templates', '一致するテンプレートなし', '일치하는 템플릿 없음'],
    '模板分类': ['Categories', 'カテゴリ', '템플릿 분류'],
    '搜索模板': ['Search templates', 'テンプレート検索', '템플릿 검색'],
    '历史生成 — 导演工作台': ['Generation History — Director Workbench', '生成履歴 — Director Workbench', '생성 기록 — Director Workbench'],
    '打开所在文件夹': ['Reveal in Explorer', 'フォルダを開く', '폴더에서 열기'],
    '发送到': ['Send To', '送信先', '보내기'],
    '全部来源': ['All Sources', '全ソース', '전체 출처'],
    '软件内列表': ['Form Mode', 'アプリ内フォーム', '앱 내 목록'],
    'API 画布': ['API Canvas', 'API キャンバス', 'API 캔버스'],
    '来源未记录': ['Source Unknown', 'ソース未記録', '출처 미기록'],
    '暂无记录': ['No records yet', '履歴なし', '기록 없음'],
    '选择左侧条目预览': ['Select an item on the left to preview', '左の項目を選択してプレビュー', '왼쪽 항목을 선택해 미리보기'],
    '05 分镜板': ['05 Storyboard', '05 絵コンテ', '05 스토리보드'],
    '资产库': ['Asset Library', 'アセット', '에셋 라이브러리'],
    '方式': ['Mode', '方法', '방식'],
    '加入备选': ['Add Alternate', '候補へ追加', '후보로 추가'],
    '新建卡片': ['New Card', '新規カード', '새 카드'],
    '（加载中…）': ['(Loading…)', '（読込中…）', '(불러오는 중…)'],
    '类型': ['Type', '種別', '유형'],
    '发送': ['Send', '送信', '전송'],
    '取消全选': ['Deselect All', '全選択解除', '전체 선택 해제'],
    '删除所选': ['Delete Selected', '選択を削除', '선택 삭제'],
    '就绪': ['Ready', '準備完了', '준비됨'],
    '删除历史素材': ['Delete History Items', '履歴素材を削除', '생성 기록 삭제'],
    '确认删除选中的记录？（默认仅删账本）': ['Delete selected records? (Ledger only by default)', '選択した記録を削除しますか？（既定では履歴のみ削除）', '선택한 기록을 삭제할까요? (기본은 기록만 삭제)'],
    '同时删除本地文件': ['Also delete local files on disk', 'ローカルファイルも同時に削除', '로컬 파일도 함께 삭제'],
    '确定': ['OK', 'OK', '확인'],
    '打开媒体': ['Open Media', 'メディアを開く', '미디어 열기'],
    '无预览': ['No Preview', 'プレビューなし', '미리보기 없음'],
    '加载卡片…': ['Loading cards…', 'カード読込中…', '카드 불러오는 중…'],
    '搜索名称、平台或模型': ['Search name, platform, or model', '名前・プラットフォーム・モデル検索', '이름, 플랫폼 또는 모델 검색'],
    '重命名（可选）': ['Rename (optional)', '名前変更（任意）', '이름 변경 (선택)'],
    '上一个': ['Previous', '前へ', '이전'],
    '下一个': ['Next', '次へ', '다음'],
    '项目管理 · 公共资产库 — 导演工作台': ['Projects & Public Library — Director Workbench', 'プロジェクト・共有アセット — Director Workbench', '프로젝트 및 공용 라이브러리 — Director Workbench'],
    '选择': ['Select', '選択', '선택'],
    '切换网格/列表': ['Toggle Grid / List', 'グリッド/リスト切替', '그리드/목록 전환'],
    '只从最近项目列表隐藏，磁盘文件保留': ['Hide from recent list only; files stay on disk', '最近一覧から隠すのみ（ファイルは保持）', '최근 목록에서만 숨김 (파일은 디스크에 보존)'],
    '留空 = 默认 projects 目录': ['Blank = default projects folder', '空欄 = 既定の projects フォルダ', '비워 두면 기본 projects 폴더'],
    '打开 Windows 回收站': ['Open Recycle Bin', 'ゴミ箱を開く', 'Windows 휴지통 열기'],
    '分镜头脚本 · 比较 — 导演工作台': ['Shot Script Compare — Director Workbench', '絵コンテ比較 — Director Workbench', '샷 스크립트 비교 — Director Workbench'],
    '分镜头脚本 · 比较': ['Shot Script · Compare', '絵コンテ脚本 · 比較', '샷 스크립트 · 비교'],
    '只看有变化': ['Changes Only', '変更のみ表示', '변경된 항목만'],
    '复制全部提示词': ['Copy All Prompts', '全プロンプトをコピー', '모든 프롬프트 복사'],
    '每张卡可单独生成提示词并复制，用于资产/画面生成': ['Generate & copy individual prompts per card for asset/shot generation', 'カードごとにプロンプトを生成・コピーして制作に使えます', '카드별로 프롬프트를 생성하고 복사해 에셋/장면 생성에 사용하세요'],
    'AI 提示词 — 导演工作台': ['AI Prompts — Director Workbench', 'AI プロンプト — Director Workbench', 'AI 프롬프트 — Director Workbench'],
    'AI 提示词': ['AI Prompts', 'AI プロンプト', 'AI 프롬프트'],
    '把分镜/资产转成可直接投喂模型的提示词': ['Convert shots & assets into ready-to-run model prompts', 'カットやアセットをそのままモデルへ渡せるプロンプトに変換', '샷과 에셋을 모델에 바로 입력할 프롬프트로 변환'],
    '＋ 新建一条': ['+ Add Entry', '＋ 新規追加', '＋ 새로 추가'],
    '复制全部': ['Copy All', 'すべてコピー', '모두 복사'],
    '可直接编辑；「复制」单条，「复制全部」按顺序拼接': ['Editable inline; copy single items or concatenate all in order', '直接編集可能。個別コピーまたは順番に一括コピーできます', '직접 편집 가능. 개별 복사 또는 순서대로 모두 복사할 수 있습니다'],

    // ===== P2: index.html 常用工具提示、弹窗、剧本与时间轴补齐 =====
    '最小化': ['Minimize', '最小化', '최소화'],
    '最大化 / 还原': ['Maximize / Restore', '最大化 / 復元', '최대화 / 복원'],
    '启动页': ['Start Page', 'スタート画面', '시작 페이지'],
    '显示状态栏': ['Show Status Bar', 'ステータスバー表示', '상태 표시줄 표시'],
    '隐藏状态栏': ['Hide Status Bar', 'ステータスバー非表示', '상태 표시줄 숨기기'],
    '左栏 Ctrl+B': ['Sidebar Ctrl+B', '左パネル Ctrl+B', '왼쪽 사이드바 Ctrl+B'],
    '左侧栏 Ctrl+B': ['Left Sidebar Ctrl+B', '左サイドバー Ctrl+B', '왼쪽 사이드바 Ctrl+B'],
    '检查器 Ctrl+I': ['Inspector Ctrl+I', 'インスペクタ Ctrl+I', '인스펙터 Ctrl+I'],
    '专家模式 F11': ['Expert Mode F11', 'エキスパート F11', '전문가 모드 F11'],
    '查看项目所有环节的数据': ['View data across all project stages', '全工程の制作データを表示', '프로젝트 전 단계 데이터 보기'],
    '切换工作区': ['Switch Workspace', 'ワークスペース切替', '워크스페이스 전환'],
    '展开左栏 Ctrl+B': ['Expand Sidebar Ctrl+B', '左パネルを開く Ctrl+B', '왼쪽 패널 펼치기 Ctrl+B'],
    '展开检查器 Ctrl+I': ['Expand Inspector Ctrl+I', 'インスペクタを開く Ctrl+I', '인스펙터 펼치기 Ctrl+I'],
    '减少': ['Decrease', '減らす', '감소'],
    '增加': ['Increase', '増やす', '증가'],
    '静态故事板': ['Static Storyboard', '静止絵コンテ', '정적 스토리보드'],
    '动态故事板': ['Animatic Storyboard', '動画コンテ', '애니매틱 스토리보드'],
    '拖动排序': ['Drag to reorder', 'ドラッグで並替', '드래그 정렬'],
    '显示': ['Display', '表示', '표시'],
    '排序': ['Sort', '並替', '정렬'],
    '更多': ['More', 'その他', '더보기'],
    '允许拖动排序': ['Allow drag reorder', 'ドラッグ並替を許可', '드래그 정렬 허용'],
    '归档（不删除）': ['Archive (keep files)', 'アーカイブ（削除しない）', '보관 (삭제 안 함)'],
    '查看 Agent 预审详情': ['View Agent review details', 'AI 事前審査の詳細を表示', 'Agent 사전 검토 상세 보기'],
    '填写备注…': ['Add note…', 'メモを入力…', '메모 입력…'],
    '写点什么…': ['Write something…', 'メモを書く…', '내용 입력…'],
    '智能提示词': ['Smart Prompt', 'スマートプロンプト', '스마트 프롬프트'],
    '创意方向': ['Creative Direction', '演出方向', '창작 방향'],
    '资产资料': ['Asset Details', 'アセット情報', '에셋 정보'],
    '交付信息': ['Delivery Info', '納品情報', '납품 정보'],
    '素材信息': ['Media Info', '素材情報', '소재 정보'],
    '缩小': ['Zoom Out', '縮小', '축소'],
    '放大': ['Zoom In', '拡大', '확대'],
    '跳到上一格镜头': ['Previous shot', '前のカットへ', '이전 샷으로'],
    '跳到下一格镜头': ['Next shot', '次のカットへ', '다음 샷으로'],
    '剧本视图': ['Script View', '脚本ビュー', '대본 보기'],
    '剧本版本': ['Script Versions', '脚本バージョン', '대본 버전'],
    '剧本排版': ['Script Format', '脚本レイアウト', '대본 서식'],
    '拆分为分镜头脚本': ['Split into Shot Script', '絵コンテ脚本へ分解', '샷 스크립트로 분할'],
    '切换创作笔记分栏': ['Toggle script notes pane', '執筆メモ欄を切替', '창작 노트 패널 전환'],
    '笔记模式': ['Notes Mode', 'メモモード', '노트 모드'],
    '笔记设置': ['Note Settings', 'メモ設定', '노트 설정'],
    '上游有更新': ['Upstream updated', '上流に更新あり', '상위 업데이트됨'],
    '取消选用': ['Unselect', '採用を解除', '선택 해제'],
    '待填': ['Pending', '未入力', '미입력'],
    '新笔记': ['New Note', '新規メモ', '새 노트'],
    '新建': ['New', '新規', '새로 만들기'],
    '批量管理': ['Batch Manage', '一括管理', '일괄 관리'],
    '分镜头脚本版本': ['Shot Script Versions', '絵コンテバージョン', '샷 스크립트 버전'],
    '发送消息': ['Send message', 'メッセージを送信', '메시지 보내기'],
    '可选': ['Optional', '任意', '선택 사항'],
    '未填': ['Empty', '未入力', '미입력'],
    '全屏画布': ['Fullscreen Canvas', '全画面キャンバス', '전체 화면 캔버스'],
    '弹出为独立窗口': ['Pop out window', '独立ウィンドウで開く', '독립 창으로 띄우기'],
    '网站设置': ['Site Settings', 'サイト設定', '사이트 설정'],
    '存储占用…': ['Storage Usage…', '容量使用状況…', '저장 공간…'],
    '标题': ['Title', 'タイトル', '제목'],
    '一句话梗概': ['One-line Logline', '一行あらすじ', '한 줄 로그라인'],
    '正文（Markdown）': ['Body (Markdown)', '本文（Markdown）', '본문 (Markdown)'],
    '暂存': ['Stash', '一時保存', '임시 저장'],
    '孵化记录': ['Incubation Log', 'プロジェクト化履歴', '프로젝트화 기록'],
    '只读，由系统写入': ['Read-only (system)', '読み取り専用', '읽기 전용 (시스템 기록)'],
    '已归档': ['Archived', 'アーカイブ済', '보관됨'],
    '新增': ['Add', '追加', '추가'],
    '退出审图': ['Exit Review', '検図を終了', '검토 종료'],
    '应用到时间轴': ['Apply to Timeline', 'タイムラインへ適用', '타임라인에 적용'],
    '退出预览': ['Exit Preview', 'プレビュー終了', '미리보기 종료'],
    '空位': ['Empty Slot', '空き枠', '빈 슬롯'],
    '缺失': ['Missing', '欠落', '누락'],
    '已应用': ['Applied', '適用済み', '적용됨'],
    '切回手动编排': ['Back to Manual Order', '手動順へ戻す', '수동 정렬로 돌아가기'],
    '保存当前编排…': ['Save Current Cut…', '現在の並びを保存…', '현재 배열 저장…'],
    '对比两种编排…': ['Compare Two Cuts…', '2つの構成を比較…', '두 배열 비교…'],
    '卡片内容': ['Card Content', 'カード内容', '카드 내용'],
    'Agent 预审': ['Agent Review', 'AI 事前審査', 'Agent 사전 검토'],
    '时间与审阅记录': ['Timestamps & Review Log', '日時とレビュー履歴', '시간 및 검토 기록'],
    '保存备注': ['Save Note', 'メモを保存', '메모 저장'],
    '导演审阅': ['Director Review', '監督レビュー', '감독 검토'],
    '视觉关键词': ['Visual Keywords', '視覚キーワード', '시각 키워드'],
    '红线': ['Guardrails', 'レッドライン', '레드라인'],
    '锁定特征': ['Locked Traits', '固定特徴', '고정 특징'],
    '未预审': ['Not Reviewed', '未審査', '미검토'],
    '去审阅 →': ['Review →', '審査へ →', '검토하기 →'],
    '没有待审的卡片': ['No pending cards', '承認待ちカードなし', '검토 대기 카드 없음'],
    '没有待重审的卡片': ['No re-review cards', '再審査カードなし', '재검토 카드 없음'],
    '各环节耗时': ['Time per Stage', '工程別所要時間', '단계별 소요 시간'],
    '完整时间线': ['Full Timeline', '全履歴', '전체 타임라인'],
    '版本记录': ['Version History', 'バージョン履歴', '버전 기록'],
    '关联卡片': ['Linked Cards', '関連カード', '연결된 카드'],
    '时间与状态': ['Time & Status', '日時と状態', '시간 및 상태'],
    '锚定 / 可变特征': ['Locked / Variable Traits', '固定 / 可変特徴', '고정 / 가변 특징'],
    '还没有备注': ['No notes yet', 'メモはまだありません', '아직 메모가 없습니다'],
    '添加备注': ['Add Note', 'メモを追加', '메모 추가'],
    '剧本信息': ['Script Info', '脚本情報', '대본 정보'],
    '行数': ['Lines', '行数', '줄 수'],
    '字数': ['Chars', '文字数', '글자 수'],
    '出场角色（按台词数）': ['Characters (by lines)', '登場人物（台詞数順）', '등장인물 (대사 수 순)'],
    '还没有角色对白': ['No character dialogue yet', '台詞はまだありません', '아직 캐릭터 대사가 없습니다'],
    '格式提示': ['Format Guide', '書式ヒント', '서식 안내'],
    '删除当前稿': ['Delete Draft', '現在の稿を削除', '현재 초안 삭제'],
    '生成时间': ['Generated', '生成日時', '생성 시각'],
    '镜头数': ['Shots', 'カット数', '샷 수'],
    '搜索 Ctrl+K': ['Search Ctrl+K', '検索 Ctrl+K', '검색 Ctrl+K'],
    'Word 导入': ['Import Word', 'Word 読込', 'Word 가져오기'],
    '剧本正文 · Fountain（主格式）': ['Screenplay · Fountain', '脚本本文 · Fountain', '대본 본문 · Fountain'],
    '打开编辑器': ['Open Editor', 'エディタを開く', '편집기 열기'],
    '＋ 新建空白卡片': ['+ New Blank Card', '＋ 空のカードを作成', '＋ 빈 카드 만들기'],
    '导航与工作区': ['Navigation & Workspace', 'ナビとワークスペース', '탐색 및 워크스페이스'],
    '专业时间轴与审片灯箱': ['NLE Timeline & Review Lightbox', 'NLE タイムラインとレビュー', 'NLE 타임라인 및 시사실'],
    '环节概览 · 点击进入，任意顺序': ['Stage Overview · Click any stage to jump', '工程概要 · クリックで任意工程へ移動', '단계 개요 · 클릭하여 원하는 단계로 이동'],
    '健康': ['Healthy', '正常', '정상'],
    '单击看概况 · 双击进环节': ['Click for summary · Double-click to open stage', 'クリックで概要 · ダブルクリックで工程へ', '클릭 요약 · 더블클릭 단계 진입'],
    '流程节点概况': ['Pipeline Node Summary', 'パイプラインノード概要', '파이프라인 노드 개요'],
    '进入环节': ['Enter Stage', '工程へ入る', '단계로 이동'],
    '工作模式与 NAS 云端协作': ['Work Mode & NAS Cloud Sync', '作業モードと NAS クラウド協業', '작업 모드 및 NAS 클라우드 협업'],
    '环节概况已展开': ['Stage overview expanded', '工程概要を展開しました', '단계 개요 펼침'],
    '外观设置已保存': ['Appearance updated', '外観設定を保存しました', '외관 설정 저장됨'],
    '正在启动导演工作台': ['Starting Director Workbench', 'Director Workbench を起動中', 'Director Workbench 시작 중'],
    '你可以用 AI 省掉机械苦力，但绝不外包自己的审美与判断力': ['Use AI to cut mechanical grunt work — never outsource your director’s taste or judgment', 'AI で単純作業を省いても、美意識と判断力は決して手放さない', 'AI로 반복 작업은 줄이되, 감독의 미감과 판단력은 절대 외주 주지 마세요'],
    '开源免费 · by 二次元bug': ['Free & Open Source · by 二次元bug', '無料オープンソース · by 二次元bug', '무료 오픈소스 · by 二次元bug'],
    '读取视频时长': ['Read Video Duration', '動画尺を取得', '영상 길이 읽기'],
    '删除这一行': ['Delete Row', 'この行を削除', '이 행 삭제'],
    '发布新版本…': ['Publish New Version…', '新バージョンを公開…', '새 버전 게시…'],
    '从公共资产库调取…': ['Import from Public Library…', '共有アセットから引用…', '공용 라이브러리에서 가져오기…'],
    '处理待重审…': ['Resolve Re-review…', '再審査を処理…', '재검토 처리…'],
    '处理…': ['Resolve…', '処理…', '처리…'],
    '修改': ['Edit', '編集', '수정'],
    '在工作区打开': ['Open in Workspace', '作業場で開く', '워크스페이스에서 열기'],
    '清除跟选': ['Clear Filter', '絞込解除', '선택 해제'],
    '还没有置顶项目': ['No pinned projects yet', 'ピン留めなし', '고정된 프로젝트 없음'],
    '最多 5 个': ['Max 5', '最大 5 件', '최대 5개'],
    // 快捷键 / 首选项 / 数据目录四语补齐
    '命令面板 / 全局搜索': ['Command Palette / Global Search', 'コマンドパレット / 全体検索', '명령 팔레트 / 전체 검색'],
    '快速切换 00 创意 – 09 配乐': ['Quick jump 00 Idea – 09 Score', '00 アイデア〜09 作曲を素早く切替', '00 아이디어–09 배음 빠른 전환'],
    '展开 / 收起 左侧栏 / 检查器': ['Toggle Left Sidebar / Inspector', '左サイドバー / インスペクタを開閉', '왼쪽 사이드바 / 인스펙터 열기·닫기'],
    '同时展开 / 收起左右面板': ['Toggle both Left & Right panes', '左右パネルを同時に開閉', '좌우 패널 동시 열기·닫기'],
    '收起时切换：轨道条 ↔ 隐藏': ['Collapsed sidebar: Rail ↔ Hidden', '格納時切替：レール ↔ 非表示', '접힘 시 전환: 레일 ↔ 숨김'],
    '专家沉浸模式（Esc 退出）': ['Expert Immersive Mode (Esc to exit)', 'エキスパート没入モード（Esc で終了）', '전문가 몰입 모드 (Esc로 종료)'],
    '打开首选项': ['Open Preferences', '環境設定を開く', '환경설정 열기'],
    '播放暂停 / 倒放 / 停止 / 倍速快进': ['Play/Pause / Reverse / Stop / Fast-Forward', '再生・一時停止 / 逆再生 / 停止 / 早送り', '재생·일시정지 / 역재생 / 정지 / 빨리감기'],
    '标记当前镜头入点 / 出点': ['Set In / Out point on current clip', '現在カットのイン点 / アウト点を設定', '현재 클립의 시작(In) / 종료(Out) 지점 설정'],
    '剃刀工具：在播放头切分片段': ['Razor tool: split clip at playhead', 'ブレード：再生位置でクリップを分割', '면도칼 도구: 재생 헤드에서 클립 분할'],
    '微调出点（Shift + [ / ] 调入点）': ['Nudge Out point (Shift + [ / ] for In)', 'アウト点微調整（Shift + [ / ] でイン点）', '종료점 미세 조정 (Shift + [ / ] 시작점)'],
    '审片灯箱快速定级（通过 / 待改 / 淘汰）': ['Lightbox quick rate (Approve / Revise / Reject)', 'レビュー高速判定（承認 / 要修正 / 却下）', '라이트박스 빠른 평가 (승인 / 수정 / 보류)'],
    '调整时间轴高度（Home 复位）': ['Adjust timeline height (Home to reset)', 'タイムライン高さ調整（Home でリセット）', '타임라인 높이 조절 (Home 초기화)'],
    'API 生成 / 手动上传素材': ['API Generate / Manual Upload Media', 'API 生成 / 手動アップロード', 'API 생성 / 수동 소재 업로드'],
    '全局撤销 / 重做（含时间轴与画布）': ['Global Undo / Redo (Timeline & Canvas)', '全体元に戻す / やり直し（タイムライン・画布）', '전체 실행 취소 / 다시 실행 (타임라인·캔버스)'],
    '当前所选项目根目录（projects\\）': ['Active project library root (projects\\)', '現在のプロジェクトルート（projects\\）', '선택된 프로젝트 루트 디렉터리 (projects\\)'],
    '跨项目共享资产目录': ['Cross-project shared assets folder', 'プロジェクト横断の共有アセットフォルダ', '프로젝트 간 공용 에셋 디렉터리'],
    '本地配置': ['Local Config', 'ローカル設定', '로컬 설정'],
    '%APPDATA%\\DirectorWorkbench\\（云端凭据使用系统级加密存储）': ['%APPDATA%\\DirectorWorkbench\\ (cloud tokens stored with OS-level encryption)', '%APPDATA%\\DirectorWorkbench\\（クラウド資格情報は OS 暗号化保存）', '%APPDATA%\\DirectorWorkbench\\ (클라우드 자격 증명은 OS 수준 암호화 저장)'],
    '云端保险库': ['Cloud Vault', 'クラウドボールト', '클라우드 볼트'],
    '本机 PBKDF2-SHA256 + AES-256-GCM 端到端加密后上传至 NAS': ['Encrypted locally via PBKDF2-SHA256 + AES-256-GCM before NAS upload', 'ローカルで PBKDF2-SHA256 + AES-256-GCM 暗号化後に NAS へ送信', '로컬에서 PBKDF2-SHA256 + AES-256-GCM 종단간 암호화 후 NAS 업로드'],
    '即时切换软件界面语言（简体中文 / English / 日本語 / 한국어）。': ['Switch interface language instantly (Chinese / English / Japanese / Korean).', 'UI 言語を即座に切り替えます（中国語 / 英語 / 日本語 / 韓国語）。', '인터페이스 언어를 즉시 전환합니다 (중국어 / 영어 / 일본어 / 한국어).'],
    '选择导演暗黑、午夜暖灰或日光审片浅色主题（自动保存）。': ['Choose Studio Dark, Midnight Slate, or Daylight Review theme (auto-saved).', 'ダーク・ミッドナイトスレート・ライトからテーマを選択（自動保存）。', '스튜디오 다크, 미드나잇 슬레이트 또는 데이라이트 테마 선택 (자동 저장).'],
    '随时在「纯本地单机模式」与「云端协作模式」之间一键切换。开启云端后支持手机备忘录同步、跨电脑加密备份与团队分环节权限。': ['Switch between Local Offline Mode and Cloud Team Mode anytime. Cloud unlocks mobile sync, encrypted backup & stage permissions.', 'ローカル単独モードとクラウド協業モードをいつでも切替。モバイル同期・暗号化バックアップ・工程別権限が使えます。', '언제든 로컬 오프라인 모드와 클라우드 협업 모드를 전환할 수 있습니다. 모바일 동기화, 암호화 백업, 단계별 권한을 지원합니다.'],
    '打开存储占用面板（只给建议，不会自动删除）。': ['Open the storage analyzer (suggestions only — nothing is deleted automatically).', 'ストレージ使用量パネルを開きます（提案のみ、自動削除されません）。', '저장 공간 분석 패널을 엽니다 (권장 사항만 표시하며 자동 삭제하지 않음).'],
    '在资源管理器中打开当前项目文件夹。': ['Reveal the current project folder in File Explorer.', '現在のプロジェクトフォルダをエクスプローラーで開きます。', '파일 탐색기에서 현재 프로젝트 폴더를 엽니다.'],
    '打开存储占用…': ['Open Storage…', 'ストレージを開く…', '저장 공간 열기…'],
    '打开当前项目文件夹': ['Open Current Project Folder', '現在のプロジェクトフォルダを開く', '현재 프로젝트 폴더 열기'],
    '▴ 环节概况': ['▴ Stage Overview', '▴ 工程概要', '▴ 단계 개요'],
    '单击概况 · 双击进入环节': ['Click for summary · Double-click to open stage', 'クリックで概要 · ダブルクリックで工程へ', '클릭 요약 · 더블클릭 단계 진입'],
    '公共资产库反馈回路。': ['Public asset library feedback loop.', '共有アセットライブラリの連携ループ。', '공용 에셋 라이브러리 연동 루프.'],
    '外部平台反馈回路。': ['External platform feedback loop.', '外部プラットフォームの連携ループ。', '외부 플랫폼 연동 루프.'],
    '09 配乐': ['09 Score', '09 作曲', '09 배음'],

    // ===== 14屏真实项目深度巡检补齐 (Hub / 02剧本 / 03分镜 / 04资产 / 05故事板 / 06时间轴 / 07成片 / 08外部 / 弹窗 / Tooltips) =====
    '设置工作区入点（播放与导出共用）': ['Set Work Area In (playback & export)', 'ワークエリアのイン点を設定（再生・書出共通）', '작업 영역 시작점 설정 (재생·내보내기 공용)'],
    '设置工作区出点（播放与导出共用）': ['Set Work Area Out (playback & export)', 'ワークエリアのアウト点を設定（再生・書出共通）', '작업 영역 종료점 설정 (재생·내보내기 공용)'],
    '工作区入点（当前播放头）': ['Work Area In (current playhead)', 'ワークエリア開始（現在位置）', '작업 영역 시작점 (현재 재생 헤드)'],
    '工作区出点（当前播放头）': ['Work Area Out (current playhead)', 'ワークエリア終了（現在位置）', '작업 영역 종료점 (현재 재생 헤드)'],
    '清空工作区': ['Clear Work Area', 'ワークエリアをクリア', '작업 영역 지우기'],
    '位置:': ['Pos:', '位置:', '위치:'],
    '未设时长，按 2 秒占位': ['No duration set (2s placeholder)', '尺未設定（2秒ダミー）', '길이 미설정 (2초 임시 배치)'],
    '拖动裁剪入点': ['Drag to trim In point', 'ドラッグでイン点をトリム', '드래그하여 시작점 트림'],
    '拖动裁剪出点': ['Drag to trim Out point', 'ドラッグでアウト点をトリム', '드래그하여 종료점 트림'],
    '本地 Token 统计（今日 / 按模型 / 最近调用）': ['Local token usage stats (Today / By Model / Recent calls)', 'ローカル Token 統計（今日 / モデル別 / 最近の呼出）', '로컬 토큰 통계 (오늘 / 모델별 / 최근 호출)'],
    '打开 API 用量仪表盘': ['Open API Usage Dashboard', 'API 使用量ダッシュボードを開く', 'API 사용량 대시보드 열기'],
    '进入卡片工作区 / 关闭弹窗': ['Open card workspace / Close dialog', 'カード作業領域へ / 閉じる', '카드 작업 영역 열기 / 팝업 닫기'],
    '时间轴播放顺序 · 手动编排': ['Timeline playback order · Manual', 'タイムライン再生順 · 手動', '타임라인 재생 순서 · 수동 배열'],
    '自适应：完整画面适配监视器': ['Fit: Scale full frame to monitor', '自動調整：画面全体をモニターに収める', '자동 맞춤: 전체 화면을 모니터에 맞춤'],
    '打开独立声场配乐台，将时间轴画面、镜头和对白送入编曲': ['Open standalone Score Desk with timeline video, shots & dialogue', '独立スコアデスクを開き、映像・カット・セリフを連携', '독립 스코어 데스크를 열어 타임라인 영상·샷·대사를 연동'],
    '将当前时间轴选区送入 09 配乐环节管理': ['Send current timeline selection to Stage 09 Score', '現在の選択範囲を 09 スコア工程へ送る', '현재 타임라인 선택 영역을 09 스코어 단계로 보내기'],
    '从 09 配乐台已生成的方案或项目音频中试听并替换当前音乐轨': ['Preview and swap music track from 09 Score Desk or project audio', '09 スコア案やプロジェクト音声から試聴・差し替え', '09 스코어 데스크 생성안 또는 프로젝트 오디오에서 미리듣기·교체'],
    '下载 / 导出到文件夹': ['Download / Export to folder', 'フォルダへ書き出し', '폴더로 다운로드 / 내보내기'],
    '新建空白卡片：通用空卡（无镜头结构字段）。需要镜号/机位请用「新建镜头卡」。': ['New Blank Card (generic). Use “New Shot Card” for shot # / camera fields.', '空白カード作成（汎用）。カット番号等は「新規カットカード」を使用。', '빈 카드 만들기 (범용). 샷 번호·카메라 필드는 「새 샷 카드」를 사용하세요.'],
    '选择音频文件加入本轨': ['Choose audio file to add to this track', '音声ファイルを選んでこのトラックに追加', '이 트랙에 추가할 오디오 파일 선택'],
    '创建故事板卡': ['Create Storyboard Cards', '絵コンテカードを作成', '스토리보드 카드 생성'],
    '拆分资产': ['Extract Assets', 'アセットを抽出', '에셋 추출'],
    '导入本地 CSV 表格': ['Import Local CSV Table', 'ローカル CSV を読み込み', '로컬 CSV 표 가져오기'],
    '进入表格编辑': ['Edit Table', '表を編集', '표 편집 모드'],
    '管理当前分镜稿与历史版本': ['Manage shot script drafts & version history', 'コンテ台本と履歴バージョンを管理', '현재 콘티 대본 및 버전 기록 관리'],
    '模拟下载视频': ['Simulate Video Download', '動画ダウンロードをテスト', '영상 다운로드 시뮬레이션'],
    '全屏画布（Esc 退出）': ['Fullscreen Canvas (Esc to exit)', '全画面キャンバス（Escで終了）', '전체 화면 캔버스 (Esc로 종료)'],
    '关闭并销毁画布内嵌（WebContentsView）': ['Close & destroy embedded canvas view', '埋め込みキャンバスを閉じる', '임베디드 캔버스 닫기 및 해제'],
    '批量分配': ['Batch Assign', '一括割り当て', '일괄 배정'],
    '导入素材': ['Import Media', '素材を取り込む', '소재 가져오기'],
    '已收起左侧面板 ·': ['Left panel collapsed ·', '左パネルを折りたたみ中 ·', '왼쪽 패널 접힘 ·'],
    '现在恢复': ['Restore now', '今すぐ復元', '지금 복원'],
    '桌面嵌入区': ['Desktop Embed Area', 'デスクトップ埋め込み領域', '데스크톱 임베드 영역'],
    '画布': ['Canvas', 'キャンバス', '캔버스'],
    '选择素材预览': ['Select media to preview', '素材を選んでプレビュー', '미리볼 소재 선택'],
    '✎ 重命名': ['✎ Rename', '✎ 名前変更', '✎ 이름 변경'],
    '投放目标': ['Drop Target', '送り先ターゲット', '배정 대상'],
    '06 当前镜头': ['06 Current Shot', '06 現在のカット', '06 현재 샷'],
    '导入记录': ['Import Log', '取り込み履歴', '가져오기 기록'],
    '角色视觉卡': ['Character Visual Card', 'キャラビジュアルカード', '캐릭터 비주얼 카드'],
    '未关联小传': ['No bio linked', 'プロフィール未連携', '프로필 미연결'],
    '素材缺失 / 未绑定': ['Missing media / Unbound', '素材なし / 未紐付け', '소재 없음 / 미연결'],
    '（无选用）': ['(Unselected)', '（未選択）', '(미선택)'],
    '暂无待办': ['No pending items', '対応待ちなし', '대기 항목 없음'],
    '按卡片在各状态的累计停留时间': ['Cumulative time cards spent per status', '各ステータスでのカード累計滞在時間', '카드별 상태 누적 체류 시간'],
    '✓ 已定版': ['✓ Master Locked', '✓ 確定版', '✓ 최종 확정'],
    '点击左侧「＋ 音轨」按需添加音效、音乐或旁白轨（视频轨保持单轨）': ['Click “+ Audio Track” to add SFX, Music, or VO tracks (single video track)', '「＋ 音声トラック」で効果音・音楽・ナレーションを追加（映像は単一トラック）', '「＋ 오디오 트랙」으로 효과음·음악·내레이션 트랙 추가 (영상은 단일 트랙)'],
    '语言LLM：开（点击打开首选项 → API与模型）': ['Language LLM: ON (click for Preferences → API & Models)', '言語LLM：オン（クリックで環境設定 → APIとモデル）', '언어 LLM: 켜짐 (클릭하여 환경설정 → API 및 모델 열기)'],
    '语言LLM：关（点击打开首选项 → API与模型）': ['Language LLM: OFF (click for Preferences → API & Models)', '言語LLM：オフ（クリックで環境設定 → APIとモデル）', '언어 LLM: 꺼짐 (클릭하여 환경설정 → API 및 모델 열기)'],
    '双击打开当前环节/分类子目录': ['Double-click to open current stage/category folder', 'ダブルクリックで現在の工程/分類フォルダを開く', '더블클릭하여 현재 단계/분류 폴더 열기'],
    '打开API设置': ['Open API Settings', 'API 設定を開く', 'API 설정 열기'],
    '全项目待审队列': ['Project-wide review queue', 'プロジェクト全体の審査キュー', '전체 프로젝트 검토 대기열'],
    '每行格数（按显示模式分别记忆）': ['Cards per row (saved per view mode)', '1行あたりの表示数（表示モード別に記憶）', '행당 카드 수 (보기 모드별 자동 저장)'],
    '直接打开本地影片进入拉片学习模式': ['Open a local video directly in Frame Study Mode', 'ローカル動画を直接開いて分析モードへ', '로컬 영상을 바로 열어 프레임 스터디 모드 진입'],
    '播放速度：作用于播放头所在片段（不产生版本）': ['Playback speed for clip at playhead (non-destructive)', '再生速度：再生ヘッド位置のクリップに適用', '재생 속도: 재생 헤드 위치 클립에 적용 (비파괴)'],
    '画面轨：单击显示/隐藏（Alt+单击 静音）': ['Video track: Click show/hide (Alt+Click mute)', '映像トラック：クリックで表示/非表示（Alt+クリックで消音）', '영상 트랙: 클릭 표시/숨김 (Alt+클릭 음소거)'],
    '对白轨：单击显示/隐藏': ['Dialogue track: Click to show/hide', 'セリフトラック：クリックで表示/非表示', '대사 트랙: 클릭하여 표시/숨김'],
    '音效轨：单击启用 / 静音停用': ['SFX track: Click to enable / mute', '効果音トラック：クリックで有効 / ミュート', '효과음 트랙: 클릭하여 활성 / 음소거'],
    '音乐轨：单击启用 / 静音停用': ['Music track: Click to enable / mute', '音楽トラック：クリックで有効 / ミュート', '음악 트랙: 클릭하여 활성 / 음소거'],
    '从本地或资产音频加入音乐轨': ['Add local or asset audio to Music track', 'ローカルまたはアセット音声を音楽トラックに追加', '로컬 또는 에셋 오디오를 음악 트랙에 추가'],
    '新增辅助音频轨（音效 / 音乐 / 旁白，最多 6 条）': ['Add auxiliary audio track (SFX / Music / VO, up to 6)', '補助音声トラックを追加（効果音 / 音楽 / ナレーション、最大6本）', '보조 오디오 트랙 추가 (효과음 / 음악 / 내레이션, 최대 6개)'],
    '新增辅助音频轨（音效 / 音乐 / 旁白，最多 6 条；视频轨保持单主轨）': ['Add auxiliary audio track (SFX / Music / VO, max 6; single video track)', '補助音声トラックを追加（最大6本；映像は単一トラック）', '보조 오디오 트랙 추가 (최대 6개; 영상은 단일 메인 트랙)'],
    '批量新建镜头卡：从故事板生成带结构字段的镜头卡': ['Batch create Shot Cards with structured fields from Storyboard', '絵コンテからカットカードを一括生成', '스토리보드에서 구조화된 샷 카드 일괄 생성'],
    '引用选区与 Agent 协作（Ctrl+Alt+J）': ['Quote selection for Agent collaboration (Ctrl+Alt+J)', '選択範囲を引用して Agent と協業（Ctrl+Alt+J）', '선택 영역을 인용해 Agent와 협업 (Ctrl+Alt+J)'],
    '音频资产卡': ['Audio Asset Card', '音声アセットカード', '오디오 에셋 카드'],
    '磁盘当前稿': ['Current Draft on Disk', 'ディスク上の現在稿', '디스크 현재 초안'],
    '场次标题：': ['Scene Heading:', 'シーン見出し：', '씬 제목:'],
    '内景 /': ['INT. /', '室内 /', '실내 /'],
    '外景，后接地点 · 时间': ['EXT., followed by Location · Time', '屋外、続けて場所・時間帯', '실외, 이어서 장소 · 시간'],
    'drives 无': ['drives: none', '連動なし', '연동 없음'],
    'Review Status · 草稿，尚未送审': ['Review Status · Draft (not submitted)', '審査状態 · 下書き（未提出）', '검토 상태 · 초안 (미제출)'],
    'Review Mode · 点击放大 · ←/→ 浏览 · Enter 全屏 · Esc 退出全屏': ['Review Mode · Click zoom · ←/→ browse · Enter fullscreen · Esc exit', 'レビューモード · クリック拡大 · ←/→ 移動 · Enter 全画面 · Esc 終了', '검토 모드 · 클릭 확대 · ←/→ 이동 · Enter 전체화면 · Esc 종료'],
    // Standalone API List Gen & Prompt Library
    'API 列表生成 — 导演工作台': ['API Batch Gen — Director Workbench', 'API 一括生成 — Director Workbench', 'API 목록 생성 — Director Workbench'],
    '发送到本环节': ['Send to Stage', 'この工程へ送る', '이 단계로 보내기'],
    '生成历史': ['Gen History', '生成履歴', '생성 기록'],
    'AI改写': ['AI Rewrite', 'AIリライト', 'AI 리라이트'],
    '还原原文': ['Restore Original', '原文に戻す', '원문 복원'],
    '改写规则': ['Rewrite Rules', 'リライト規則', '리라이트 규칙'],
    '⤢ 放大': ['⤢ Expand', '⤢ 拡大', '⤢ 확대'],
    '设为默认': ['Set Default', '既定に設定', '기본값 설정'],
    '保存为新预设': ['Save Preset', 'プリセット保存', '프리셋 저장'],
    '视频参数 · mode / duration / size / resolution / seed': ['Video params · mode / duration / size / resolution / seed', '動画パラメータ · mode / duration / size / resolution / seed', '영상 파라미터 · mode / duration / size / resolution / seed'],
    '生成模式': ['Generation Mode', '生成モード', '생성 모드'],
    '画幅': ['Aspect Ratio', 'アスペクト比', '화면비'],
    '文生视频': ['Text-to-Video', 'テキストから動画', '텍스트 → 영상'],
    '图生视频': ['Image-to-Video', '画像から動画', '이미지 → 영상'],
    '首尾帧生视频': ['Start/End Frame Video', '開始・終了フレーム動画', '시작/종료 프레임 영상'],
    '文生图': ['Text-to-Image', 'テキストから画像', '텍스트 → 이미지'],
    '图生图': ['Image-to-Image', '画像から画像', '이미지 → 이미지'],
    '＋ 新建': ['+ New', '＋ 新規', '＋ 새로 만들기'],
    '✓ 七段结构齐全': ['✓ All 7 Parts Ready', '✓ 7部構成完備', '✓ 7단 구조 완료'],
    '✓ 抬头参数': ['✓ Header', '✓ ヘッダー', '✓ 헤더'],
    '✓ 一·素材双锁': ['✓ 1 · Refs', '✓ 1 · 素材固定', '✓ 1 · 소재 잠금'],
    '✓ 二·空间物理': ['✓ 2 · Space', '✓ 2 · 空間物理', '✓ 2 · 공간 물리'],
    '✓ 三·逐镜节拍': ['✓ 3 · Beats', '✓ 3 · カット拍', '✓ 3 · 샷 비트'],
    '✓ 四·动作锚点': ['✓ 4 · Motion', '✓ 4 · 動作軸', '✓ 4 · 동작 앵커'],
    '✓ 五·声场节奏': ['✓ 5 · Sound', '✓ 5 · 音響拍', '✓ 5 · 사운드'],
    '✓ 六·前后接镜': ['✓ 6 · Hook', '✓ 6 · 繋ぎ', '✓ 6 · 컷 연결'],
    '✓ 七·风格防穿帮': ['✓ 7 · Guard', '✓ 7 · 破綻防止', '✓ 7 · 오류 방지'],
    '预演视频': ['Previz Video', 'プレビズ動画', '프리비즈 영상'],
    '角色素材': ['Character Ref', 'キャラ素材', '캐릭터 소재'],
    '道具素材': ['Prop Ref', '小道具素材', '소품 소재'],
    '场景素材': ['Scene Ref', '背景素材', '장면 소재'],
    '声音素材': ['Audio Ref', '音声素材', '오디오 소재'],
    '按生成目标拉取环节文字提示（列表模式无图/视频参考）': ['Pull text prompt from target stage (list mode has no media refs)', '対象工程からテキストプロンプトを取得', '대상 단계에서 텍스트 프롬프트 불러오기'],
    '生成后可下载到本地': ['Download generated result locally', '生成後にローカル保存可能', '생성 후 로컬 다운로드 가능'],
    '生成后发送到本环节': ['Send generated result to this stage', '生成後にこの工程へ送信', '생성 후 이 단계로 전송'],
    '查看列表/画布共用的生成溯源': ['View shared List/Canvas generation history', 'リスト/キャンバス共通の生成履歴を表示', '목록/캔버스 공용 생성 기록 보기'],
    'AI改写当前提示词（保留原文可还原）': ['AI rewrite current prompt (original preserved)', '現在のプロンプトをAIリライト（原文復元可）', '현재 프롬프트 AI 리라이트 (원문 복원 가능)'],
    '还原改写前的原本提示词': ['Restore original prompt before rewrite', 'リライト前の原文に戻す', '리라이트 전 원문으로 복원'],
    '设置角色/道具/场景改写规则': ['Configure rewrite rules for characters/props/scenes', 'キャラ/小道具/背景のリライト規則を設定', '캐릭터/소품/장면 리라이트 규칙 설정'],
    '把当前 Provider / 模型 / 参数设为本分类默认（与首选项同步）': ['Set current Provider / Model / params as category default', '現在の設定をこのカテゴリの既定にする', '현재 Provider/모델/파라미터를 카테고리 기본값으로 설정'],
    '把当前提示词 + Provider / 模型 / 参数存为新预设': ['Save current prompt + Provider / Model / params as preset', '現在のプロンプトと設定を新規プリセットに保存', '현재 프롬프트와 설정을 새 프리셋으로 저장'],
    '自定义时长滑杆': ['Custom duration slider', 'カスタム尺スライダー', '사용자 지정 길이 슬라이더'],
    '查看通用七段式导演规范、八大铁律与节拍调度速查': ['Open 7-Part Director Spec, 8 Golden Rules & beat cheat sheet', '7部構成ルール・8大鉄則の早見表を開く', '7단 감독 규범 및 8대 철칙 가이드 열기'],
    '复制该模板提示词': ['Copy this template prompt', 'このテンプレートをコピー', '이 템플릿 프롬프트 복사'],
    '编辑基础模块默认文案': ['Edit default base block text', '基本モジュールの既定文を編集', '기본 모듈 기본 문구 편집'],
    '把当前编辑区缺失的七段式模块一次性补齐': ['Auto-fill all missing 7-part sections in editor', '不足している7部構成モジュールを一括補完', '편집기에서 빠진 7단 모듈 일괄 채우기'],
    '按下方系统规则调用语言大模型改写当前提示词': ['Rewrite current prompt via LLM using the rules below', '下のシステム規則でLLMリライトを実行', '아래 시스템 규칙으로 LLM 프롬프트 리라이트'],
    '复制当前编辑区提示词': ['Copy editor prompt', '編集中のプロンプトをコピー', '현재 편집기 프롬프트 복사'],
    '载入完整七段式 v2.0 导演改稿/扩写系统指令': ['Load full 7-Part v2.0 director rewrite system prompt', '完全版 7部構成 v2.0 リライト指示を読込', '7단 v2.0 감독 리라이트 시스템 지침 불러오기'],
    '切换回精简通用影视提示词润色规则': ['Switch back to concise general film polish rules', '汎用映像リライト規則に戻す', '간결한 범용 영상 프롬프트 다듬기 규칙으로 전환'],

    // ===== API 设置（6个标签页 + 编辑弹窗） / 首选项 API与模型 / 全局日历 / API 用量 / 存储 / 独立窗口全补齐 =====
    'API 设置': ['API Settings', 'API 設定', 'API 설정'],
    '服务商': ['Providers', 'プロバイダー', '프로바이더'],
    'Agent 实例': ['Agent Instances', 'Agent インスタンス', 'Agent 인스턴스'],
    '路由表': ['Routing', 'ルーティング', '라우팅 테이블'],
    '调用诊断': ['Diagnostics', '接続診断', '호출 진단'],
    '预审规则': ['Pre-review Rules', '事前審査ルール', '사전 검토 규칙'],
    '连接测试': ['Test All', '接続テスト', '연결 테스트'],
    '＋ 添加 Provider': ['+ Add Provider', '＋ プロバイダー追加', '＋ 프로바이더 추가'],
    '+ 添加 Provider': ['+ Add Provider', '＋ プロバイダー追加', '＋ 프로바이더 추가'],
    '测试': ['Test', 'テスト', '테스트'],
    '图像': ['Image', '画像', '이미지'],
    'OpenAI 兼容': ['OpenAI Compatible', 'OpenAI 互換', 'OpenAI 호환'],
    'Legnext 专用': ['Legnext Dedicated', 'Legnext 専用', 'Legnext 전용'],
    '连接失败': ['Connection Failed', '接続失敗', '연결 실패'],
    'DeepSeek 主账号': ['DeepSeek Primary', 'DeepSeek メイン', 'DeepSeek 기본 계정'],
    '快速网关（示例）': ['Fast Gateway (Sample)', '高速ゲートウェイ（例）', '고속 게이트웨이 (예시)'],
    '本地 Ollama': ['Local Ollama', 'ローカル Ollama', '로컬 Ollama'],
    'Anthropic（示例）': ['Anthropic (Sample)', 'Anthropic（例）', 'Anthropic (예시)'],
    'claude-示例模型': ['claude-sample-model', 'claude-サンプルモデル', 'claude-예시모델'],
    'Gemini（示例）': ['Gemini (Sample)', 'Gemini（例）', 'Gemini (예시)'],
    'gemini-示例模型': ['gemini-sample-model', 'gemini-サンプルモデル', 'gemini-예시모델'],
    '视频网关（示例）': ['Video Gateway (Sample)', '動画ゲートウェイ（例）', '비디오 게이트웨이 (예시)'],
    '剧本 AI 排版': ['Script AI Formatting', '脚本 AI 整形', '대본 AI 서식 정리'],
    '剧本润色': ['Script Polish', '脚本ブラッシュアップ', '대본 윤문'],
    '拆分分镜头脚本': ['Split into Shot Script', 'コンテ台本へ分解', '콘티 대본으로 분할'],
    '从分镜提取资产': ['Extract Assets from Shots', 'コンテからアセット抽出', '콘티에서 에셋 추출'],
    '生成资产描述': ['Generate Asset Description', 'アセット説明を生成', '에셋 설명 생성'],
    '智能生成 · 提示词润色': ['Smart Gen · Prompt Polish', 'スマート生成 · プロンプト調整', '스마트 생성 · 프롬프트 다듬기'],
    '智能生成 · 节拍建议': ['Smart Gen · Beat Suggestions', 'スマート生成 · ビート提案', '스마트 생성 · 비트 제안'],
    '生成窗口 · AI Rewrite': ['Gen Window · AI Rewrite', '生成ウィンドウ · AIリライト', '생성 창 · AI 리라이트'],
    '导演 Agent 对话': ['Director Agent Chat', '監督 Agent チャット', '감독 Agent 대화'],
    'List · 文本生成': ['List · Text Gen', 'リスト · テキスト生成', '목록 · 텍스트 생성'],
    'Canvas · 文本生成': ['Canvas · Text Gen', 'キャンバス · テキスト生成', '캔버스 · 텍스트 생성'],
    'List · 图像生成': ['List · Image Gen', 'リスト · 画像生成', '목록 · 이미지 생성'],
    'Canvas · 图像生成': ['Canvas · Image Gen', 'キャンバス · 画像生成', '캔버스 · 이미지 생성'],
    'List · 视频生成': ['List · Video Gen', 'リスト · 動画生成', '목록 · 영상 생성'],
    'Canvas · 视频生成': ['Canvas · Video Gen', 'キャンバス · 動画生成', '캔버스 · 영상 생성'],
    'List · 音频生成': ['List · Audio Gen', 'リスト · 音声生成', '목록 · 오디오 생성'],
    'Canvas · 音频生成': ['Canvas · Audio Gen', 'キャンバス · 音声生成', '캔버스 · 오디오 생성'],
    '项目进度、跨环节协调与软件操作': ['Project progress, cross-stage coordination & app actions', '進捗管理・工程間連携・アプリ操作', '프로젝트 진행, 단계 간 조율 및 앱 작업'],
    '环节助手': ['Stage Assistant', '工程アシスタント', '단계 어시스턴트'],
    '当前环节及卡片内容': ['Current stage and card contents', '現在の工程とカード内容', '현재 단계 및 카드 내용'],
    '预审助手': ['Pre-review Assistant', '事前審査アシスタント', '사전 검토 어시스턴트'],
    '依据当前环节规则检查提交版本': ['Checks submissions against active stage rules', '工程ルールに基づき提出版を検査', '현재 단계 규칙에 따라 제출 버전 검사'],
    '整个项目库的进度、待办与工作台操作': ['Workspace-wide progress, to-dos & actions', 'ライブラリ全体の進捗・課題・操作', '전체 라이브러리 진행 상황, 할 일 및 작업'],
    '最近连接测试': ['Recent Connection Tests', '最近の接続テスト', '최근 연결 테스트'],
    '尚无测试记录。可在服务商卡片点击「测试」。': ['No test logs yet. Click “Test” on any provider card.', 'テスト履歴なし。プロバイダーの「テスト」を実行してください。', '테스트 기록이 없습니다. 프로바이더 카드에서 「테스트」를 클릭하세요.'],
    '模型回退记录': ['Model Fallback Log', 'モデル切替履歴', '모델 폴백 기록'],
    '尚无切换到备用模型的记录。': ['No fallback events recorded yet.', '予備モデルへの切替記録はありません。', '예비 모델 전환 기록이 없습니다.'],
    '提交 Agent 预审时，会使用对应环节的规则。': ['Stage-specific rules are applied when submitting for Agent pre-review.', 'Agent 事前審査では各工程のルールが適用されます。', 'Agent 사전 검토 제출 시 해당 단계의 규칙이 적용됩니다.'],
    '编辑预审规则': ['Edit Pre-review Rules', '事前審査ルールを編集', '사전 검토 규칙 편집'],
    '当前规则': ['Active Rules', '現在のルール', '현재 규칙'],
    '检查创意卡是否有清晰的一句话梗概、核心冲突与情绪目标；是否与参考素材方向一致；有无明显自相矛盾。': ['Check idea cards for a clear logline, core conflict, emotional goal, reference alignment, and consistency.', 'アイデアの一行要約・核となる葛藤・感情目標・参考素材との整合性を確認。', '아이디어 카드의 한 줄 로그라인, 핵심 갈등, 감정 목표 및 참고 소재 일관성을 점검.'],
    '检查导演意图是否可执行：视觉/听觉风格、节奏、必须保留与禁止事项是否写清；是否能指导下游剧本与分镜。': ['Check whether Director Intent is actionable: visual/audio tone, pacing, must-keeps, guardrails, and downstream clarity.', '演出意図の実行性（映像/音響トーン・テンポ・必須/禁止事項）を確認。', '연출 의도의 실행 가능성(시청각 스타일, 템포, 필수/금지 사항)을 점검.'],
    '检查剧本：场次完整、人物动机清楚、对白可演；是否落实导演意图；动作与情绪是否可拍。': ['Check script completeness, clear character motivation, playable dialogue, alignment with Director Intent, and filmable beats.', '脚本のシーン構成・動機・セリフ・演出意図の反映と撮影可能性を確認。', '대본의 씬 구성, 인물 동기, 대사 연기성 및 연출 의도 반영 여부를 점검.'],
    '检查分镜头脚本：镜号连续、景别/运镜合理、与剧本场次对应；动作与轴线是否交代清楚。': ['Check shot script numbering, framing/camera moves, scene alignment, action clarity, and 180-degree axis continuity.', 'コンテ台本のカット番号・サイズ/カメラワーク・脚本対応・視線軸を確認。', '콘티 대본의 샷 번호, 샷 사이즈/카메라워크, 대본 대응 및 시선축을 점검.'],
    '检查资产卡：锚定特征是否可复现、版本与来源是否齐全；与人物小传/场景设定是否一致；有无缺关键字段。': ['Check asset cards for reproducible locked traits, complete versions/sources, bio/setting consistency, and required fields.', 'アセットの固定特徴・バージョン・出典・設定整合性・必須項目を確認。', '에셋 카드의 고정 특성 재현성, 버전/출처, 설정 일관성 및 필수 항목을 점검.'],
    '检查故事板：与剧本场次顺序一致、must_preserve 是否保留、相邻格轴线/光感是否冲突。': ['Check storyboard scene order, must_preserve constraints, and continuity of axis & lighting across adjacent frames.', '絵コンテのシーン順・必須維持要素・隣接コマの軸線と光感を確認。', '스토리보드의 씬 순서, 필수 유지 요소, 인접 컷 축선 및 조명 일관성을 점검.'],
    '检查镜头卡：继承故事板机位与资产引用；视频版本与对白对位是否合理。': ['Check shot cards inherit storyboard camera & asset links, and verify video takes align with dialogue timing.', 'カットカードのカメラ/アセット継承と動画テイク・セリフ同期を確認。', '샷 카드의 카메라·에셋 상속 및 영상 테이크와 대사 싱크를 점검.'],
    '检查成片：成片版本、音画同步、交付规格是否满足；与上游选用镜头是否对应。': ['Check final cut version, A/V sync, delivery specs, and correspondence with selected upstream shots.', '完成版のバージョン・音画同期・納品仕様・上流採用カットとの一致を確認。', '최종본 버전, 음화 싱크, 납품 규격 및 상위 채택 샷 일치 여부를 점검.'],
    '检查外部平台导入：来源平台、文件归属、是否已正确分配到镜头卡；待分配是否积压。': ['Check external imports for source platform, file ownership, shot card assignment, and unassigned backlog.', '外部取込の元サイト・ファイル帰属・カット割当・未割当滞留を確認。', '외부 플랫폼 가져오기의 출처, 파일 귀속, 샷 배정 및 미배정 누적을 점검.'],
    '协议': ['Protocol', 'プロトコル', '프로토콜'],
    '模态': ['Modality', 'モダリティ', '모달리티'],
    '模型列表（逗号或顿号分隔）': ['Models (comma-separated)', 'モデル一覧（カンマ区切り）', '모델 목록 (쉼표로 구분)'],
    'API 模型名：': ['API model IDs:', 'API モデル名：', 'API 모델명:'],
    '（产品 DeepSeek-V4.1-Flash-1017）、': [' (DeepSeek-V4.1-Flash-1017), ', '（DeepSeek-V4.1-Flash-1017）、', ' (DeepSeek-V4.1-Flash-1017), '],
    '。填写展示名也会在发送时自动映射。': ['. Display names are mapped automatically on send.', '。表示名を入力しても送信時に自動変換されます。', '. 표시 이름을 입력해도 전송 시 자동 매핑됩니다.'],
    'API Key · 已保存：': ['API Key · Saved:', 'API Key · 保存済：', 'API Key · 저장됨:'],
    '空': ['Empty', '未設定', '비어 있음'],
    '密钥只写入本机 localStorage，不会出现在表格明文中。OpenAI 兼容地址请带 /v1（若服务商要求）。': ['Keys are stored only in local storage and never shown in plain text. Include /v1 in OpenAI-compatible Base URLs if required.', 'キーはローカルのみに保存され平文表示されません。OpenAI互換URLは必要に応じて /v1 を含めてください。', '키는 로컬에만 저장되며 표에 평문 노출되지 않습니다. OpenAI 호환 주소는 필요 시 /v1을 포함하세요.'],
    '如 my_openai': ['e.g. my_openai', '例: my_openai', '예: my_openai'],
    '如 我的 OpenAI': ['e.g. My OpenAI', '例: My OpenAI', '예: 내 OpenAI'],
    '请填写服务商的密钥': ['Enter your provider API key', 'プロバイダーの API キーを入力', '프로바이더 API 키를 입력하세요'],
    '填写 API Key': ['Enter API Key', 'API Key を入力', 'API Key 입력'],
    // Preferences -> API & Models (LLM Kill Switch & Default Models)
    '管理服务商与功能模型': ['Manage Providers & Feature Models', 'プロバイダーと機能モデルを管理', '프로바이더 및 기능 모델 관리'],
    '允许语言大模型调用': ['Allow Language LLM Calls', '言語 LLM の呼び出しを許可', '언어 LLM 호출 허용'],
    '总开关（默认开启）。': ['Master switch (default ON).', 'マスタースイッチ（既定オン）。', '마스터 스위치 (기본 켜짐).'],
    '· 启动：即使开启也不会自动打 deepseek；只有你点击 AI改写 / Agent 发送 / 生成 等按钮才放行一次。': ['· On launch: Never calls LLM automatically; runs only once per explicit click on AI Rewrite / Agent Send / Generate.', '· 起動時：オンでも自動通信せず、AIリライト・Agent送信・生成をクリックした時のみ1回実行します。', '· 시작 시: 켜져 있어도 자동 호출하지 않으며, AI 리라이트 / Agent 전송 / 생성 클릭 시에만 1회 허용됩니다.'],
    '· 退出：切断进行中的语言请求并清空放行令牌，避免后台继续消耗。': ['· On exit: Aborts in-flight LLM requests and clears approval tokens to prevent background usage.', '· 終了時：進行中のリクエストを中断し許可トークンを破棄してバックグラウンド消費を防ぎます。', '· 종료 시: 진행 중인 언어 요청을 중단하고 허용 토큰을 비워 백그라운드 소모를 방지합니다.'],
    '关闭后硬拦截所有 chat/completions。图片 / 视频 / 音频生成不受影响。': ['When OFF, all chat/completions are blocked. Image / Video / Audio generation is unaffected.', 'オフ時はすべての chat/completions を遮断します（画像・動画・音声生成には影響しません）。', '끄면 모든 chat/completions 호출이 차단됩니다. 이미지 / 영상 / 오디오 생성은 영향받지 않습니다.'],
    '已开启 · 仍须点击生成/发送才会请求': ['Enabled · Only calls when you click Generate / Send', '有効 · 生成/送信をクリックした時のみ通信', '켜짐 · 생성/전송 클릭 시에만 요청'],
    '已关闭 · 语言 LLM 全部拦截': ['Disabled · All language LLM calls blocked', '無効 · 言語 LLM 呼び出しを全遮断', '꺼짐 · 언어 LLM 호출 전체 차단'],
    '今日拦截': ['Blocked Today', '本日の遮断', '오늘 차단'],
    '次 · 放行调用见「API 用量」': [' · See “API Usage” for allowed calls', '件 · 許可履歴は「API 使用量」を参照', '회 · 허용 호출은 「API 사용량」 참조'],
    '全部环节': ['All Stages', '全工程', '모든 단계'],
    '文本生成': ['Text Gen', 'テキスト生成', '텍스트 생성'],
    '图像生成': ['Image Gen', '画像生成', '이미지 생성'],
    '视频生成': ['Video Gen', '動画生成', '영상 생성'],
    '音频生成': ['Audio Gen', '音声生成', '오디오 생성'],
    '生成窗口': ['Gen Window', '生成ウィンドウ', '생성 창'],
    '默认模型': ['Default Models', '既定モデル', '기본 모델'],
    '只给建议，不会自动删除 · 冷存储保留路径记录 · 历史永远不可删': ['Suggestions only — nothing auto-deleted · Cold storage preserves path records · History is never deleted', '提案のみ（自動削除なし）· コールド保存はパス保持 · 履歴は永久保持', '권장 사항만 표시 (자동 삭제 없음) · 콜드 스토리지 경로 유지 · 기록 영구 보존'],
    '拖动调整宽度（180–420）· 双击复位 232px': ['Drag to resize (180–420) · Double-click to reset (232px)', 'ドラッグで幅調整（180–420）· ダブルクリックで初期化', '드래그하여 너비 조절 (180–420) · 더블클릭 초기화'],
    // Global Calendar
    '所有项目与创意': ['All Projects & Ideas', '全プロジェクト＆アイデア', '모든 프로젝트 및 아이디어'],
    '今天': ['Today', '今日', '오늘'],
    '月': ['Month', '月', '월'],
    '周': ['Week', '週', '주'],
    '日': ['Day', '日', '일'],
    '添加里程碑': ['+ Milestone', 'マイルストーン追加', '마일스톤 추가'],
    '项目筛选': ['Filter by Project', 'プロジェクト絞り込み', '프로젝트 필터'],
    '显示全部': ['Show All', 'すべて表示', '모두 표시'],
    '事件类型': ['Event Types', 'イベント種別', '이벤트 유형'],
    '创意记录': ['Idea Note', 'アイデア記録', '아이디어 기록'],
    '孵化': ['Incubated', 'プロジェクト化', '프로젝트 전환'],
    '版本生成': ['Version Generated', 'バージョン生成', '버전 생성'],
    '版本上传': ['Version Uploaded', 'バージョン登録', '버전 업로드'],
    '待重审产生': ['Marked Stale', '再審査発生', '재검토 발생'],
    '里程碑': ['Milestone', 'マイルストーン', '마일스톤'],
    'Agent 预审（过程）': ['Agent Pre-review (Process)', 'Agent 事前審査（工程）', 'Agent 사전 검토 (과정)'],
    '↕ 排序（过程）': ['↕ Reorder (Process)', '↕ 並び替え（工程）', '↕ 정렬 (과정)'],
    '过程类事件（Agent 预审、排序）默认隐藏，可勾选显示。颜色 = 项目。点击事件跳到对应卡片 / 环节。里程碑由你手动添加。': ['Process events (Agent pre-review, reorder) are hidden by default. Color = Project. Click any event to jump to its card/stage.', '工程イベントは既定で非表示。色＝プロジェクト。クリックで該当カードへ移動。マイルストーンは手動追加。', '과정 이벤트(사전 검토·정렬)는 기본 숨김입니다. 색상 = 프로젝트. 클릭 시 해당 카드/단계로 이동합니다.'],
    '周一': ['Mon', '月', '월'],
    '周二': ['Tue', '火', '화'],
    '周三': ['Wed', '水', '수'],
    '周四': ['Thu', '木', '목'],
    '周五': ['Fri', '金', '금'],
    '周六': ['Sat', '土', '토'],
    '周日': ['Sun', '日', '일'],
    '终版定稿': ['Final Master', '最終確定版', '최종 확정본'],
    '本地文件夹': ['Local Folder', 'ローカルフォルダ', '로컬 폴더'],
    '单击查看项目日程，双击打开项目': ['Click to filter project schedule; double-click to open project', 'クリックで日程表示、ダブルクリックで開く', '클릭하여 일정 보기, 더블클릭하여 프로젝트 열기'],
    // API Usage Dashboard
    '本地仪表盘': ['Local Dashboard', 'ローカルダッシュボード', '로컬 대시보드'],
    '本地统计 · 仅记录本机允许放行的 API 调用（含 chat/completions）。不上传、不替代服务商控制台。': ['Local stats · Logs allowed local API calls only. Never uploaded; does not replace provider billing.', 'ローカル統計 · 本機で許可されたAPI呼出のみ記録。送信なし・公式請求の代替ではありません。', '로컬 통계 · 이 PC에서 허용된 API 호출만 기록합니다. 외부 전송 없음.'],
    '本地统计 · 记录本机每次放行/拦截的 API 调用（功能 / 环节 / 按钮 / 时段）。不上传、不替代服务商控制台账单。': ['Local stats · Logs allowed & blocked API calls (feature / stage / trigger / hour). Local only.', 'ローカル統計 · 許可/遮断されたAPI呼出を機能・工程・時間帯別に記録。ローカル限定。', '로컬 통계 · 허용/차단된 API 호출(기능/단계/버튼/시간대)을 로컬에만 기록합니다.'],
    '今日 Token': ['Tokens Today', '本日の Token', '오늘 토큰'],
    '本会话': ['This Session', '今セッション', '현재 세션'],
    '近7日合计': ['Last 7 Days', '直近7日合計', '최근 7일 합계'],
    '日期': ['Date', '日付', '날짜'],
    '次数': ['Calls', '回数', '횟수'],
    '输入': ['Input', '入力', '입력'],
    '输出': ['Output', '出力', '출력'],
    '合计': ['Total', '合計', '합계'],
    '功能': ['Feature', '機能', '기능'],
    '今日尚无记录': ['No records today', '本日の記録なし', '오늘 기록 없음'],
    '最近调用': ['Recent Calls', '最近の呼び出し', '최근 호출'],
    '暂无调用': ['No calls yet', '呼び出しなし', '호출 없음'],
    '清除今日本地记录': ['Clear Today’s Local Log', '本日のローカル記録を消去', '오늘 로컬 기록 지우기'],
    '按时段（小时桶）': ['By Hour', '時間帯別', '시간대별'],
    '时段': ['Hour', '時間帯', '시간대'],
    '合计 Token': ['Total Tokens', '合計 Token', '합계 토큰'],
    '无时段数据': ['No hourly data', '時間帯データなし', '시간대 데이터 없음'],
    '每一次调用': ['Every Call', '各呼び出し', '개별 호출'],
    'AI 改写时使用的系统规则': ['System instructions used for AI Rewrite', 'AIリライトに使用するシステム規則', 'AI 리라이트에 사용할 시스템 규칙'],
    // Standalone Windows (Manager / Hist / Diff / Prompt)
    '上一个（←）': ['Previous (←)', '前へ（←）', '이전 (←)'],
    '下一个（→）': ['Next (→)', '次へ（→）', '다음 (→)'],
    '＋ 新增音轨': ['+ Audio Track', '＋ 音声トラック', '＋ 오디오 트랙'],
    '新增音轨': ['Add Audio Track', '音声トラック追加', '오디오 트랙 추가'],
    '‹ 上镜': ['‹ Prev', '‹ 前へ', '‹ 이전'],
    '下镜 ›': ['Next ›', '次へ ›', '다음 ›'],
    '⏸ 暂停': ['⏸ Pause', '⏸ 一時停止', '⏸ 일시정지'],
    '静音': ['Mute', 'ミュート', '음소거'],
    '已静音': ['Muted', 'ミュート中', '음소거됨'],
    '回到开头': ['Jump to Start', '先頭へ戻る', '처음으로'],
    '时间码': ['Timecode', 'タイムコード', '타임코드'],
    '成片视频': ['Master Video', '完成映像', '완성 영상'],
    '镜头卡是交付 Premiere 的中枢 · 视频版本在检查器「视频版本」': ['Shot Cards are the Premiere delivery hub · Manage video takes in Inspector → Versions', 'カットカードは Premiere 納品の中枢 · 動画バージョンはインスペクタで管理', '샷 카드는 Premiere 납품 허브 · 영상 버전은 인스펙터 「버전」에서 관리'],
    '全局静音（一键静音画面原声与全部音轨）': ['Global Mute (mute video audio & all tracks)', '全体ミュート（動画原音と全トラックを消音）', '전체 음소거 (영상 원음 및 모든 트랙 음소거)'],
    '全局静音已开启（已静音画面原声与全部音轨）· 点击恢复声音': ['Global Mute ON (all audio muted) · Click to unmute', '全体ミュート中（全音声を消音中）· クリックで解除', '전체 음소거 켜짐 (모든 오디오 음소거) · 클릭하여 해제'],
    '当前音乐轨：': ['Current Music Track: ', '現在の音楽トラック：', '현재 음악 트랙: '],
    '暂无音乐块': ['No music clip', '音楽クリップなし', '음악 클립 없음'],
    '（零等待秒切）': [' (Instant Swap)', '（即座に切替）', ' (즉시 교체)'],
    '待办概览': ['To-Do Overview', '要対応リスト', '할 일 개요'],
    '验收': ['Review', '検収', '검수'],
    '重审': ['Re-review', '再審査', '재검토'],
    '孵化完成': ['Incubated', 'プロジェクト化完了', '프로젝트 전환 완료'],
    '打开 01 导演意图': ['Open 01 Director Intent', '01 演出意図を開く', '01 연출 의도 열기'],
    '导演意图卡 v001（草稿）已从创意意图卡派生；红线与锁定特征留空，等你填写。': ['Director Intent v001 (Draft) derived from your idea; guardrails & locked traits are ready for your input.', '演出意図カード v001（下書き）を作成しました。レッドラインと固定特徴を入力してください。', '연출 의도 카드 v001(초안)이 생성되었습니다. 레드라인과 고정 특징을 입력해 주세요.'],
    '环节概览': ['Stage Overview', '工程概要', '단계 개요'],
    '项目数据': ['Project Data', 'プロジェクトデータ', '프로젝트 데이터'],
    '尚无卡片': ['No cards yet', 'カードなし', '카드 없음'],
    '连续性提示': ['Continuity Hints', '整合性ヒント', '연속성 안내'],
    '大纲 · 场景与戏剧单元': ['Outline · Scenes & Units', 'アウトライン・シーン', '개요 · 씬 및 드라마 유닛'],
    '未分镜': ['No Shots', '未分解', '미분할'],
    '磁盘归档': ['Disk Archive', 'ディスク保存', '디스크 보관'],
    '场次': ['Scenes', 'シーン数', '씬 수'],
    '共': ['Total', '合計', '총'],
    '场次标题：INT. 内景 / EXT. 外景，后接地点 - 时间': ['Scene Heading: INT. / EXT. Location - Time', 'シーン見出し：INT. 屋内 / EXT. 屋外 場所 - 時間', '씬 제목: INT. 실내 / EXT. 실외 장소 - 시간'],
    '角色名：独占一行，对白写在下一行': ['Character: own line, dialogue below', '人物名：単独行、次の行にセリフ', '캐릭터명: 단독 줄, 다음 줄에 대사'],
    '括号说明：（低声）（画外音）': ['Parentheticals: (whispering) (V.O.)', 'ト書き：（小声）（オフ）', '괄호 지시: (속삭이며) (내레이션)'],
    '戏剧单元：((du_xx 名称))': ['Dramatic Unit: ((du_xx Name))', 'ドラマ単位：((du_xx 名称))', '드라마 유닛: ((du_xx 이름))'],
    '导演注释：[[备注]]': ['Director Note: [[note]]', '監督メモ：[[メモ]]', '감독 주석: [[메모]]'],
    '转场：CUT TO: 或 >居中<': ['Transition: CUT TO: or >Centered<', 'トランジション：CUT TO: / >中央<', '전환: CUT TO: 또는 >가운데<'],
    '整片母版': ['Master Cuts', 'マスター版', '마스터본'],
    '已通过单镜池': ['Approved Shots', '承認済カット', '승인된 샷 풀'],
    '拉片学习库': ['Frame Study Library', 'フレーム分析ライブラリ', '프레임 분석 라이브러리'],
    '+ 导入整片': ['+ Import Master', '+ 完成版を取込', '+ 마스터 가져오기'],
    '＋ 导入整片': ['+ Import Master', '＋ 完成版を取込', '＋ 마스터 가져오기'],
    '导入拉片': ['Import Study Film', '分析動画を取込', '분석 영상 가져오기'],
    '▶ 拉片审片': ['▶ Screening Room', '▶ 試写室で分析', '▶ 시사실 열기'],
    '改为单镜': ['Move to Shots', '単カットへ戻す', '개별 샷으로 이동'],
    '设为定版': ['Set as Master', '定版に設定', '최종본 지정'],
    '账号登录': ['Account Sign In', 'アカウントログイン', '계정 로그인'],
    '私有 NAS': ['Private NAS', 'プライベート NAS', '개인 NAS'],
    '导演中枢（项目主页）': ['Director Hub (Project Home)', 'ディレクターハブ（プロジェクトホーム）', '디렉터 허브 (프로젝트 홈)'],
    '角色资产卡': ['Character Asset', 'キャラアセット', '캐릭터 에셋 카드'],
    '场景资产卡': ['Scene Asset', 'シーンアセット', '장면 에셋 카드'],
    '道具资产卡': ['Prop Asset', '小道具アセット', '소품 에셋 카드'],
    '人物小传': ['Character Bio', '人物設定', '캐릭터 프로필'],
    '叙事层': ['Narrative Layer', '物語レイヤー', '서사 레이어'],
    '▶ 视频': ['▶ Video', '▶ 動画', '▶ 영상'],
    '分镜头脚本：景别（中文）· 画面 · Dialogue · Duration · 资产需求标签。由 02 剧本「拆分为分镜头脚本」写入；可再「拆分资产」更新到 04。': ['Shot Script: Shot Size · Visual · Dialogue · Duration · Asset Tags. Generated from 02 Script; extract assets to 04.', '絵コンテ脚本：サイズ・画面・台詞・尺・アセットタグ。02 脚本から分解し、04 アセットへ抽出できます。', '샷 스크립트: 샷 크기 · 화면 · 대사 · 길이 · 에셋 태그. 02 대본에서 분할하고 04 에셋으로 추출하세요.'],
    // Tooltips
    '搜索（Ctrl+K）': ['Search (Ctrl+K)', '検索（Ctrl+K）', '검색 (Ctrl+K)'],
    '搜索 / 命令面板 (Ctrl+K)': ['Search / Command Palette (Ctrl+K)', '検索 / コマンドパレット (Ctrl+K)', '검색 / 명령 팔레트 (Ctrl+K)'],
    '刷新（重新读取本环节素材/缩略图）': ['Refresh stage media & thumbnails', 'この工程の素材とサムネイルを再読込', '이 단계의 미디어 및 썸네일 새로고침'],
    '提交 Agent 预审': ['Submit for Agent pre-review', 'AI 事前審査へ提出', 'Agent 사전 검토 제출'],
    '未锁定：上游拆分 / 更新可写入本环节': ['Unlocked: upstream splits/updates can write here', 'ロック解除中：上流からの反映が可能', '잠금 해제됨: 상위 분할/업데이트 반영 가능'],
    '展开环节概况': ['Expand stage overview', '工程概要を展開', '단계 개요 펼치기'],
    '进入卡片详情（双击仍为放大）': ['Open card details (double-click to zoom)', 'カード詳細を開く（ダブルクリックで拡大）', '카드 상세 열기 (더블클릭 확대)'],
    '取消置顶': ['Unpin', 'ピン留め解除', '고정 해제'],
    '编辑器': ['Editor', 'エディタ', '편집기'],
    '戏剧单元卡片': ['Dramatic Unit Cards', 'ドラマ単位カード', '드라마 유닛 카드'],
    '模式布局：标准模式（点开切换 / 管理）': ['Workspace layout: Standard (click to switch)', 'レイアウト：標準モード（クリックで切替）', '레이아웃: 표준 모드 (클릭하여 전환)']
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
      if (st) return (DICT[m[1].trim()]?.[idx] || m[1]) + ' · ' + st;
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
    if ((m = trimmed.match(/^导演工作台\s*·\s*DWB(?:\s+V(.+))?$/))) {
      return `${DICT['导演工作台'][idx]} · DWB${m[1] ? ' V' + m[1] : ''}`;
    }
    if ((m = trimmed.match(/^DWB\s+V([\d.]+)\s*\|\s*©\s*(\d+)\s*二次元bug$/))) {
      return `DWB V${m[1]} | © ${m[2]} 二次元bug`;
    }
    if ((m = trimmed.match(/^API 生成\s*—\s*导演工作台\s*[vV](.+)$/))) {
      return `${DICT['API 生成 — 导演工作台'][idx]} v${m[1]}`;
    }
    if ((m = trimmed.match(/^提示词库\s*·\s*常用模板\s*—\s*导演工作台\s*·\s*DWB\s*[vV](.+)$/))) {
      return `${DICT['提示词库 · 常用模板 — 导演工作台 · DWB'][idx]} V${m[1]}`;
    }
    if ((m = trimmed.match(/^最终路径[:：]\s*(.+)$/))) {
      return (['Path: ', '保存先：', '최종 경로: '][idx]) + m[1];
    }
    if ((m = trimmed.match(/^当前版本\s*V(.+)$/))) {
      return `${DICT['当前版本'][idx]} V${m[1]}`;
    }
    if ((m = trimmed.match(/^发现新版本\s*V(.+)$/))) {
      return `${DICT['发现新版本'][idx]} V${m[1]}`;
    }
    if ((m = trimmed.match(/^创意「(.+?)」尚未添加封面素材$/))) {
      return [`Idea “${m[1]}” has no cover media yet`, `アイデア「${m[1]}」のカバー素材が未設定です`, `아이디어 「${m[1]}」에 아직 커버 소재가 없습니다`][idx];
    }
    if ((m = trimmed.match(/^参考\s*(\d+)\s*·\s*情绪板\s*(\d+)\s*·\s*笔记\s*(\d+)$/))) {
      return [`Refs ${m[1]} · Mood ${m[2]} · Notes ${m[3]}`, `参考 ${m[1]} · ムード ${m[2]} · メモ ${m[3]}`, `참고 ${m[1]} · 무드보드 ${m[2]} · 노트 ${m[3]}`][idx];
    }
    if ((m = trimmed.match(/^创意\s*·\s*(种子|孵化中|搁置)\s*·\s*(.+)$/))) {
      const st = DICT[m[1]]?.[idx] || m[1];
      const when = m[2].replace(/^今天\s*/, ['Today ', '今日 ', '오늘 '][idx]).replace(/^昨天\s*/, ['Yesterday ', '昨日 ', '어제 '][idx]);
      return `${DICT['创意'][idx]} · ${st} · ${when}`;
    }
    if ((m = trimmed.match(/^09 声场配乐台已生成方案（(\d+)\s*个版本）$/))) {
      return [`09 Score Desk Generated Scores (${m[1]} versions)`, `09 スコア制作の生成案（${m[1]} 件）`, `09 스코어 데스크 생성 버전 (${m[1]}개)`][idx];
    }
    if ((m = trimmed.match(/^项目音频目录成品（(\d+)\s*个文件）$/))) {
      return [`Project Audio Folder (${m[1]} files)`, `プロジェクト音声ファイル（${m[1]} 件）`, `프로젝트 오디오 폴더 (${m[1]}개 파일)`][idx];
    }
    if ((m = trimmed.match(/^正在渲染\s*48\s*kHz\s*立体声配乐…\s*(\d+%)$/))) {
      return [`Rendering 48 kHz stereo score… ${m[1]}`, `48 kHz ステレオ楽曲を書き出し中… ${m[1]}`, `48 kHz 스테레오 음악 렌더링 중… ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^渲染\s*(\d+%)…?$/))) {
      return [`Rendering ${m[1]}…`, `書き出し中 ${m[1]}…`, `렌더링 ${m[1]}…`][idx];
    }
    if ((m = trimmed.match(/^已选\s*(\d+)$/))) {
      return [`Selected ${m[1]}`, `${m[1]} 件選択`, `${m[1]}개 선택`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*字$/))) {
      return [`${m[1]} chars`, `${m[1]} 文字`, `${m[1]}자`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*场$/))) {
      return [`${m[1]} scenes`, `${m[1]} シーン`, `${m[1]}씬`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*行$/))) {
      return [`${m[1]} lines`, `${m[1]} 行`, `${m[1]}줄`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*条$/))) {
      return [`${m[1]} items`, `${m[1]} 件`, `${m[1]}개`][idx];
    }
    if ((m = trimmed.match(/^共\s*(\d+)\s*个版本$/))) {
      return [`${m[1]} versions`, `計 ${m[1]} バージョン`, `총 ${m[1]}개 버전`][idx];
    }
    if ((m = trimmed.match(/^待验收\s*(\d+)\s*·\s*待重审\s*(\d+)$/))) {
      return [`Pending ${m[1]} · Re-review ${m[2]}`, `検収待ち ${m[1]} · 再審査 ${m[2]}`, `검수 대기 ${m[1]} · 재검토 ${m[2]}`][idx];
    }
    if ((m = trimmed.match(/^项目操作记录\s*·\s*(\d+)$/))) {
      return [`Project Log · ${m[1]}`, `プロジェクト操作履歴 · ${m[1]}`, `프로젝트 작업 기록 · ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^数据驾驶舱[\s　]+(.+)$/))) {
      return `${DICT['数据驾驶舱'][idx]}  ${m[1]}`;
    }
    if ((m = trimmed.match(/^请先打开或孵化一个项目（例如：.+）$/))) {
      return ['Open or incubate a project first', '先にプロジェクトを開くかプロジェクト化してください', '먼저 프로젝트를 열거나 프로젝트로 전환하세요'][idx];
    }
    if ((m = trimmed.match(/^原型[:：]\s*(\d\d)$/))) {
      return [`Prototype: ${m[1]}`, `プロトタイプ: ${m[1]}`, `프로토타입: ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^跟随默认(?:\s*·\s*(.+))?$/))) {
      return (['Follow Default', '既定に従う', '기본값 따름'][idx]) + (m[1] ? ' · ' + m[1] : '');
    }
    if ((m = trimmed.match(/^已失效\s*·\s*(.+)$/))) {
      return (['Unavailable · ', '無効 · ', '만료됨 · '][idx]) + m[1];
    }
    if ((m = trimmed.match(/^删除音频轨「(.+?)」$/))) {
      return [`Delete Audio Track “${m[1]}”`, `音声トラック「${m[1]}」を削除`, `오디오 트랙 「${m[1]}」 삭제`][idx];
    }
    if ((m = trimmed.match(/^已新增音频轨「(.+?)」$/))) {
      return [`Added audio track “${m[1]}”`, `音声トラック「${m[1]}」を追加しました`, `오디오 트랙 「${m[1]}」 추가됨`][idx];
    }
    if ((m = trimmed.match(/^已删除音频轨「(.+?)」$/))) {
      return [`Deleted audio track “${m[1]}”`, `音声トラック「${m[1]}」を削除しました`, `오디오 트랙 「${m[1]}」 삭제됨`][idx];
    }
    if ((m = trimmed.match(/^09\s+(.+?)\s*·\s*(.+)$/))) {
      const a = DICT[m[1]]?.[idx] || m[1], b = DICT[m[2]]?.[idx] || m[2];
      if (a !== m[1] || b !== m[2]) return `09 ${a} · ${b}`;
    }
    // Dynamic real-project patterns
    if ((m = trimmed.match(/^当前环节\s*·\s*(.+)$/))) {
      const rest = DICT[m[1]]?.[idx] || m[1];
      return (['Stage · ', '現在工程 · ', '현재 단계 · '][idx]) + rest;
    }
    if ((m = trimmed.match(/^占位\s*([\d.]+)s$/))) {
      return [`Placeholder ${m[1]}s`, `ダミー ${m[1]}秒`, `임시 ${m[1]}초`][idx];
    }
    if ((m = trimmed.match(/^已分配\s*(\d+)$/))) {
      return [`Assigned ${m[1]}`, `割当済 ${m[1]}`, `배정됨 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^待分配\s*(\d+)$/))) {
      return [`Unassigned ${m[1]}`, `未割当 ${m[1]}`, `미배정 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^已选\s*(\d+)\s*\/\s*(\d+)$/))) {
      return [`Selected ${m[1]} / ${m[2]}`, `選択中 ${m[1]} / ${m[2]}`, `선택됨 ${m[1]} / ${m[2]}`][idx];
    }
    if ((m = trimmed.match(/^08\s*外部平台归档\s*·\s*改于\s*(.+)$/))) {
      return [`08 External Archive · Edited ${m[1]}`, `08 外部アーカイブ · 更新 ${m[1]}`, `08 외부 아카이브 · 수정 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^小传\s+(.+)$/))) {
      return [`Bio ${m[1]}`, `詳細 ${m[1]}`, `프로필 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^(\d+)px\/秒$/))) {
      return [`${m[1]}px/s`, `${m[1]}px/秒`, `${m[1]}px/초`][idx];
    }
    if ((m = trimmed.match(/^入([\d.]+[–-][\d.]+)$/))) {
      return [`In ${m[1]}`, `イン ${m[1]}`, `시작 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^卡\s*(\d+)\s*·\s*已通过\s*(\d+)$/))) {
      return [`Cards ${m[1]} · Approved ${m[2]}`, `カード ${m[1]} · 承認済 ${m[2]}`, `카드 ${m[1]} · 승인 ${m[2]}`][idx];
    }
    if ((m = trimmed.match(/^项目数据[\s　]+已通过\s*(\d+\s*\/\s*\d+)$/))) {
      return [`Project Data · Approved ${m[1]}`, `プロジェクトデータ · 承認済 ${m[1]}`, `프로젝트 데이터 · 승인 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^API 列表生成\s*—\s*导演工作台\s*[vV](.+)$/))) {
      return `${DICT['API 列表生成 — 导演工作台'][idx]} v${m[1]}`;
    }
    if ((m = trimmed.match(/^✅\s*七段式自检\s*(\d+\/\d+)\s*全项通过(\s*▾)?$/))) {
      return [`✅ 7-Part Check ${m[1]} Passed${m[2] || ''}`, `✅ 7部構成チェック ${m[1]} 合格${m[2] || ''}`, `✅ 7단 자체 점검 ${m[1]} 통과${m[2] || ''}`][idx];
    }
    if ((m = trimmed.match(/^通知中心\s*·\s*红\s*(\d+)\s*需要审阅\s*·\s*橙\s*(\d+)\s*待重审\/连续性\s*·\s*蓝\s*(\d+)\s*系统与 Agent$/))) {
      return [`Notifications · ${m[1]} Review · ${m[2]} Stale/Continuity · ${m[3]} System & Agent`, `通知センター · 要審査 ${m[1]} · 再審査/整合 ${m[2]} · システム ${m[3]}`, `알림 센터 · 검토 ${m[1]} · 재검토/연속성 ${m[2]} · 시스템 ${m[3]}`][idx];
    }
    if ((m = trimmed.match(/^09\s*配乐（本机可见）共\s*(\d+)\s*个任务，已采用\s*(\d+)，剪辑已变\s*(\d+)$/))) {
      return [`09 Score (Local) · ${m[1]} tasks, ${m[2]} adopted, ${m[3]} edit changed`, `09 作曲（ローカル）計 ${m[1]} 件、採用 ${m[2]}、編集変更 ${m[3]}`, `09 스코어 (로컬) 총 ${m[1]}건, 채택 ${m[2]}, 편집 변경 ${m[3]}`][idx];
    }
    if ((m = trimmed.match(/^锚定特征\s*(\d+)\s*·\s*可变\s*(\d+)$/))) {
      return [`Locked traits ${m[1]} · Flexible ${m[2]}`, `固定特徴 ${m[1]} · 可変 ${m[2]}`, `고정 특성 ${m[1]} · 가변 ${m[2]}`][idx];
    }
    if ((m = trimmed.match(/^视频版本\s*(\d+)\s*个$/))) {
      return [`${m[1]} video takes`, `動画バージョン ${m[1]} 件`, `영상 버전 ${m[1]}개`][idx];
    }
    if ((m = trimmed.match(/^资产\s*(\d+)$/))) {
      return [`Assets ${m[1]}`, `アセット ${m[1]}`, `에셋 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*个版本$/))) {
      return [`${m[1]} versions`, `${m[1]} バージョン`, `${m[1]}개 버전`][idx];
    }
    if ((m = trimmed.match(/^关键词\s*(\d+)\s*·\s*红线\s*(\d+)\s*·\s*锁定\s*(\d+)$/))) {
      return [`Keywords ${m[1]} · Rules ${m[2]} · Locked ${m[3]}`, `キーワード ${m[1]} · 規約 ${m[2]} · 固定 ${m[3]}`, `키워드 ${m[1]} · 규칙 ${m[2]} · 고정 ${m[3]}`][idx];
    }
    if ((m = trimmed.match(/^导演意图卡\s*(v\d+)$/i))) {
      return [`Director Intent ${m[1]}`, `演出意図カード ${m[1]}`, `연출 의도 카드 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^整片母版\s*(\d+)$/))) {
      return [`Master Cuts ${m[1]}`, `マスター版 ${m[1]}`, `마스터본 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^已通过单镜池\s*(\d+)$/))) {
      return [`Approved Shots ${m[1]}`, `承認済カット ${m[1]}`, `승인된 샷 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*格(\s*▾)?$/))) {
      return [`${m[1]} cols${m[2] || ''}`, `${m[1]} コマ${m[2] || ''}`, `${m[1]}열${m[2] || ''}`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*句$/))) {
      return [`${m[1]} lines`, `${m[1]} セリフ`, `${m[1]}줄`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*变体$/))) {
      return [`${m[1]} variants`, `${m[1]} バリアント`, `변형 ${m[1]}개`][idx];
    }
    if ((m = trimmed.match(/^([\d.]+)\s*天$/))) {
      return [`${m[1]}d`, `${m[1]}日`, `${m[1]}일`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*分$/))) {
      return [`${m[1]}m`, `${m[1]}分`, `${m[1]}분`][idx];
    }
    if ((m = trimmed.match(/^第\s*(\d+)\s*场(?:\s*·\s*(.+))?$/))) {
      const base = [`Scene ${m[1]}`, `シーン ${m[1]}`, `씬 ${m[1]}`][idx];
      return m[2] ? `${base} · ${m[2]}` : base;
    }
    if ((m = trimmed.match(/^([vV]\d+)\s*[（(]当前[）)]$/))) {
      return [`${m[1]} (Current)`, `${m[1]}（現在）`, `${m[1]} (현재)`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*场\s*·\s*(\d+)\s*个戏剧单元\s*·\s*(\d+)\s*行$/))) {
      return [`${m[1]} scenes · ${m[2]} units · ${m[3]} lines`, `${m[1]} シーン · ${m[2]} 単位 · ${m[3]} 行`, `${m[1]}씬 · ${m[2]}유닛 · ${m[3]}줄`][idx];
    }
    if ((m = trimmed.match(/^共\s*(\d+)\s*镜\s*·\s*只读\s*·\s*点「编辑」后可改$/))) {
      return [`${m[1]} shots · Read-only · Click “Edit” to modify`, `計 ${m[1]} カット · 読取専用 · 「編集」で変更可`, `총 ${m[1]}샷 · 읽기 전용 · 「편집」 클릭 후 수정`][idx];
    }
    if ((m = trimmed.match(/^由创意「(.+?)」孵化(?:\s*·\s*创建\s*([\d-]+)\s*·\s*最近活动\s*(.+))?$/))) {
      if (m[2]) return [`Incubated from “${m[1]}” · Created ${m[2]} · Active ${m[3]}`, `「${m[1]}」からプロジェクト化 · 作成 ${m[2]} · 更新 ${m[3]}`, `「${m[1]}」에서 전환 · 생성 ${m[2]} · 최근 ${m[3]}`][idx];
      return [`Incubated from “${m[1]}”`, `「${m[1]}」からプロジェクト化`, `「${m[1]}」에서 전환됨`][idx];
    }
    if ((m = trimmed.match(/^·\s*(\d+)\s*·\s*每行\s*自适应→(\d+)$/))) {
      return [`· ${m[1]} · Auto ${m[2]}/row`, `· ${m[1]} · 自動 ${m[2]}/行`, `· ${m[1]} · 자동 ${m[2]}열`][idx];
    }
    if ((m = trimmed.match(/^(.+?)\s*（零等待秒切）$/))) {
      return `${m[1]}${DICT['（零等待秒切）'][idx]}`;
    }
    if ((m = trimmed.match(/^全项目审阅队列\s*·\s*(\d+)\s*张$/))) {
      return [`Project review queue · ${m[1]} cards`, `プロジェクト審査キュー · ${m[1]} 枚`, `전체 검토 대기열 · ${m[1]}장`][idx];
    }
    if ((m = trimmed.match(/^等待导演验收\s*·\s*(\d+)\s*张$/))) {
      return [`Awaiting director approval · ${m[1]} cards`, `監督検収待ち · ${m[1]} 枚`, `감독 검수 대기 · ${m[1]}장`][idx];
    }
    if ((m = trimmed.match(/^上游变更待重审\s*·\s*(\d+)\s*张$/))) {
      return [`Stale from upstream edits · ${m[1]} cards`, `上流変更による再審査 · ${m[1]} 枚`, `상위 변경 재검토 대기 · ${m[1]}장`][idx];
    }
    if ((m = trimmed.match(/^连接正常\s*(\d+)\s*·\s*连接失败\s*(\d+)\s*·\s*待测试\s*(\d+)\s*·\s*未配置\s*(\d+)$/))) {
      return [`Online ${m[1]} · Failed ${m[2]} · Untested ${m[3]} · Unconfigured ${m[4]}`, `正常 ${m[1]} · 失敗 ${m[2]} · 未テスト ${m[3]} · 未設定 ${m[4]}`, `정상 ${m[1]} · 실패 ${m[2]} · 미테스트 ${m[3]} · 미설정 ${m[4]}`][idx];
    }
    if ((m = trimmed.match(/^模式布局[:：]\s*(.+?)（点开切换\s*\/\s*管理）$/))) {
      const modeName = DICT[m[1]]?.[idx] || m[1];
      return [`Layout: ${modeName} (click to switch)`, `レイアウト：${modeName}（クリックで切替）`, `레이아웃: ${modeName} (클릭하여 전환)`][idx];
    }
    if ((m = trimmed.match(/^今天\s*(\d\d:\d\d)$/))) {
      return [`Today ${m[1]}`, `今日 ${m[1]}`, `오늘 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^改于\s*(.+)$/))) {
      return [`Edited ${m[1]}`, `更新 ${m[1]}`, `수정 ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^环节概览\s*·\s*(.+)$/))) {
      return `${DICT['环节概览'][idx]} · ${DICT[m[1]]?.[idx] || m[1]}`;
    }
    if ((m = trimmed.match(/^Recent History\s*·\s*连续性提示$/))) {
      return [`Recent History · Continuity Hints`, `最近の履歴 · 整合性ヒント`, `최근 기록 · 연속성 안내`][idx];
    }
    if ((m = trimmed.match(/^R13\s*·\s*第\s*(\d+)\s*场故事板顺序与剧本顺序不一致（只提示，不自动重排）$/))) {
      return [`R13 · Scene ${m[1]} storyboard order differs from script (hint only, no auto-reorder)`, `R13 · シーン ${m[1]} の絵コンテ順が脚本と異なります（通知のみ）`, `R13 · 씬 ${m[1]} 스토리보드 순서가 대본과 다릅니다 (안내 전용)`][idx];
    }
    if ((m = trimmed.match(/^Review Mode\s*·\s*单击右侧详情，双击放大.*每行\s*(\d+)\s*格$/))) {
      return [`Review Mode · Click details, double-click zoom · ←/→ browse · Enter fullscreen · ${m[1]}/row`, `レビューモード · クリックで詳細、ダブルクリックで拡大 · 1行 ${m[1]} コマ`, `검토 모드 · 클릭 상세, 더블클릭 확대 · ←/→ 이동 · 행당 ${m[1]}열`][idx];
    }
    if ((m = trimmed.match(/^编辑\s*Provider\s*·\s*(.+)$/))) {
      return [`Edit Provider · ${m[1]}`, `プロバイダー編集 · ${m[1]}`, `프로바이더 편집 · ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^当前默认[:：]\s*(.+)$/))) {
      return [`Default: ${m[1]}`, `現在の既定：${m[1]}`, `현재 기본값: ${m[1]}`][idx];
    }
    if ((m = trimmed.match(/^(\d{4})\s*年\s*(\d{1,2})\s*月$/))) {
      const enMonths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      return [`${enMonths[(+m[2] - 1) % 12] || m[2]} ${m[1]}`, `${m[1]}年 ${m[2]}月`, `${m[1]}년 ${m[2]}월`][idx];
    }
    if ((m = trimmed.match(/^(\d+)\s*个事件$/))) {
      return [`${m[1]} events`, `${m[1]} 件のイベント`, `이벤트 ${m[1]}건`][idx];
    }
    if ((m = trimmed.match(/^\+(\d+)\s*更多$/))) {
      return [`+${m[1]} more`, `+${m[1]} 件`, `+${m[1]}개 더보기`][idx];
    }
    if ((m = trimmed.match(/^·\s*(.+)$/))) {
      const sub = translateText(m[1], lang);
      if (sub !== m[1]) return '· ' + sub;
    }
    // Status bar breadcrumb: "Project / 04 资产 / 角色" or "API 设置 / 04 Assets / Characters"
    if ((m = trimmed.match(/^(.+?)\s*\/\s*(\d\d)\s+([^/]+?)(?:\s*\/\s*(.+))?$/))) {
      const stKey = m[2] + ' ' + m[3].trim();
      const st = DICT[stKey]?.[idx] || (m[2] + ' ' + (DICT[m[3].trim()]?.[idx] || m[3].trim()));
      const grp = m[4] ? (DICT[m[4].trim()]?.[idx] || m[4].trim()) : '';
      const rawLead = m[1].trim();
      const proj = rawLead === '雾港' ? (['Workspace', 'ワークスペース', '워크스페이스'][idx]) : translateText(rawLead, lang);
      return grp ? `${proj} / ${st} / ${grp}` : `${proj} / ${st}`;
    }
    if (trimmed.includes(' · ')) {
      const parts = trimmed.split(' · ');
      let changed = false;
      const mapped = parts.map(p => {
        const sub = translateText(p, lang);
        if (sub !== p) { changed = true; return sub; }
        return p;
      });
      if (changed) return raw.replace(trimmed, mapped.join(' · '));
    }
    return raw;
  }

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'SVG', 'CANVAS', 'VIDEO', 'AUDIO', 'PRE', 'CODE']);
  let applying = false;

  function shouldSkipEl(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute('data-no-i18n')) return true;
    if (el.classList && (el.classList.contains('ad-b') || el.classList.contains('tl-wave') || el.classList.contains('tl-ruler'))) return true;
    if (el.id === 'tl_playhead') return true;
    return false;
  }

  function processElement(el, lang) {
    if (shouldSkipEl(el)) return;
    const tag = el.tagName;
    if (tag === 'TEXTAREA' && el.id !== 'ad_in' && !el.hasAttribute('data-score-el')) {
      // Still translate placeholder/title/aria-label on textareas without touching user input value!
      for (const attr of ['title', 'placeholder', 'aria-label']) {
        if (!el.hasAttribute(attr)) continue;
        const cur = el.getAttribute(attr);
        let rec = origAttrMap.get(el);
        if (!rec) { rec = {}; origAttrMap.set(el, rec); }
        const saved = rec[attr];
        const source = saved && saved.shown === cur ? saved.source : cur;
        const nextVal = lang === 'zh' ? source : translateText(source, lang);
        rec[attr] = { source, shown: nextVal };
        if (cur !== nextVal) el.setAttribute(attr, nextVal);
      }
      return;
    }

    // Handle data-sub, title, placeholder, aria-label attributes with stale-safe {source, shown} tracking
    for (const attr of ['data-sub', 'title', 'placeholder', 'aria-label']) {
      if (!el.hasAttribute(attr)) continue;
      const cur = el.getAttribute(attr);
      let rec = origAttrMap.get(el);
      if (!rec) { rec = {}; origAttrMap.set(el, rec); }
      const saved = rec[attr];
      const source = saved && saved.shown === cur ? saved.source : cur;
      const targetVal = lang === 'zh' ? source : translateText(source, lang);
      rec[attr] = { source, shown: targetVal };
      if (cur !== targetVal) el.setAttribute(attr, targetVal);
    }

    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    // Handle child text nodes with stale-safe {source, shown} tracking
    for (let n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) {
        const cur = n.nodeValue;
        if (!cur || !cur.trim()) continue;
        const saved = origTextMap.get(n);
        const source = saved && saved.shown === cur ? saved.source : cur;
        const nextVal = lang === 'zh' ? source : translateText(source, lang);
        origTextMap.set(n, { source, shown: nextVal });
        if (cur !== nextVal) n.nodeValue = nextVal;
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

  const dirtyNodes = new Set();
  let flushQueued = false;
  function flushDirty() {
    flushQueued = false;
    if (applying || getLang() === 'zh') { dirtyNodes.clear(); return; }
    const batch = [...dirtyNodes];
    dirtyNodes.clear();
    applying = true;
    try {
      const lang = getLang();
      for (const node of batch) {
        if (!node || !node.isConnected) continue;
        if (node.nodeType === 3) {
          if (node.parentElement && !shouldSkipEl(node.parentElement)) processElement(node.parentElement, lang);
        } else if (node.nodeType === 1) {
          processElement(node, lang);
        }
      }
    } finally {
      applying = false;
    }
  }

  function queueNode(node) {
    if (!node || applying || getLang() === 'zh') return;
    if (node.nodeType === 1 && shouldSkipEl(node)) return;
    dirtyNodes.add(node);
    if (!flushQueued) {
      flushQueued = true;
      Promise.resolve().then(flushDirty);
    }
  }

  function init() {
    // Localize CSS pseudo-element badges (e.g. .dw362-miss::after "素材缺失")
    if (!document.getElementById('dw_i18n_css')) {
      const st = document.createElement('style');
      st.id = 'dw_i18n_css';
      st.textContent = [
        ':root[lang="en"] .dw362-miss::after{content:"Missing media";}',
        ':root[lang="ja"] .dw362-miss::after{content:"素材なし";}',
        ':root[lang="ko"] .dw362-miss::after{content:"소재 없음";}'
      ].join('\n');
      (document.head || document.documentElement).appendChild(st);
    }
    root.DW_RUNTIME?.on?.('render:after', () => apply());
    // Sync language across all open BrowserWindows in real time
    window.addEventListener('storage', (e) => {
      if (e.key === 'dw_lang' || e.key === 'dw_lang_v12') {
        try { if (typeof S !== 'undefined') S.lang = getLang(); } catch (_) {}
        apply();
      }
    });
    if (document.body) {
      // Lightweight targeted dirty-subtree observer: covers ALL modals/drawers/popups at 0 playhead overhead!
      const mo = new MutationObserver((muts) => {
        if (applying || getLang() === 'zh') return;
        for (const m of muts) {
          if (m.type === 'childList') {
            for (const n of m.addedNodes) {
              if (n.nodeType === 1 || n.nodeType === 3) queueNode(n);
            }
          }
        }
      });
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
