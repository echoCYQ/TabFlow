document.addEventListener('DOMContentLoaded', () => {
  /* ---- i18n ---- */
  const I18N = {
    zh: {
      views:'视图', allTabs:'全部标签', byDomain:'按域名', byTime:'按时间', byWindow:'按窗口', byGroup:'按标签组', byBookmark:'收藏夹',
      domains:'域名', windowsLabel:'窗口', tabGroupsLabel:'标签组', bookmarksLabel:'收藏夹', settings:'设置',
      greetingSub:'高效管理你的标签页', searchPlaceholder:'搜索标签页（标题、URL、域名）...',
      tabs:'个标签', windowsUnit:'个窗口', domainsUnit:'个域名',
      timeAll:'全部', today:'今天',
      sGeneral:'通用', sLang:'语言',
      sAppearance:'外观', sAppearanceDesc:'自定义主题、圆角风格和视觉效果。',
      sCorner:'圆角样式', cornerRounded:'圆角', cornerPill:'胶囊', cornerSquare:'直角',
      sTheme:'主题配色',
      sFont:'字体显示', fontDefault:'默认', fontThin:'Maple 极细', fontLight:'Maple 细体', fontRegular:'Maple 常规', fontSemiBold:'Maple 半粗',
      sLayout:'布局 & 间距', sLayoutDesc:'调整卡片大小、间距和密度。',
      sCardSize:'卡片大小', sizeCompact:'紧凑', sizeNormal:'标准', sizeLarge:'宽松',
      sGap:'卡片间距', sCols:'每行列数', sParticles:'背景粒子',
      sGroupTabs:'分组 & 标签', sGroupTabsDesc:'控制分组方式、排序和显示内容。',
      sSwitcher:'快速切换', sSwitcherDesc:'在 Chrome 快捷键设置中修改快捷键。',
      sAltRelease:'松开修饰键自动关闭', sCurrentKey:'当前快捷键', sChangeKey:'修改快捷键',
      sDefaultView:'默认视图', viewAll:'全部', viewDomain:'域名', viewTime:'时间', viewWindow:'窗口', viewGroup:'标签组', viewBookmark:'收藏夹',
      sShowFavicon:'显示图标', sShowDomain:'显示域名', sShowUrl:'显示完整URL',
      sShowTime:'显示时间', sShowActive:'显示活跃标记',
      sDuplicates:'重复标签', sDuplicatesDesc:'自动检测并标记重复标签页。', sHighlightDupes:'高亮重复标签',
      justNow:'刚刚', mAgo:'分钟前', hAgo:'小时前', dAgo:'天前',
      noTabs:'没有找到标签页', tryDifferent:'试试其他搜索词', tabsHere:'标签页将显示在这里',
      window:'窗口', current:'当前', tabsUnit:'个标签',
      morningGreet:'早上好 ☀️', noonGreet:'下午好', eveningGreet:'晚上好 🌙', lateGreet:'夜深了',
      close:'关闭', active:'活跃', closeAll:'关闭全部', closeGroup:'关闭该组', ungrouped:'未分组', collapsed:'已折叠',
      last5:'最近 5 分钟', last10:'最近 10 分钟', last30:'最近 30 分钟', last1h:'最近 1 小时', older:'更早',
      weatherLoading:'获取天气中...', weatherFail:'无法获取天气', humidity:'湿度', wind:'风速',
      feelsLike:'体感', sunrise:'日出', sunset:'日落', forecast:'未来天气',
      mon:'周一', tue:'周二', wed:'周三', thu:'周四', fri:'周五', sat:'周六', sun:'周日',
      location:'位置', changeCity:'切换城市', cityPlaceholder:'输入城市名（英文）...', searching:'搜索中...',
      bookmarks:'收藏夹', openAll:'打开全部', items:'项', folder:'文件夹', noBookmarks:'暂无收藏',
      sShowSeconds:'显示秒', sShowDate:'显示日期',
      sWeatherCity:'天气城市', weatherCityPlaceholder:'输入城市名（英文）...', weatherCityNone:'未设置',
      searchPlaceholderBookmarks:'搜索收藏（标题、URL、域名）...', searchHintTabs:'标签页', searchHintBookmarks:'收藏',
      bmByDomain:'按域名', bmByFolder:'按文件夹',
      nowPlaying:'正在播放', noAudio:'暂无播放', muted:'已静音', mute:'静音', unmute:'取消静音',
      home:'首页', homeWelcome:'欢迎回来', homeNoAudio:'当前没有播放中的音频',
      todayLabel:'今日', todayBrowsed:'浏览页面', todayNewTabs:'打开标签', topSite:'最常访问',
      playlist:'播放列表', prevTrack:'上一个', nextTrack:'下一个', playPause:'播放/暂停', loadingStats:'统计中...',
      sHomeModules:'首页模块', sShowWeather:'显示天气', sShowTodayStats:'显示今日统计', sShowAudioPanel:'显示音频面板',
      weatherNow:'当前天气', forecastToday:'今日预报',
      sWeatherRefresh:'天气刷新间隔', todoTitle:'待办事项', todoAdd:'添加待办...', todoEmpty:'暂无待办事项',
      todoCreated:'创建', todoCompleted:'完成', todoDelete:'删除', sShowTodo:'显示待办', weatherCached:'已缓存',
      todoPage:'待办',
      calendarPage:'日历', sShowCalendar:'显示日历',
      sDataBackup:'数据备份', sDataBackupDesc:'导出或还原全部数据（待办、设置、自定义分类等）。',
      sBackupExport:'导出全部数据', sBackupExportBtn:'导出备份',
      sBackupImport:'还原全部数据', sBackupImportBtn:'选择备份文件',
      sBackupSuccess:'备份导出成功！', sRestoreSuccess:'数据还原成功！页面将刷新。', sRestoreFail:'还原失败：无效的备份文件格式。',
      sTodoReport:'待办 & 周报'
    },
    en: {
      views:'Views', allTabs:'All Tabs', byDomain:'By Domain', byTime:'By Time', byWindow:'By Window', byGroup:'By Tab Group', byBookmark:'Bookmarks',
      domains:'Domains', windowsLabel:'Windows', tabGroupsLabel:'Tab Groups', bookmarksLabel:'Bookmarks', settings:'Settings',
      greetingSub:'Manage your tabs efficiently', searchPlaceholder:'Search tabs by title, URL, or domain...',
      tabs:'tabs', windowsUnit:'windows', domainsUnit:'domains',
      timeAll:'All', today:'Today',
      sGeneral:'General', sLang:'Language',
      sAppearance:'Appearance', sAppearanceDesc:'Customize theme, corner style, and visual effects.',
      sCorner:'Corner Style', cornerRounded:'Rounded', cornerPill:'Pill', cornerSquare:'Square',
      sTheme:'Theme',
      sFont:'Font', fontDefault:'Default', fontThin:'Maple Thin', fontLight:'Maple Light', fontRegular:'Maple Regular', fontSemiBold:'Maple SemiBold',
      sLayout:'Layout & Spacing', sLayoutDesc:'Adjust card sizes, gaps, and density.',
      sCardSize:'Card Size', sizeCompact:'Compact', sizeNormal:'Normal', sizeLarge:'Large',
      sGap:'Card Gap', sCols:'Columns', sParticles:'Particles',
      sGroupTabs:'Groups & Tabs', sGroupTabsDesc:'Control grouping, sorting, and display.',
      sSwitcher:'Quick Switch', sSwitcherDesc:'Change shortcut in Chrome shortcut settings.',
      sAltRelease:'Close on modifier release', sCurrentKey:'Current shortcut', sChangeKey:'Change shortcut',
      sDefaultView:'Default View', viewAll:'All', viewDomain:'Domain', viewTime:'Time', viewWindow:'Window', viewGroup:'Tab Group', viewBookmark:'Bookmarks',
      sShowFavicon:'Show favicon', sShowDomain:'Show domain', sShowUrl:'Show full URL',
      sShowTime:'Show time', sShowActive:'Show active badge',
      sDuplicates:'Duplicates', sDuplicatesDesc:'Detect and mark duplicate tabs.', sHighlightDupes:'Highlight duplicates',
      justNow:'just now', mAgo:'m ago', hAgo:'h ago', dAgo:'d ago',
      noTabs:'No tabs found', tryDifferent:'Try a different search', tabsHere:'Tabs will appear here',
      window:'Window', current:'Current', tabsUnit:'tabs',
      morningGreet:'Good morning ☀️', noonGreet:'Good afternoon', eveningGreet:'Good evening 🌙', lateGreet:'Late night',
      close:'Close', active:'ACTIVE', closeAll:'Close all', closeGroup:'Close group', ungrouped:'Ungrouped', collapsed:'Collapsed',
      last5:'Last 5 min', last10:'Last 10 min', last30:'Last 30 min', last1h:'Last 1 hour', older:'Older',
      weatherLoading:'Loading weather...', weatherFail:'Unable to get weather', humidity:'Humidity', wind:'Wind',
      feelsLike:'Feels like', sunrise:'Sunrise', sunset:'Sunset', forecast:'Forecast',
      mon:'Mon', tue:'Tue', wed:'Wed', thu:'Thu', fri:'Fri', sat:'Sat', sun:'Sun',
      location:'Location', changeCity:'Change city', cityPlaceholder:'Enter city name...', searching:'Searching...',
      bookmarks:'Bookmarks', openAll:'Open all', items:'items', folder:'Folder', noBookmarks:'No bookmarks',
      sShowSeconds:'Show seconds', sShowDate:'Show date',
      sWeatherCity:'Weather City', weatherCityPlaceholder:'Enter city name...', weatherCityNone:'Not set',
      searchPlaceholderBookmarks:'Search bookmarks by title, URL, or domain...', searchHintTabs:'Tabs', searchHintBookmarks:'Bookmarks',
      bmByDomain:'By domain', bmByFolder:'By folder',
      nowPlaying:'Now Playing', noAudio:'No audio playing', muted:'Muted', mute:'Mute', unmute:'Unmute',
      home:'Home', homeWelcome:'Welcome back', homeNoAudio:'No audio is currently playing',
      todayLabel:'Today', todayBrowsed:'pages viewed', todayNewTabs:'tabs opened', topSite:'Top site',
      playlist:'Playlist', prevTrack:'Previous', nextTrack:'Next', playPause:'Play/Pause', loadingStats:'Loading stats...',
      sHomeModules:'Home Modules', sShowWeather:'Show weather', sShowTodayStats:'Show today stats', sShowAudioPanel:'Show audio panel',
      weatherNow:'Current', forecastToday:'Today\'s forecast',
      sWeatherRefresh:'Refresh interval', todoTitle:'To-Do', todoAdd:'Add todo...', todoEmpty:'No todos yet',
      todoCreated:'Created', todoCompleted:'Done', todoDelete:'Delete', sShowTodo:'Show todo list', weatherCached:'Cached',
      todoPage:'Todos',
      calendarPage:'Calendar', sShowCalendar:'Show calendar',
      sDataBackup:'Data Backup', sDataBackupDesc:'Export or restore all data (todos, settings, custom types, etc.).',
      sBackupExport:'Export All Data', sBackupExportBtn:'Export Backup',
      sBackupImport:'Restore All Data', sBackupImportBtn:'Select Backup File',
      sBackupSuccess:'Backup exported successfully!', sRestoreSuccess:'Data restored successfully! Page will reload.', sRestoreFail:'Restore failed: Invalid backup file format.',
      sTodoReport:'Todos & Report'
    }
  };

  const DEFAULTS = {
    theme:'violet', corners:'rounded', cardSize:'normal', lang:'zh',
    cardGap:8, cardCols:5, particles:true, particleStyle:'float', particleSpeed:3, bgGlow:true, bgGlowStyle:'soft', bgGlowSpeed:3, defaultView:'home', fontFamily:'default',
    showFavicon:true, showDomain:true, showUrl:true, showTime:true, showActive:true,
    highlightDupes:true, altReleaseClose:true,
    showSeconds:false, showDate:true,
    showWeather:true, showTodayStats:true, showAudioPanel:true,
    weatherRefreshInterval:30, showTodoList:true, showCalendar:true,
    autoBackup:false, todoDescMode:'edit', todoDescHeight:0, fontSize:14, fontLineHeight:1.5, fontLetterSpacing:0,
    weekReportAI:{ enabled:false, provider:'openai', baseUrl:'', apiKey:'', model:'' },
    weekReportSkills:[
      { id:'default-concise', name:'简洁总结', prompt:'你是一名周报助手，请将给定的本周已完成事项整理成简洁、分点的周报，突出重点，不要虚构内容。' },
      { id:'default-formal', name:'汇报体', prompt:'你是一名周报助手，请将给定的本周已完成事项改写为正式的向上汇报语气周报，包含"本周工作""下周计划（若无信息可留空）"等小节，不要虚构内容。' }
    ],
    weekReportActiveSkillId:'default-concise'
  };

  const state = {
    tabs:[], windows:[], tabGroups:[], view:'all', search:'', timeRange:'all',
    selectedDomain:null, selectedWindow:null, selectedGroup:null, tabTimestamps:{},
    settings:{...DEFAULTS, weekReportAI:{...DEFAULTS.weekReportAI}, weekReportSkills:DEFAULTS.weekReportSkills.map(sk=>({...sk}))}, weather:null, bmSubView:'folder', audioMedia:{}, audioCurrentId:null, todos:[]
  };

  const $=id=>document.getElementById(id);
  const content=$('content');
  let t = () => I18N[state.settings.lang] || I18N.zh;

  init();

  async function init() {
    updateClock(); setInterval(updateClock,1000);
    loadTabTimestamps();
    if(window.TabFlowTodo){
      await window.TabFlowTodo.init(msg,t,esc,state,(view)=>{
        state.view=view;
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
        render();
      });
      window.TabFlowTodo.setUpdateBadge(updateTodoBadge);
      await window.TabFlowTodo.loadTodos();
    }
    if(window.TabFlowCalendar){
      await window.TabFlowCalendar.init(msg,t,esc,state,(view)=>{
        state.view=view;
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
        render();
      });
    }
    await loadSettings();
    applyAllSettings();
    await loadTabs();
    bindEvents();
    bindNewtabSwitcherEvent();
    loadCurrentShortcut();
  }

  async function loadCurrentShortcut() {
    try {
      const res = await msg({ action: 'getShortcut' });
      const el = document.getElementById('currentShortcut');
      if (el && res?.shortcut) el.textContent = res.shortcut;
    } catch(e) {}
  }

  function bindNewtabSwitcherEvent() {
    window.addEventListener('tabflow-open', () => {
      const data = window.__tabflowData;
      if (data) buildSwitcherOverlay(data);
    });
  }

  /* ---- i18n apply ---- */
  function applyI18n() {
    const lang = t();
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (lang[key]) el.textContent = lang[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      if (lang[key]) el.placeholder = lang[key];
    });
    updateGreeting();
    updateSearchContext();
  }

  function updateSearchContext(){
    const isBookmarks=state.view==='bookmarks';
    const input=$('searchInput');
    input.placeholder=isBookmarks?t().searchPlaceholderBookmarks:t().searchPlaceholder;
    const badge=$('searchContextBadge');
    if(badge)badge.textContent=isBookmarks?t().searchHintBookmarks:t().searchHintTabs;
  }

  /* ---- Settings ---- */
  async function loadSettings() {
    try {
      const res = await msg({action:'getSettings'});
      if (res?.settings) Object.assign(state.settings, res.settings);
    } catch(e){}
    state.view = state.settings.defaultView || 'all';
    if(location.hash){
      const hv=location.hash.slice(1);
      if(['home','all','domain','time','windows','groups','bookmarks','todo','proxy','calendar'].includes(hv)) state.view=hv;
    }
  }
  function saveSettings() { msg({action:'setSettings',settings:state.settings}); }

  function applyAllSettings() {
    const s = state.settings;
    document.documentElement.setAttribute('data-theme',s.theme);
    document.documentElement.setAttribute('data-corners',s.corners);
    document.documentElement.setAttribute('data-card-size',s.cardSize);
    document.documentElement.setAttribute('data-font',s.fontFamily||'default');
    document.documentElement.style.setProperty('--card-gap',s.cardGap+'px');
    document.documentElement.style.setProperty('--card-cols',s.cardCols);
    // Apply font size / line height / letter spacing globally
    const fs=s.fontSize||14, lh=s.fontLineHeight||1.5, ls=(s.fontLetterSpacing||0)+'px';
    document.documentElement.style.setProperty('--global-font-size',fs+'px');
    document.documentElement.style.setProperty('--global-line-height',lh);
    document.documentElement.style.setProperty('--global-letter-spacing',ls);

    syncTG('cornerStyleGroup',s.corners); syncTG('cardSizeGroup',s.cardSize);
    syncTG('defaultViewGroup',s.defaultView); syncTG('langGroup',s.lang);
    syncTG('fontGroup',s.fontFamily||'default');
    syncTG('todoDescModeGroup',s.todoDescMode||'edit');
    syncR('fontSizeSlider','fontSizeVal',s.fontSize||14,'px'); syncR('fontLineHeightSlider','fontLineHeightVal',s.fontLineHeight||1.5,''); syncR('fontLetterSpacingSlider','fontLetterSpacingVal',s.fontLetterSpacing||0,'px');
    syncR('cardGap','cardGapVal',s.cardGap,'px'); syncR('cardCols','cardColsVal',s.cardCols,'');
    syncCB('particlesToggle',s.particles); syncTG('particleStyleGroup',s.particleStyle||'float');
    syncR('particleSpeed','particleSpeedVal',s.particleSpeed||3,'');
    syncCB('bgGlowToggle',s.bgGlow); syncTG('bgGlowStyleGroup',s.bgGlowStyle||'soft'); syncR('bgGlowSpeed','bgGlowSpeedVal',s.bgGlowSpeed||3,'');
    syncCB('showFavicon',s.showFavicon);
    syncCB('showDomain',s.showDomain); syncCB('showUrl',s.showUrl);
    syncCB('showTime',s.showTime); syncCB('showActive',s.showActive); syncCB('highlightDupes',s.highlightDupes);
    syncCB('altReleaseToggle',s.altReleaseClose);
    syncCB('showSeconds',s.showSeconds); syncCB('showDateToggle',s.showDate);
    syncCB('showWeatherToggle',s.showWeather); syncCB('showTodayStatsToggle',s.showTodayStats); syncCB('showAudioPanelToggle',s.showAudioPanel);
    syncCB('showTodoToggle',s.showTodoList); syncTG('weatherRefreshGroup',String(s.weatherRefreshInterval||30));
    syncTG('calAgendaDaysGroup',String(s.calAgendaDays||3));
    syncCB('autoBackupToggle',s.autoBackup);
    const abInfo=$('autoBackupInfo'); if(abInfo) abInfo.style.display=s.autoBackup?'':'none';

    document.querySelectorAll('.theme-card').forEach(c=>c.classList.toggle('active',c.dataset.theme===s.theme));
    document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===state.view));

    if(s.particles)createParticles();else $('particles').innerHTML='';
    document.body.classList.toggle('no-bg-glow',s.bgGlow===false);
    document.body.classList.remove('bg-glow-breathe','bg-glow-rotate','bg-glow-wave');
    const glowStyle=s.bgGlowStyle||'soft';
    if(glowStyle!=='soft')document.body.classList.add('bg-glow-'+glowStyle);
    document.documentElement.style.setProperty('--bg-glow-duration',[44,32,20,13,8][(Number(s.bgGlowSpeed)||3)-1]+'s');
    /* force restart animation so duration/style change takes effect */
    document.body.classList.add('bg-glow-restart');
    requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('bg-glow-restart')));
    applyI18n();
    const cityDisplay=$('weatherCityDisplay');
    if(cityDisplay&&s.weatherCity)cityDisplay.textContent=s.weatherCity;
  }

  function syncTG(id,val){const el=$(id);if(!el)return;el.querySelectorAll('.stg-btn').forEach(b=>b.classList.toggle('active',b.dataset.val===val))}
  function syncR(id,vid,val,u){const el=$(id);if(el){el.value=val;$(vid).textContent=val+u}}
  function syncCB(id,val){const el=$(id);if(el)el.checked=val}

  /* ---- Tabs ---- */
  async function loadTabs() {
    try {
      const [tabsRes,winsRes] = await Promise.all([msg({action:'getAllTabs'}),msg({action:'getAllWindows'})]);
      state.tabs = tabsRes.tabs||[];
      state.tabGroups = tabsRes.tabGroups||[];
      console.log('[TabFlow newtab] received tabGroups:', state.tabGroups);
      console.log('[TabFlow newtab] tabs with groupId:', state.tabs.filter(t=>t.groupId && t.groupId !== -1).map(t=>({id:t.id, title:t.title, groupId:t.groupId})));
      state.windows = (winsRes.windows||[]).filter(w=>w.type==='normal');
      recordTimestamps(); render();
    } catch(e) {
      content.innerHTML=`<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-text">TabFlow</div><div class="empty-sub">加载为Chrome扩展后查看标签</div></div>`;
    }
  }
  function msg(d){return new Promise(r=>chrome.runtime.sendMessage(d,res=>{const le=chrome.runtime.lastError;if(le){r({success:false,error:le.message||'扩展后台无响应'})}else{r(res)}}))}
  function recordTimestamps(){const n=Date.now();state.tabs.forEach(t=>{if(!state.tabTimestamps[t.id])state.tabTimestamps[t.id]=n});const ids=new Set(state.tabs.map(t=>t.id));Object.keys(state.tabTimestamps).forEach(id=>{if(!ids.has(+id))delete state.tabTimestamps[id]});saveTabTimestamps()}
  function loadTabTimestamps(){try{const s=localStorage.getItem('tf_ts');if(s)state.tabTimestamps=JSON.parse(s)}catch(e){}}
  function saveTabTimestamps(){try{localStorage.setItem('tf_ts',JSON.stringify(state.tabTimestamps))}catch(e){}}

  /* ---- Todos (delegated to TabFlowTodo) ---- */
  function updateTodoBadge(){
    if(!window.TabFlowTodo)return;
    const count=window.TabFlowTodo.getPendingCount();
    const sb=document.getElementById('todoSidebarCount');
    if(sb)sb.textContent=count||'';
    const tb=document.getElementById('todoTopbarBadge');
    if(tb){tb.textContent=count;tb.style.display=count>0?'':'none'}
  }

  /* ---- Events ---- */
  function bindEvents() {
    $('searchInput').addEventListener('input',e=>{state.search=e.target.value;render()});

    document.querySelectorAll('.sidebar-btn[data-view]').forEach(btn=>{
      btn.addEventListener('click',()=>{
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active'); state.view=btn.dataset.view;
        state.selectedDomain=null; state.selectedWindow=null; state.selectedGroup=null; updateSearchContext(); render();
      });
    });

    document.querySelectorAll('.time-btn').forEach(btn=>{
      btn.addEventListener('click',()=>{
        document.querySelectorAll('.time-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active'); state.timeRange=btn.dataset.range; render();
      });
    });

    $('settingsBtn').addEventListener('click',()=>{
      $('settingsOverlay').classList.add('open');
      if(window.TabFlowTodo) window.TabFlowTodo.renderWeekReportSettings();
    });
    $('settingsClose').addEventListener('click',closeSettings);
    $('settingsOverlay').addEventListener('click',e=>{if(e.target===$('settingsOverlay'))closeSettings()});

    /* ---- Donate modal ---- */
    const donateOverlay=$('donateOverlay');
    const donateLightbox=$('donateLightbox');
    const donateLightboxImg=$('donateLightboxImg');
    $('donateBtn').addEventListener('click',()=>{donateOverlay.style.display='flex'});
    $('donateClose').addEventListener('click',()=>{donateOverlay.style.display='none'});
    donateOverlay.addEventListener('click',e=>{if(e.target===donateOverlay)donateOverlay.style.display='none'});
    document.querySelectorAll('.donate-qr').forEach(img=>{
      img.addEventListener('click',()=>{donateLightboxImg.src=img.src;donateLightbox.style.display='flex'});
    });
    donateLightbox.addEventListener('click',()=>{donateLightbox.style.display='none'});
    // Settings left-nav: switch between config pages
    const settingsNav=$('settingsNav');
    if(settingsNav){
      settingsNav.querySelectorAll('.settings-nav-item').forEach(btn=>{
        btn.addEventListener('click',()=>{
          settingsNav.querySelectorAll('.settings-nav-item').forEach(b=>b.classList.remove('active'));
          btn.classList.add('active');
          document.querySelectorAll('.settings-page').forEach(p=>p.classList.toggle('active',p.dataset.panel===btn.dataset.panel));
          const body=document.querySelector('.settings-body');
          if(body)body.scrollTop=0;
        });
      });
    }

    document.querySelectorAll('.theme-card').forEach(c=>{
      c.addEventListener('click',()=>{state.settings.theme=c.dataset.theme;applyAndSave()});
    });

    bindTG('langGroup',v=>{state.settings.lang=v;applyAndSave();render()});
    bindTG('cornerStyleGroup',v=>{state.settings.corners=v;applyAndSave()});
    bindTG('fontGroup',v=>{state.settings.fontFamily=v;applyAndSave()});
    bindTG('cardSizeGroup',v=>{state.settings.cardSize=v;applyAndSave()});
    bindTG('defaultViewGroup',v=>{state.settings.defaultView=v;state.view=v;applyAndSave();render()});
    bindR('cardGap','cardGapVal','px',v=>{state.settings.cardGap=v;applyAndSave()});
    bindR('cardCols','cardColsVal','',v=>{state.settings.cardCols=v;applyAndSave()});
    bindCB('particlesToggle',v=>{state.settings.particles=v;applyAndSave()});
    bindTG('particleStyleGroup',v=>{state.settings.particleStyle=v;applyAndSave()});
    bindR('particleSpeed','particleSpeedVal','',v=>{state.settings.particleSpeed=v;applyAndSave()});
    bindCB('bgGlowToggle',v=>{state.settings.bgGlow=v;applyAndSave()});
    bindTG('bgGlowStyleGroup',v=>{state.settings.bgGlowStyle=v;applyAndSave()});
    bindR('bgGlowSpeed','bgGlowSpeedVal','',v=>{state.settings.bgGlowSpeed=v;applyAndSave()});
    bindCB('altReleaseToggle',v=>{state.settings.altReleaseClose=v;applyAndSave()});
    bindCB('showFavicon',v=>{state.settings.showFavicon=v;applyAndSave();render()});
    bindCB('showDomain',v=>{state.settings.showDomain=v;applyAndSave();render()});
    bindCB('showUrl',v=>{state.settings.showUrl=v;applyAndSave();render()});
    bindCB('showTime',v=>{state.settings.showTime=v;applyAndSave();render()});
    bindCB('showActive',v=>{state.settings.showActive=v;applyAndSave();render()});
    bindCB('highlightDupes',v=>{state.settings.highlightDupes=v;applyAndSave();render()});
    bindCB('showSeconds',v=>{state.settings.showSeconds=v;applyAndSave();updateClock()});
    bindCB('showDateToggle',v=>{state.settings.showDate=v;applyAndSave();updateClock()});
    bindCB('showWeatherToggle',v=>{state.settings.showWeather=v;applyAndSave();render()});
    bindCB('showTodayStatsToggle',v=>{state.settings.showTodayStats=v;applyAndSave();render()});
    bindCB('showAudioPanelToggle',v=>{state.settings.showAudioPanel=v;applyAndSave();render()});
    bindCB('showTodoToggle',v=>{state.settings.showTodoList=v;applyAndSave();render()});
    bindCB('showCalendarToggle',v=>{state.settings.showCalendar=v;applyAndSave();render()});
    bindTG('calAgendaDaysGroup',v=>{state.settings.calAgendaDays=+v;applyAndSave();render()});
    bindCB('autoBackupToggle',v=>{state.settings.autoBackup=v;applyAndSave();msg({action:v?'enableAutoBackup':'disableAutoBackup'});const info=document.getElementById('autoBackupInfo');if(info)info.style.display=v?'flex':'none'});
    bindTG('weatherRefreshGroup',v=>{state.settings.weatherRefreshInterval=+v;applyAndSave()});
    // Todo desc mode toggle
    bindTG('todoDescModeGroup',v=>{state.settings.todoDescMode=v;applyAndSave()});
    // Font size/line height/letter spacing sliders
    const fsSlider=$('fontSizeSlider'); if(fsSlider){fsSlider.addEventListener('input',()=>{state.settings.fontSize=+fsSlider.value;$('fontSizeVal').textContent=fsSlider.value+'px';applyAllSettings()});fsSlider.addEventListener('change',()=>{saveSettings()})}
    const lhSlider=$('fontLineHeightSlider'); if(lhSlider){lhSlider.addEventListener('input',()=>{state.settings.fontLineHeight=+lhSlider.value;$('fontLineHeightVal').textContent=lhSlider.value;applyAllSettings()});lhSlider.addEventListener('change',()=>{saveSettings()})}
    const lsSlider=$('fontLetterSpacingSlider'); if(lsSlider){lsSlider.addEventListener('input',()=>{state.settings.fontLetterSpacing=+lsSlider.value;$('fontLetterSpacingVal').textContent=lsSlider.value+'px';applyAllSettings()});lsSlider.addEventListener('change',()=>{saveSettings()})}

    const weatherCityDisplay=$('weatherCityDisplay');
    const weatherCitySetting=$('weatherCitySetting');
    const weatherCityInput=$('weatherCityInput');
    const weatherCitySaveBtn=$('weatherCitySaveBtn');
    if(weatherCityDisplay){
      weatherCityDisplay.style.cursor='pointer';
      weatherCityDisplay.addEventListener('click',()=>{weatherCitySetting.classList.toggle('editing');if(weatherCitySetting.classList.contains('editing'))weatherCityInput.focus()});
      weatherCitySaveBtn.addEventListener('click',async()=>{
        const name=weatherCityInput.value.trim();if(!name)return;
        weatherCitySaveBtn.textContent='...';
        const result=await geocodeCity(name);
        if(result){
          weatherCitySaveBtn.textContent='✓';
          state.settings.weatherLat=result.lat;state.settings.weatherLon=result.lon;state.settings.weatherCity=result.displayName;
          saveSettings();weatherCityDisplay.textContent=result.displayName;
          localStorage.removeItem('tf_weather_cache');
        }else{
          weatherCitySaveBtn.textContent='✗';
          setTimeout(()=>{weatherCitySaveBtn.textContent='✓';weatherCitySaveBtn.innerHTML='&#10003;'},2000);
        }
        weatherCitySetting.classList.remove('editing');weatherCityInput.value='';
      });
      weatherCityInput.addEventListener('keydown',e=>{if(e.key==='Enter')weatherCitySaveBtn.click()});
    }

    const changeKeyBtn = document.getElementById('changeKeyBtn');
    if (changeKeyBtn) changeKeyBtn.addEventListener('click', () => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }));

    // Data backup / restore
    const exportAllBtn = document.getElementById('exportAllDataBtn');
    if (exportAllBtn) {
      exportAllBtn.addEventListener('click', async () => {
        try {
          const res = await msg({ action: 'exportAllData' });
          if (res && res.exportData) {
            // Also export IndexedDB attachments
            if (window.TabFlowTodo && window.TabFlowTodo.exportAttachments) {
              const attachments = await window.TabFlowTodo.exportAttachments();
              res.exportData.attachments = attachments;
            }
            const blob = new Blob([JSON.stringify(res.exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tabflow-backup-${new Date().toISOString().slice(0,10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            alert(t().sBackupSuccess);
          }
        } catch(e) {
          alert(t().sRestoreFail);
        }
      });
    }
    const importAllBtn = document.getElementById('importAllDataBtn');
    if (importAllBtn) {
      importAllBtn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file'; input.accept = '.json';
        input.addEventListener('change', async () => {
          const file = input.files[0]; if (!file) return;
          try {
            const text = await file.text();
            const obj = JSON.parse(text);
            if (!obj.data || typeof obj.data !== 'object') throw new Error('Invalid format');
            // Attachments are exported at the top level (sibling to `data`); fall back to
            // the nested location for safety across backup variants.
            const attachData = obj.attachments || obj.data.attachments || null;
            delete obj.data.attachments;
            await msg({ action: 'importAllData', data: obj.data });
            // Restore IndexedDB attachments
            if (attachData && window.TabFlowTodo && window.TabFlowTodo.importAttachments) {
              await window.TabFlowTodo.importAttachments(attachData);
            }
            alert(t().sRestoreSuccess);
            setTimeout(() => location.reload(), 500);
          } catch(e) {
            alert(t().sRestoreFail);
          }
        });
        input.click();
      });
    }

    $('timeDisplay').style.cursor='pointer';
    $('timeDisplay').addEventListener('click',showTimePopup);
    $('dateDisplay').style.cursor='pointer';
    $('dateDisplay').addEventListener('click',showTimePopup);

    $('audioIndicator').addEventListener('click',showAudioPopup);

    $('topbarTodo').addEventListener('click',()=>{
      state.view='todo';
      document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view==='todo'));
      state.selectedDomain=null;state.selectedWindow=null;state.selectedGroup=null;
      render();
    });

    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'){
        let closed=false;
        // 一次关掉所有浮层，而不是一层层退
        const lightbox=document.querySelector('.td-lightbox-overlay');
        if(lightbox){lightbox.remove();closed=true}
        const drill=document.querySelector('.td-drill-overlay');
        if(drill){drill.remove();closed=true}
        const todoModal=document.querySelector('.td-modal-overlay');
        if(todoModal){
          if(typeof todoModal._forceClose==='function')todoModal._forceClose();
          else{const closeBtn=todoModal.querySelector('.td-modal-close');if(closeBtn)closeBtn.click()}
          closed=true;
        }
        const proxyEditor=document.querySelector('.proxy-editor-overlay');
        if(proxyEditor){proxyEditor.classList.add('closing');setTimeout(()=>proxyEditor.remove(),200);closed=true}
        const timePopup=document.getElementById('time-popup-overlay');
        if(timePopup){closeTimePopup(timePopup);closed=true}
        const wxPopup=document.querySelector('.wx-popup-overlay');
        if(wxPopup){closeWxPopup(wxPopup);closed=true}
        const donateLb=$('donateLightbox');
        if(donateLb&&donateLb.style.display!=='none'){donateLb.style.display='none';return}
        const donateOv=$('donateOverlay');
        if(donateOv&&donateOv.style.display!=='none'){donateOv.style.display='none';return}
        const settings=$('settingsOverlay');
        if(settings&&settings.classList.contains('open')){closeSettings();closed=true}
        if(closed){e.preventDefault();e.stopPropagation();return}
      }
      if(e.ctrlKey&&e.key==='n'&&state.view==='todo'){
        e.preventDefault();
        if(window.TabFlowTodo)window.TabFlowTodo.showTodoModal(null,document.querySelector('.group-container'));
      }
    });

    chrome.tabs.onCreated?.addListener(()=>loadTabs());
    chrome.tabs.onRemoved?.addListener(()=>setTimeout(loadTabs,200));
    chrome.tabs.onUpdated?.addListener(()=>loadTabs());
  }
  function closeSettings(){$('settingsOverlay').classList.remove('open')}
  function applyAndSave(){applyAllSettings();saveSettings()}
  function bindTG(id,cb){const el=$(id);if(!el)return;el.querySelectorAll('.stg-btn').forEach(b=>{b.addEventListener('click',()=>{el.querySelectorAll('.stg-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');cb(b.dataset.val)})})}
  function bindR(id,vid,u,cb){const el=$(id);if(!el)return;el.addEventListener('input',()=>{$(vid).textContent=el.value+u;cb(+el.value)})}
  function bindCB(id,cb){const el=$(id);if(!el)return;el.addEventListener('change',()=>cb(el.checked))}

  /* ---- Filter ---- */
  function getFilteredTabs(){
    let tabs=[...state.tabs];
    if(state.search){const q=state.search.toLowerCase();tabs=tabs.filter(t=>(t.title||'').toLowerCase().includes(q)||(t.url||'').toLowerCase().includes(q))}
    if(state.timeRange!=='all'){const c=Date.now()-parseInt(state.timeRange)*60000;tabs=tabs.filter(t=>(state.tabTimestamps[t.id]||0)>=c)}
    return tabs;
  }

  /* ---- Render ---- */
  function render(){
    const tabs=getFilteredTabs(); updateStats(tabs); updateAudioIndicator(); renderDomainList(); renderWindowList(); renderGroupList();
    if(state.view!=='home')stopAudioPoll();
    content.innerHTML='';

    if(state.view==='todo'){
      const tc=document.createElement('div');tc.className='td-page-container';content.appendChild(tc);
      if(window.TabFlowTodo)window.TabFlowTodo.renderTodoPage(tc);
      updateTodoBadge();return;
    }

    if(state.view==='bookmarks'){
      const container=document.createElement('div');container.className='group-container';content.appendChild(container);
      renderBookmarks(container);return;
    }

    if(state.view==='proxy'){
      const container=document.createElement('div');container.className='proxy-container';content.appendChild(container);
      renderProxy(container);return;
    }

    if(state.view==='calendar'&&window.TabFlowCalendar){
      const container=document.createElement('div');content.appendChild(container);
      window.TabFlowCalendar.renderCalendarPage(container);return;
    }

    if(!tabs.length){content.innerHTML=`<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-text">${t().noTabs}</div><div class="empty-sub">${state.search?t().tryDifferent:t().tabsHere}</div></div>`;return}

    const container=document.createElement('div');
    container.className='group-container';
    content.appendChild(container);

    switch(state.view){
      case 'home':renderHome(tabs,container);break;
      case 'domain':renderByDomain(tabs,container);break;
      case 'time':renderByTime(tabs,container);break;
      case 'windows':renderByWindow(tabs,container);break;
      case 'groups':renderByGroup(tabs,container);break;
      default:renderAll(tabs,container);
    }
  }

  function renderHome(tabs,c){
    c.className='home-container';
    const audible=tabs.filter(t=>t.audible);
    const dupes=findDupes(tabs);
    const n=new Date();
    const s=state.settings;
    const dayNames=s.lang==='zh'?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const monthNames=s.lang==='zh'?['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const dateStr=s.lang==='zh'?`${dayNames[n.getDay()]} ${monthNames[n.getMonth()]}${n.getDate()}日`:`${dayNames[n.getDay()]} ${monthNames[n.getMonth()]} ${n.getDate()}`;
    const dset=new Set();tabs.forEach(t=>{try{dset.add(new URL(t.url).hostname)}catch(e){}});
    const showWeather=s.showWeather!==false;
    const showStats=s.showTodayStats!==false;
    const showAudio=s.showAudioPanel!==false;
    const showTodo=s.showTodoList!==false&&window.TabFlowTodo;

    const topRow=document.createElement('div');topRow.className='home-top-row';

    if(showTodo){
      const todoCol=document.createElement('div');
      todoCol.className='home-todo-col';
      todoCol.id='homeTodoWrap';
      topRow.appendChild(todoCol);
      window.TabFlowTodo.renderHomeWidget(todoCol);
    }

    const greetCol=document.createElement('div');greetCol.className='home-greet-col';
    greetCol.innerHTML=`
      <div class="home-greet-card">
        <div class="home-greet-hello">${getGreeting()}</div>
        <div class="home-greet-date">${dateStr}</div>
        ${showWeather?`<div class="home-greet-weather" id="homeWeatherCard"><div class="home-weather-loading"><div class="weather-spinner"></div></div></div>`:''}
        <div class="home-greet-counts">
          <span class="home-hc">${tabs.length} ${t().tabs}</span>
          <span class="home-hc">${state.windows.length} ${t().windowsUnit}</span>
          <span class="home-hc">${dset.size} ${t().domainsUnit}</span>
          ${audible.length?`<span class="home-hc audio">${audible.length} ${t().nowPlaying}</span>`:''}
        </div>
        ${showStats?`<div class="home-greet-stats" id="homeTodayCard"><div class="home-today-loading">${t().loadingStats}</div></div>`:''}
      </div>`;
    topRow.appendChild(greetCol);

    const showCal=s.showCalendar!==false&&window.TabFlowCalendar;
    if(showCal){
      const calCol=document.createElement('div');
      calCol.className='home-cal-col';
      calCol.id='homeCalWrap';
      topRow.appendChild(calCol);
      window.TabFlowCalendar.renderHomeWidget(calCol);
    }
    c.appendChild(topRow);
    if(showWeather)loadHomeWeather();
    if(showStats)populateTodayCard();

    const body=document.createElement('div');body.className='home-body';
    const main=document.createElement('div');main.className='home-main';
    const grid=document.createElement('div');grid.className='home-grid';
    const sorted=[...tabs].sort((a,b)=>(b.active?1:0)-(a.active?1:0));
    sorted.forEach((tab,i)=>grid.appendChild(makeTabCard(tab,i,dupes,null)));
    main.appendChild(grid);
    body.appendChild(main);

    if(showAudio&&audible.length){
      const col=document.createElement('div');col.className='home-audio-col';
      col.appendChild(buildAudioPanel(audible));
      body.appendChild(col);
    }
    c.appendChild(body);

    if(showAudio&&audible.length&&!audioPollTimer)startAudioPoll();
  }

  function populateTodayCard(){
    const card=document.getElementById('homeTodayCard');if(!card)return;
    const zh=state.settings.lang==='zh';
    const tabs=state.tabs||[];
    const wins=state.windows||[];

    // Compute real-time tab metrics
    const dset=new Set();
    let pinnedCount=0, groupedCount=0, dupeCount=0, activeCount=0;
    const domainMap={};
    tabs.forEach(tab=>{
      if(tab.pinned)pinnedCount++;
      if(tab.groupId&&tab.groupId>-1)groupedCount++;
      if(tab.active)activeCount++;
      try{
        const h=new URL(tab.url).hostname;
        if(h){dset.add(h);domainMap[h]=(domainMap[h]||0)+1;}
      }catch(e){}
    });
    // Find duplicates
    const urlMap={};
    tabs.forEach(tab=>{urlMap[tab.url]=(urlMap[tab.url]||0)+1});
    dupeCount=Object.values(urlMap).filter(c=>c>1).reduce((s,c)=>s+c,0);

    const topDomains=Object.entries(domainMap).sort((a,b)=>b[1]-a[1]).slice(0,3);
    let topDomainsHTML='';
    if(topDomains.length){
      topDomainsHTML=topDomains.map(([d,c])=>`
        <div class="hero-top-site">
          <img class="hero-top-fav" src="https://www.google.com/s2/favicons?domain=${esc(d)}&sz=32" onerror="this.style.display='none'"/>
          <span class="hero-top-name">${esc(d)}</span>
          <span class="hero-top-count">${c}</span>
        </div>`).join('');
    }

    card.innerHTML=`
      <div class="hero-stats-grid">
        <div class="hero-stat-item"><span class="hero-stat-icon">📑</span><span class="hero-stat-val">${tabs.length}</span><span class="hero-stat-lbl">${zh?'标签页':'Tabs'}</span></div>
        <div class="hero-stat-item"><span class="hero-stat-icon">🪟</span><span class="hero-stat-val">${wins.length}</span><span class="hero-stat-lbl">${zh?'窗口':'Windows'}</span></div>
        <div class="hero-stat-item"><span class="hero-stat-icon">🌐</span><span class="hero-stat-val">${dset.size}</span><span class="hero-stat-lbl">${zh?'域名':'Domains'}</span></div>
        <div class="hero-stat-item"><span class="hero-stat-icon">📌</span><span class="hero-stat-val">${pinnedCount}</span><span class="hero-stat-lbl">${zh?'固定':'Pinned'}</span></div>
        <div class="hero-stat-item"><span class="hero-stat-icon">📂</span><span class="hero-stat-val">${groupedCount}</span><span class="hero-stat-lbl">${zh?'分组':'Grouped'}</span></div>
        <div class="hero-stat-item"><span class="hero-stat-icon">${dupeCount>0?'⚠️':'✅'}</span><span class="hero-stat-val">${dupeCount}</span><span class="hero-stat-lbl">${zh?'重复':'Dupes'}</span></div>
      </div>
      ${topDomainsHTML?`<div class="hero-top-sites"><span class="hero-top-title">${zh?'常访问域名':'Top Domains'}</span>${topDomainsHTML}</div>`:''}`;
  }


  /* ---- Weather cache ---- */
  function getWeatherCache(lat,lon){
    try{
      const raw=localStorage.getItem('tf_weather_cache');
      if(!raw)return null;
      const cache=JSON.parse(raw);
      const interval=(state.settings.weatherRefreshInterval||30)*60000;
      if(Date.now()-cache.timestamp>interval)return null;
      if(Math.abs(cache.lat-lat)>0.05||Math.abs(cache.lon-lon)>0.05)return null;
      return cache.data;
    }catch(e){return null}
  }
  function setWeatherCache(lat,lon,data){
    try{localStorage.setItem('tf_weather_cache',JSON.stringify({lat,lon,data,timestamp:Date.now()}))}catch(e){}
  }

  async function loadHomeWeather(){
    const card=document.getElementById('homeWeatherCard');if(!card)return;
    const s=state.settings;
    let lat=s.weatherLat,lon=s.weatherLon,cityName=s.weatherCity;
    if(!lat||!lon){
      try{
        const pos=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:5000}));
        lat=pos.coords.latitude;lon=pos.coords.longitude;
      }catch(e){
        card.innerHTML=`<div class="home-weather-empty"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 2C6.7 2 4 4.7 4 8c0 5 6 10 6 10s6-5 6-10c0-3.3-2.7-6-6-6z"/><circle cx="10" cy="8" r="2"/></svg><span>${t().weatherCityNone}</span></div>`;
        return;
      }
    }
    const cached=getWeatherCache(lat,lon);
    if(cached){renderHomeWeatherData(card,cached,cityName,true);return}
    try{
      const weatherUrl=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=8`;
      let data=null;
      try{
        const res=await fetch(weatherUrl);
        if(res.ok) data=await res.json();
      }catch(directErr){}
      if(!data){
        const bgRes=await msg({action:'fetchWeather',url:weatherUrl});
        if(bgRes&&bgRes.success) data=bgRes.data;
      }
      if(!data) throw new Error('Weather fetch failed');
      setWeatherCache(lat,lon,data);
      renderHomeWeatherData(card,data,cityName,false);
    }catch(e){
      card.innerHTML=`<div class="home-weather-empty">${t().weatherFail}</div>`;
    }
  }

  function renderHomeWeatherData(card,data,cityName,fromCache){
    const s=state.settings;
    const cur=data.current;const daily=data.daily;
    const icon=getWeatherIcon(cur.weather_code);
    const desc=getWeatherDesc(cur.weather_code);
    const dayNames=s.lang==='zh'?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    let forecastHTML='';
    if(daily&&daily.time){
      for(let i=1;i<daily.time.length&&i<=3;i++){
        const d=new Date(daily.time[i]);
        forecastHTML+=`<div class="hw-forecast-day"><span class="hw-fc-name">${dayNames[d.getDay()]}</span><span class="hw-fc-icon">${getWeatherIcon(daily.weather_code[i])}</span><span class="hw-fc-temp">${Math.round(daily.temperature_2m_min[i])}°/${Math.round(daily.temperature_2m_max[i])}°</span></div>`;
      }
    }
    card.innerHTML=`
      <div class="hw-header">
        <svg viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 2C6.7 2 4 4.7 4 8c0 5 6 10 6 10s6-5 6-10c0-3.3-2.7-6-6-6z"/><circle cx="10" cy="8" r="2"/></svg>
        <span>${esc(cityName||t().location)}</span>
        ${fromCache?`<span class="hw-cache-badge">${t().weatherCached}</span>`:''}
        <span class="hw-expand-hint">${s.lang==='zh'?'点击查看详情':'Click for details'}</span>
      </div>
      <div class="hw-current">
        <span class="hw-icon">${icon}</span>
        <span class="hw-temp">${Math.round(cur.temperature_2m)}°</span>
        <span class="hw-desc">${desc}</span>
      </div>
      <div class="hw-details">
        <span>${t().humidity} ${cur.relative_humidity_2m}%</span>
        <span>${t().wind} ${cur.wind_speed_10m}km/h</span>
      </div>
      ${forecastHTML?`<div class="hw-forecast">${forecastHTML}</div>`:''}`;
    card.style.cursor='pointer';
    card.onclick=()=>showWeatherPopup(data,cityName);
  }

  /* ---- Weather detail popup with animated background ---- */
  function getWeatherBg(code){
    // Returns {gradient, effectClass, particleEmoji} based on weather code
    if(code===0)return{gradient:'linear-gradient(135deg,#0f2027,#203a43,#2c5364)',effect:'wx-sunny',emoji:'✨'};
    if(code<=3)return{gradient:'linear-gradient(135deg,#2c3e50,#4ca1af)',effect:'wx-cloudy',emoji:'☁️'};
    if(code<=48)return{gradient:'linear-gradient(135deg,#4b6cb7,#666)',effect:'wx-foggy',emoji:'🌫️'};
    if(code<=67)return{gradient:'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)',effect:'wx-rainy',emoji:'💧'};
    if(code<=77)return{gradient:'linear-gradient(135deg,#e6e9f0,#d5def5,#c3cfe2)',effect:'wx-snowy',emoji:'❄️'};
    if(code<=86)return{gradient:'linear-gradient(135deg,#c9d6ff,#e2e2e2)',effect:'wx-snowy',emoji:'❄️'};
    if(code>=95)return{gradient:'linear-gradient(135deg,#0c0c1d,#1a1a3e,#2d132c)',effect:'wx-thunder',emoji:'⚡'};
    return{gradient:'linear-gradient(135deg,#2c3e50,#3498db)',effect:'wx-cloudy',emoji:'☁️'};
  }

  function showWeatherPopup(data,cityName){
    if(document.getElementById('wx-popup-overlay'))return;
    const overlay=document.createElement('div');
    overlay.id='wx-popup-overlay';
    overlay.className='wx-popup-overlay';
    overlay.addEventListener('click',e=>{if(e.target===overlay)closeWxPopup(overlay)});
    const zh=state.settings.lang==='zh';
    const cur=data.current;const daily=data.daily;
    const wCode=cur.weather_code;
    const bg=getWeatherBg(wCode);
    const icon=getWeatherIcon(wCode);
    const desc=getWeatherDesc(wCode);
    const dayNames=zh?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const fullDayNames=zh?['周日','周一','周二','周三','周四','周五','周六']:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

    // 7-day forecast cards
    let forecastHTML='';
    if(daily&&daily.time){
      for(let i=0;i<daily.time.length&&i<=6;i++){
        const d=new Date(daily.time[i]);
        const fIcon=getWeatherIcon(daily.weather_code[i]);
        const fDesc=getWeatherDesc(daily.weather_code[i]);
        const isToday=i===0;
        forecastHTML+=`<div class="wx-day-card${isToday?' wx-today':''}">
          <div class="wx-day-name">${isToday?(zh?'今天':'Today'):fullDayNames[d.getDay()]}</div>
          <div class="wx-day-date">${d.getMonth()+1}/${d.getDate()}</div>
          <div class="wx-day-icon">${fIcon}</div>
          <div class="wx-day-desc">${fDesc}</div>
          <div class="wx-day-temps">
            <span class="wx-day-hi">${Math.round(daily.temperature_2m_max[i])}°</span>
            <span class="wx-day-lo">${Math.round(daily.temperature_2m_min[i])}°</span>
          </div>
        </div>`;
      }
    }

    overlay.innerHTML=`
      <div class="wx-popup ${bg.effect}" style="background:${bg.gradient}">
        <button class="wx-close">&times;</button>
        <div class="wx-bg-effects" id="wxBgEffects"></div>
        <div class="wx-content">
          <div class="wx-hero">
            <div class="wx-hero-city">${esc(cityName||t().location)}</div>
            <div class="wx-hero-icon">${icon}</div>
            <div class="wx-hero-temp">${Math.round(cur.temperature_2m)}°</div>
            <div class="wx-hero-desc">${desc}</div>
            <div class="wx-hero-details">
              <div class="wx-hero-detail"><span class="wx-hd-val">${Math.round(cur.apparent_temperature)}°</span><span class="wx-hd-lbl">${t().feelsLike}</span></div>
              <div class="wx-hero-detail"><span class="wx-hd-val">${cur.relative_humidity_2m}%</span><span class="wx-hd-lbl">${t().humidity}</span></div>
              <div class="wx-hero-detail"><span class="wx-hd-val">${cur.wind_speed_10m}<small>km/h</small></span><span class="wx-hd-lbl">${t().wind}</span></div>
            </div>
          </div>
          <div class="wx-forecast-title">${zh?'7日天气预报':'7-Day Forecast'}</div>
          <div class="wx-forecast-grid">${forecastHTML}</div>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    // Spawn weather-specific effects
    const fxBox=overlay.querySelector('#wxBgEffects');
    if(bg.effect==='wx-rainy'){
      for(let i=0;i<60;i++){
        const drop=document.createElement('div');drop.className='wx-raindrop';
        drop.style.cssText=`left:${Math.random()*100}%;animation-delay:${Math.random()*2}s;animation-duration:${0.5+Math.random()*0.5}s;opacity:${0.3+Math.random()*0.4}`;
        fxBox.appendChild(drop);
      }
    } else if(bg.effect==='wx-snowy'){
      for(let i=0;i<40;i++){
        const flake=document.createElement('div');flake.className='wx-snowflake';
        const sz=3+Math.random()*6;
        flake.style.cssText=`left:${Math.random()*100}%;width:${sz}px;height:${sz}px;animation-delay:${Math.random()*5}s;animation-duration:${3+Math.random()*4}s;opacity:${0.4+Math.random()*0.5}`;
        fxBox.appendChild(flake);
      }
    } else if(bg.effect==='wx-sunny'){
      // Sun rays
      const rays=document.createElement('div');rays.className='wx-sun-rays';
      fxBox.appendChild(rays);
      for(let i=0;i<15;i++){
        const sparkle=document.createElement('div');sparkle.className='wx-sparkle';
        sparkle.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*3}s`;
        fxBox.appendChild(sparkle);
      }
    } else if(bg.effect==='wx-thunder'){
      function flashLightning(){
        if(!document.getElementById('wx-popup-overlay'))return;
        const bolt=document.createElement('div');bolt.className='wx-lightning';
        bolt.style.left=10+Math.random()*80+'%';
        fxBox.appendChild(bolt);
        setTimeout(()=>bolt.remove(),300);
        setTimeout(flashLightning,3000+Math.random()*8000);
      }
      setTimeout(flashLightning,1000);
      // Also add rain
      for(let i=0;i<40;i++){
        const drop=document.createElement('div');drop.className='wx-raindrop';
        drop.style.cssText=`left:${Math.random()*100}%;animation-delay:${Math.random()*2}s;animation-duration:${0.4+Math.random()*0.4}s;opacity:${0.2+Math.random()*0.3}`;
        fxBox.appendChild(drop);
      }
    } else if(bg.effect==='wx-foggy'){
      for(let i=0;i<4;i++){
        const fog=document.createElement('div');fog.className='wx-fog-layer';
        fog.style.cssText=`top:${20+i*20}%;animation-delay:${i*2}s;opacity:${0.08+Math.random()*0.1}`;
        fxBox.appendChild(fog);
      }
    } else {
      // Cloudy: floating clouds
      for(let i=0;i<6;i++){
        const cloud=document.createElement('div');cloud.className='wx-cloud';
        cloud.style.cssText=`top:${10+Math.random()*40}%;animation-delay:${Math.random()*10}s;animation-duration:${15+Math.random()*15}s;opacity:${0.05+Math.random()*0.08};font-size:${40+Math.random()*60}px`;
        cloud.textContent='☁️';
        fxBox.appendChild(cloud);
      }
    }

    requestAnimationFrame(()=>overlay.classList.add('open'));
    overlay.querySelector('.wx-close').addEventListener('click',()=>closeWxPopup(overlay));
  }

  function closeWxPopup(overlay){
    overlay.classList.remove('open');
    overlay.classList.add('closing');
    setTimeout(()=>overlay.remove(),400);
  }

  function buildAudioPanel(audible){
    const panel=document.createElement('div');panel.className='audio-panel';panel.id='homeAudioPanel';
    let featured=audible.find(t=>t.id===state.audioCurrentId)||audible.find(t=>t.active)||audible[0];
    state.audioCurrentId=featured.id;
    const info=state.audioMedia[featured.id]||{currentTime:0,duration:0,paused:false,artwork:null,title:null,artist:null,hasMedia:false};
    const isMuted=featured.mutedInfo&&featured.mutedInfo.muted;
    let domain='';try{domain=new URL(featured.url).hostname}catch(e){}
    const hasDur=info.duration&&isFinite(info.duration)&&info.duration>0;
    const pct=hasDur?Math.min(100,info.currentTime/info.duration*100):0;
    const npTitle=info.title||featured.title||'';
    const npSub=info.artist||domain;
    const cover=info.artwork||(featured.favIconUrl&&featured.favIconUrl.startsWith('http')?featured.favIconUrl:null);
    const playing=featured.audible&&!isMuted;

    panel.innerHTML=`
      <div class="audio-panel-header"><span class="audio-panel-eq"><span class="audio-bar"></span><span class="audio-bar"></span><span class="audio-bar"></span></span><span>${t().nowPlaying}</span></div>
      <div class="audio-cover ${cover?'has-img':'no-img'}">
        <div class="audio-cover-ph"><img src="${getFav(featured)}" onerror="this.style.display='none'"/><span>${esc((npTitle||'?').trim().substring(0,1)||'?')}</span></div>
        ${cover?`<img class="audio-cover-img" src="${esc(cover)}" onerror="this.parentNode.classList.remove('has-img');this.parentNode.classList.add('no-img');this.remove()"/>`:''}
        <div class="audio-cover-eq${playing?'':' paused'}"><span class="audio-bar"></span><span class="audio-bar"></span><span class="audio-bar"></span><span class="audio-bar"></span><span class="audio-bar"></span></div>
      </div>
      <div class="audio-np">
        <div class="audio-np-title">${esc(npTitle.substring(0,50))}</div>
        <div class="audio-np-domain">${esc(npSub)}</div>
      </div>
      <div class="audio-progress ${hasDur?'':'indeterminate'}" id="audioProgress" data-tab-id="${featured.id}"><div class="audio-progress-bar" style="width:${pct}%"></div><div class="audio-progress-knob" style="left:${pct}%"></div></div>
      <div class="audio-time"><span class="audio-cur">${hasDur?fmtTime(info.currentTime):(playing?'● LIVE':'--:--')}</span><span class="audio-dur">${hasDur?fmtTime(info.duration):'--:--'}</span></div>
      <div class="audio-controls">
        <button class="audio-ctrl" id="audioPrev" title="${t().prevTrack}"><svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M4 4h2v12H4zM18 4v12l-9-6z"/></svg></button>
        <button class="audio-ctrl audio-play" id="audioPlay" title="${t().playPause}">${playing?'<svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor"><rect x="5" y="4" width="3.5" height="12"/><rect x="11.5" y="4" width="3.5" height="12"/></svg>':'<svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor"><path d="M6 4l11 6-11 6z"/></svg>'}</button>
        <button class="audio-ctrl" id="audioNext" title="${t().nextTrack}"><svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M14 4h2v12h-2zM2 4l9 6-9 6z"/></svg></button>
        <button class="audio-ctrl audio-mute-feat${isMuted?' muted':''}" id="audioMute" title="${isMuted?t().unmute:t().mute}">${isMuted?'🔇':'🔊'}</button>
      </div>
      <div class="audio-playlist">
        <div class="audio-playlist-header"><span>${t().playlist}</span><span class="audio-playlist-count">${audible.length}</span></div>
        <div class="audio-playlist-body"></div>
      </div>`;

    const plBody=panel.querySelector('.audio-playlist-body');
    audible.forEach((tab,i)=>{
      const isFeat=tab.id===featured.id;
      const item=document.createElement('div');item.className='audio-pl-item'+(isFeat?' active':'');
      item.dataset.tabId=tab.id;
      let d='';try{d=new URL(tab.url).hostname}catch(e){}
      item.innerHTML=`<span class="audio-pl-idx">${isFeat?'<span class="audio-bar"></span><span class="audio-bar"></span><span class="audio-bar"></span>':i+1}</span><img class="audio-pl-fav" src="${getFav(tab)}" onerror="this.style.display='none'"/><div class="audio-pl-info"><div class="audio-pl-title">${esc((tab.title||'').substring(0,38))}</div><div class="audio-pl-domain">${esc(d)}</div></div>`;
      item.addEventListener('click',()=>{state.audioCurrentId=tab.id;msg({action:'switchToTab',tabId:tab.id,windowId:tab.windowId});rebuildAudioPanel()});
      plBody.appendChild(item);
    });

    panel.querySelector('#audioPrev').addEventListener('click',()=>{
      const idx=audible.findIndex(t=>t.id===featured.id);
      const prev=audible[(idx-1+audible.length)%audible.length];
      state.audioCurrentId=prev.id;msg({action:'switchToTab',tabId:prev.id,windowId:prev.windowId});rebuildAudioPanel();
    });
    panel.querySelector('#audioNext').addEventListener('click',()=>{
      const idx=audible.findIndex(t=>t.id===featured.id);
      const next=audible[(idx+1)%audible.length];
      state.audioCurrentId=next.id;msg({action:'switchToTab',tabId:next.id,windowId:next.windowId});rebuildAudioPanel();
    });
    panel.querySelector('#audioPlay').addEventListener('click',()=>{msg({action:'mediaTogglePlay',tabId:featured.id})});
    panel.querySelector('#audioMute').addEventListener('click',()=>{
      msg({action:'muteTab',tabId:featured.id,muted:!isMuted});
    });
    const prog=panel.querySelector('#audioProgress');
    prog.addEventListener('click',e=>{
      const rect=prog.getBoundingClientRect();
      const ratio=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
      msg({action:'mediaSeek',tabId:featured.id,ratio});
    });
    return panel;
  }

  function rebuildAudioPanel(){
    const col=document.querySelector('.home-audio-col');
    const audible=state.tabs.filter(t=>t.audible);
    if(!audible.length){render();return}
    const fresh=buildAudioPanel(audible);
    if(!col){render();return}
    const old=col.querySelector('#homeAudioPanel');
    if(old)old.replaceWith(fresh);else col.appendChild(fresh);
  }

  let audioPollTimer=null;
  function startAudioPoll(){stopAudioPoll();audioPollTimer=setInterval(pollAudioMedia,1000);pollAudioMedia();}
  function stopAudioPoll(){if(audioPollTimer){clearInterval(audioPollTimer);audioPollTimer=null}}
  async function pollAudioMedia(){
    const audible=state.tabs.filter(t=>t.audible);
    if(!audible.length){stopAudioPoll();return;}
    await Promise.all(audible.map(async tab=>{
      try{
        const res=await msg({action:'getMediaInfo',tabId:tab.id});
        if(res&&res.info)state.audioMedia[tab.id]=res.info;else delete state.audioMedia[tab.id];
      }catch(e){}
    }));
    updateAudioPanel();
  }
  function updateAudioPanel(){
    const panel=document.getElementById('homeAudioPanel');if(!panel)return;
    const featId=state.audioCurrentId;
    const info=state.audioMedia[featId];
    const featTab=state.tabs.find(t=>t.id===featId);
    const isMuted=featTab&&featTab.mutedInfo&&featTab.mutedInfo.muted;
    if(info){
      const hasDur=info.duration&&isFinite(info.duration)&&info.duration>0;
      const prog=panel.querySelector('.audio-progress');
      const bar=panel.querySelector('.audio-progress-bar');
      const knob=panel.querySelector('.audio-progress-knob');
      if(prog)prog.classList.toggle('indeterminate',!hasDur);
      if(hasDur){
        const pct=Math.min(100,info.currentTime/info.duration*100);
        if(bar)bar.style.width=pct+'%';if(knob)knob.style.left=pct+'%';
      }else if(bar){bar.style.width='100%';}
      const cur=panel.querySelector('.audio-cur');
      const dur=panel.querySelector('.audio-dur');
      const playing=featTab&&featTab.audible&&!isMuted;
      if(cur)cur.textContent=hasDur?fmtTime(info.currentTime):(playing?'● LIVE':'--:--');
      if(dur)dur.textContent=hasDur?fmtTime(info.duration):'--:--';
      const playBtn=panel.querySelector('#audioPlay');
      if(playBtn)playBtn.innerHTML=playing
        ?'<svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor"><rect x="5" y="4" width="3.5" height="12"/><rect x="11.5" y="4" width="3.5" height="12"/></svg>'
        :'<svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor"><path d="M6 4l11 6-11 6z"/></svg>';
      const eq=panel.querySelector('.audio-cover-eq');if(eq)eq.classList.toggle('paused',!playing);
      const cover=panel.querySelector('.audio-cover');
      if(cover&&info.artwork&&!cover.classList.contains('has-img')){
        const img=document.createElement('img');img.className='audio-cover-img';img.src=info.artwork;
        img.onerror=function(){this.parentNode.classList.remove('has-img');this.parentNode.classList.add('no-img');this.remove()};
        cover.classList.remove('no-img');cover.classList.add('has-img');cover.insertBefore(img,cover.querySelector('.audio-cover-ph'));
      }
      // title/artist
      const titleEl=panel.querySelector('.audio-np-title');
      const subEl=panel.querySelector('.audio-np-domain');
      if(titleEl&&info.title)titleEl.textContent=info.title.substring(0,50);
      if(subEl&&info.artist)subEl.textContent=info.artist;
    }
    // mute btn
    const muteBtn=panel.querySelector('#audioMute');
    if(muteBtn&&featTab){muteBtn.classList.toggle('muted',!!isMuted);muteBtn.textContent=isMuted?'🔇':'🔊';muteBtn.title=isMuted?t().unmute:t().mute;}
    // playlist active eq
    panel.querySelectorAll('.audio-pl-item').forEach(it=>{
      const a=+it.dataset.tabId===featId;if(a)it.classList.add('active');else it.classList.remove('active');
    });
  }
  function fmtTime(s){if(!s||!isFinite(s))return'--:--';const m=Math.floor(s/60);const sec=Math.floor(s%60);return m+':'+(sec<10?'0':'')+sec;}
  function getGreeting(){const h=new Date().getHours();let g=t().eveningGreet;if(h<6)g=t().lateGreet;else if(h<12)g=t().morningGreet;else if(h<18)g=t().noonGreet;return g;}

  function renderAll(tabs,c){
    const card = makeWinCard(t().allTabs,tabs.length,null,tabs);
    card.classList.add('full-width');
    c.appendChild(card);
  }

  function renderByDomain(tabs,c){
    const g={};
    tabs.forEach(tab=>{let d='Other';try{d=new URL(tab.url).hostname||'Other'}catch(e){}(g[d]=g[d]||[]).push(tab)});
    let entries = Object.entries(g).sort((a,b)=>b[1].length-a[1].length);
    if(state.selectedDomain) entries=entries.filter(([d])=>d===state.selectedDomain);
    const isSingle = entries.length === 1;
    entries.forEach(([domain,dt],i)=>{
      const card=makeWinCard(domain,dt.length,null,dt);
      card.style.animationDelay=`${i*.05}s`;
      if(isSingle || dt.length > 6) card.classList.add('full-width');
      c.appendChild(card);
    });
  }

  function renderByTime(tabs,c){
    const now=Date.now();
    const ranges=[{label:t().last5,max:5*60000},{label:t().last10,max:10*60000},{label:t().last30,max:30*60000},{label:t().last1h,max:3600000},{label:t().older,max:Infinity}];
    const bkts=ranges.map(r=>({...r,tabs:[]}));
    tabs.forEach(tab=>{const age=now-(state.tabTimestamps[tab.id]||now);const b=bkts.find(b=>age<b.max);if(b)b.tabs.push(tab)});
    const nonEmpty = bkts.filter(b=>b.tabs.length>0);
    const isSingle = nonEmpty.length === 1;
    nonEmpty.forEach((b,i)=>{
      const ts=b.max<Infinity?`< ${b.max/60000} min`:null;
      const card=makeWinCard(b.label,b.tabs.length,ts,b.tabs);
      card.style.animationDelay=`${i*.05}s`;
      if(isSingle || b.tabs.length > 6) card.classList.add('full-width');
      c.appendChild(card);
    });
  }

  function renderByWindow(tabs,c){
    const rendered = [];
    state.windows.forEach((win,i)=>{
      const wt=(win.tabs||[]).filter(tab=>tabs.some(ft=>ft.id===tab.id));
      if(!wt.length)return;
      const label=`${t().window} ${i+1}${win.focused?` (${t().current})`:''}`;
      const card=makeWinCard(label,wt.length,null,wt,win.id);
      card.style.animationDelay=`${i*.05}s`;
      rendered.push({card, count:wt.length});
    });
    const isSingle = rendered.length === 1;
    rendered.forEach(({card, count})=>{
      if(isSingle || count > 6) card.classList.add('full-width');
      c.appendChild(card);
    });
  }

  function renderByGroup(tabs,c){
    const GROUP_COLORS = {grey:'#9ca3af',blue:'#3b82f6',red:'#ef4444',yellow:'#eab308',green:'#22c55e',pink:'#ec4899',purple:'#a855f7',cyan:'#06b6d4',orange:'#f97316'};
    const groups = {};
    const ungrouped = [];
    tabs.forEach(tab => {
      if (tab.groupId && tab.groupId !== -1) {
        (groups[tab.groupId] = groups[tab.groupId] || []).push(tab);
      } else {
        ungrouped.push(tab);
      }
    });

    let groupEntries = Object.entries(groups);
    if(state.selectedGroup) groupEntries=groupEntries.filter(([gid])=>+gid===state.selectedGroup);
    const showUngrouped = !state.selectedGroup && ungrouped.length;
    const totalSections = groupEntries.length + (showUngrouped ? 1 : 0);
    const isSingle = totalSections === 1;

    groupEntries.forEach(([gid, gtabs], i) => {
      const gInfo = state.tabGroups.find(g => g.id === +gid);
      const gTitle = (gInfo?.title && gInfo.title.trim()) ? gInfo.title : `${t().ungrouped} ${i+1}`;
      const gColor = GROUP_COLORS[gInfo?.color] || GROUP_COLORS.grey;
      const collapsedLabel = gInfo?.collapsed ? ` (${t().collapsed})` : '';
      const card = makeWinCard(gTitle + collapsedLabel, gtabs.length, null, gtabs, null, gColor);
      card.style.animationDelay = `${i*.05}s`;
      if (isSingle || gtabs.length > 6) card.classList.add('full-width');
      c.appendChild(card);
    });

    if (showUngrouped) {
      const card = makeWinCard(t().ungrouped, ungrouped.length, null, ungrouped);
      if (isSingle || ungrouped.length > 6) card.classList.add('full-width');
      c.appendChild(card);
    }
  }

  /* ---- Window card ---- */
  function makeWinCard(title,count,timeStr,tabs,windowId,accentColor){
    const g=document.createElement('div');g.className='group';
    const barStyle = accentColor ? `border-left:3px solid ${accentColor}` : '';
    const tabIds = tabs.map(t=>t.id);
    g.innerHTML=`<div class="win-card"><div class="win-bar" style="${barStyle}"><div class="win-dots"><span class="win-dot r"></span><span class="win-dot y"></span><span class="win-dot g"></span></div><span class="win-title">${esc(title)}</span><span class="win-badge">${count} ${t().tabsUnit}</span>${timeStr?`<span style="font-size:10px;color:var(--text-muted)">${timeStr}</span>`:''}<button class="win-close-all" title="${t().closeAll}">&times;</button></div><div class="win-body"></div></div>`;

    // Close all tabs in this group
    g.querySelector('.win-close-all').addEventListener('click', e => {
      e.stopPropagation();
      if (windowId && !tabs.some(t=>t.active)) {
        msg({action:'closeWindow',windowId});
      } else {
        msg({action:'closeTabs',tabIds});
      }
      g.style.transform='scale(.95)';g.style.opacity='0';
      setTimeout(()=>{g.remove();loadTabs()},300);
    });
    const grid=document.createElement('div');grid.className='tab-grid';
    const dupes=findDupes(tabs);
    tabs.forEach((tab,i)=>grid.appendChild(makeTabCard(tab,i,dupes,windowId)));

    // Group-level drop target
    const winCard=g.querySelector('.win-card');
    winCard.addEventListener('dragover',e=>{e.preventDefault();winCard.classList.add('drag-over-group')});
    winCard.addEventListener('dragleave',e=>{if(!winCard.contains(e.relatedTarget))winCard.classList.remove('drag-over-group')});
    winCard.addEventListener('drop',e=>{
      e.preventDefault();winCard.classList.remove('drag-over-group');
      try{
        const data=JSON.parse(e.dataTransfer.getData('text/plain'));
        if(data.tabId && windowId && data.srcWindowId!==windowId){
          msg({action:'moveTab',tabId:data.tabId,windowId:windowId,index:-1});
          setTimeout(loadTabs,400);
        }
      }catch(err){}
    });

    g.querySelector('.win-body').appendChild(grid);
    return g;
  }
  function findDupes(tabs){const c={};tabs.forEach(t=>{c[t.url]=(c[t.url]||0)+1});return new Set(Object.keys(c).filter(u=>c[u]>1))}

  /* ---- Tab card with drag-drop ---- */
  function makeTabCard(tab,idx,dupes,groupWindowId){
    const s=state.settings;
    const card=document.createElement('div');
    card.className='tab-card';
    if(tab.active)card.classList.add('current');
    if(tab.pinned)card.classList.add('pinned');
    if(s.highlightDupes&&dupes.has(tab.url))card.classList.add('duplicate');
    card.style.animationDelay=`${idx*.025}s`;

    let domain='';let fullUrl=tab.url||'';
    try{const u=new URL(tab.url);domain=u.hostname;fullUrl=u.href}catch(e){domain=tab.url||''}

    const ts=state.tabTimestamps[tab.id];
    const timeLabel=ts?getTimeAgo(ts):'';
    const favicon=getFav(tab);

    card.innerHTML=`
      <div class="tab-card-top">
        <img class="tab-favicon${s.showFavicon?'':' hidden'}" src="${favicon}" onerror="this.onerror=null;this.src='data:image/svg+xml,${encodeURIComponent(fbSvg(tab.title))}'" />
        <span class="tab-title">${esc(tab.title||'新标签页')}</span>
        <span class="tab-active-badge${s.showActive?'':' hidden-badge'}">${t().active}</span>
        <button class="tab-close" title="${t().close}">&times;</button>
      </div>
      <div class="tab-meta">
        ${s.showDomain?`<span class="tab-domain-badge">${esc(domain)}</span>`:''}
        ${s.showUrl?`<span class="tab-url">${esc(fullUrl)}</span>`:''}
      </div>
      <div class="tab-bottom">
        ${s.showTime&&timeLabel?`<span class="tab-time">${timeLabel}</span>`:''}
      </div>`;

    // Drag
    card.draggable=true;
    card.addEventListener('dragstart',e=>{
      e.dataTransfer.setData('text/plain',JSON.stringify({tabId:tab.id,srcWindowId:tab.windowId||groupWindowId}));
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed='move';
    });
    card.addEventListener('dragend',()=>card.classList.remove('dragging'));
    card.addEventListener('dragover',e=>{e.preventDefault();card.classList.add('drag-over')});
    card.addEventListener('dragleave',()=>card.classList.remove('drag-over'));
    card.addEventListener('drop',e=>{
      e.preventDefault();e.stopPropagation();card.classList.remove('drag-over');
      try{
        const data=JSON.parse(e.dataTransfer.getData('text/plain'));
        if(data.tabId!==tab.id){
          msg({action:'moveTab',tabId:data.tabId,windowId:tab.windowId||groupWindowId,index:tab.index});
          setTimeout(loadTabs,400);
        }
      }catch(err){}
    });

    card.addEventListener('click',e=>{
      if(e.target.closest('.tab-close')){
        e.stopPropagation();card.style.transform='scale(.9)';card.style.opacity='0';
        setTimeout(()=>{msg({action:'closeTab',tabId:tab.id});card.remove();state.tabs=state.tabs.filter(t=>t.id!==tab.id);updateStats(getFilteredTabs())},220);
        return;
      }
      msg({action:'switchToTab',tabId:tab.id,windowId:tab.windowId});
    });
    return card;
  }

  function getFav(tab){
    if(tab.favIconUrl&&tab.favIconUrl.startsWith('http'))return tab.favIconUrl;
    if(tab.url&&tab.url.startsWith('http'))try{return `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=64`}catch(e){}
    return 'data:image/svg+xml,'+encodeURIComponent(fbSvg(tab.title));
  }
  function fbSvg(title){const c=(title||'?')[0].toUpperCase();return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#1a1a2e"/><text x="16" y="22" text-anchor="middle" font-size="16" fill="#8b5cf6" font-family="sans-serif">${c}</text></svg>`}

  /* ---- Sidebar ---- */
  function renderDomainList(){
    const el=$('domainList');el.innerHTML=`<div class="sidebar-section-title">${t().domains}</div>`;
    const domains={};
    state.tabs.forEach(tab=>{let d='Other';try{d=new URL(tab.url).hostname||'Other'}catch(e){}if(!domains[d])domains[d]={count:0,favicon:getFav(tab)};domains[d].count++});
    Object.entries(domains).sort((a,b)=>b[1].count-a[1].count).slice(0,12).forEach(([d,info])=>{
      const btn=document.createElement('button');btn.className=`sidebar-btn${state.selectedDomain===d?' active':''}`;
      btn.innerHTML=`<img class="sidebar-domain-favicon" src="${info.favicon}" onerror="this.style.display='none'"/><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d}</span><span class="sidebar-domain-count">${info.count}</span>`;
      btn.addEventListener('click',()=>{state.view='domain';state.selectedDomain=state.selectedDomain===d?null:d;document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));document.querySelector('[data-view="domain"]').classList.add('active');render()});
      el.appendChild(btn);
    });
  }
  function renderWindowList(){
    const el=$('windowList');el.innerHTML=`<div class="sidebar-section-title">${t().windowsLabel}</div>`;
    state.windows.forEach((win,i)=>{
      const c=win.tabs?.length||0;const btn=document.createElement('button');
      btn.className=`sidebar-btn${state.selectedWindow===win.id?' active':''}`;
      btn.innerHTML=`<svg viewBox="0 0 20 20" width="16" height="16"><rect x="2" y="3" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 7h16" stroke="currentColor" stroke-width="1.5"/></svg><span>${t().window} ${i+1}${win.focused?' ★':''}</span><span class="sidebar-domain-count">${c}</span>`;
      btn.addEventListener('click',()=>{state.view='windows';state.selectedWindow=state.selectedWindow===win.id?null:win.id;document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));document.querySelector('[data-view="windows"]').classList.add('active');render()});
      el.appendChild(btn);
    });
  }
  function renderGroupList(){
    const GROUP_COLORS = {grey:'#9ca3af',blue:'#3b82f6',red:'#ef4444',yellow:'#eab308',green:'#22c55e',pink:'#ec4899',purple:'#a855f7',cyan:'#06b6d4',orange:'#f97316'};
    const el=$('groupList');el.innerHTML=`<div class="sidebar-section-title">${t().tabGroupsLabel}</div>`;

    const groupedTabs = {};
    state.tabs.forEach(tab=>{
      if(tab.groupId && tab.groupId !== -1) (groupedTabs[tab.groupId]=groupedTabs[tab.groupId]||[]).push(tab);
    });

    const groupIds = Object.keys(groupedTabs);
    if(!groupIds.length && (!state.tabGroups||!state.tabGroups.length)){el.style.display='none';return}
    el.style.display='';

    const allGroups = state.tabGroups && state.tabGroups.length ? state.tabGroups : groupIds.map(id=>({id:+id,color:'grey',title:''}));

    allGroups.forEach(group=>{
      const tabCount=(groupedTabs[group.id]||[]).length;
      if(!tabCount)return;
      const color=GROUP_COLORS[group.color]||GROUP_COLORS.grey;
      const title=(group.title&&group.title.trim())?group.title:t().ungrouped;
      const isCollapsed=group.collapsed;
      const isActive=state.selectedGroup===group.id;
      const btn=document.createElement('button');btn.className=`sidebar-btn${isActive?' active':''}`;
      btn.innerHTML=`<span class="sidebar-group-dot" style="width:10px;height:10px;border-radius:50%;background:${color};flex-shrink:0;${isCollapsed?'opacity:.5':''}"></span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}${isCollapsed?' <span style="font-size:9px;opacity:.5">▸</span>':''}</span><span class="sidebar-domain-count">${tabCount}</span>`;
      btn.addEventListener('click',()=>{
        state.view='groups';
        state.selectedGroup=state.selectedGroup===group.id?null:group.id;
        document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));
        document.querySelector('[data-view="groups"]').classList.add('active');
        render();
      });
      el.appendChild(btn);
    });
  }

  /* ---- Bookmarks ---- */
  async function getBookmarkTree(){
    try{ return await chrome.bookmarks.getTree(); }catch(e){ return []; }
  }

  function filterBookmarkNodes(nodes,query){
    if(!query)return nodes;
    const q=query.toLowerCase();
    return nodes.map(node=>{
      if(node.url)return(node.title||'').toLowerCase().includes(q)||(node.url||'').toLowerCase().includes(q)?node:null;
      if(node.children){
        const filtered=filterBookmarkNodes(node.children,query).filter(Boolean);
        return filtered.length?{...node,children:filtered}:null;
      }
      return null;
    }).filter(Boolean);
  }

  function collectAllBookmarks(nodes){
    const result=[];
    (nodes||[]).forEach(n=>{if(n.url)result.push(n);else if(n.children)result.push(...collectAllBookmarks(n.children))});
    return result;
  }
  function renderBookmarkList(){
    const el=$('bookmarkList');el.innerHTML=`<div class="sidebar-section-title">${t().bookmarksLabel}</div>`;
    getBookmarkTree().then(tree=>{
      if(!tree||!tree.length)return;
      const root=tree[0].children||[];
      root.forEach(folder=>{
        if(!folder.children||!folder.children.length)return;
        const count=countBookmarks(folder);
        const btn=document.createElement('button');btn.className='sidebar-btn';
        btn.innerHTML=`<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h4l2 2h8v10H3V4z"/></svg><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(folder.title||t().bookmarks)}</span><span class="sidebar-domain-count">${count}</span>`;
        btn.addEventListener('click',()=>{
          state.view='bookmarks';state._bmFolderId=folder.id;
          document.querySelectorAll('.sidebar-btn[data-view]').forEach(b=>b.classList.remove('active'));
          document.querySelector('[data-view="bookmarks"]').classList.add('active');
          render();
        });
        el.appendChild(btn);
      });
    });
  }
  function countBookmarks(node){
    if(!node.children)return node.url?1:0;
    return node.children.reduce((s,c)=>s+countBookmarks(c),0);
  }

  async function renderBookmarks(c){
    const tree=await getBookmarkTree();
    if(!tree||!tree.length){c.innerHTML=`<div class="empty-state"><div class="empty-icon">⭐</div><div class="empty-text">${t().noBookmarks}</div></div>`;return}
    const root=tree[0].children||[];
    let foldersToShow=state._bmFolderId?root.filter(f=>f.id===state._bmFolderId):root;

    if(state.search){
      foldersToShow=foldersToShow.map(f=>{
        if(!f.children)return f;
        const filtered=filterBookmarkNodes(f.children,state.search);
        return filtered.length?{...f,children:filtered}:null;
      }).filter(Boolean);
      if(!foldersToShow.length){c.innerHTML=`<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-text">${t().noBookmarks}</div><div class="empty-sub">${t().tryDifferent}</div></div>`;return}
    }

    const toggle=document.createElement('div');toggle.className='bm-view-toggle';
    toggle.innerHTML=`<button class="bm-view-btn${state.bmSubView==='folder'?' active':''}" data-bm-view="folder">${t().bmByFolder}</button><button class="bm-view-btn${state.bmSubView==='domain'?' active':''}" data-bm-view="domain">${t().bmByDomain}</button>`;
    toggle.querySelectorAll('.bm-view-btn').forEach(btn=>{
      btn.addEventListener('click',()=>{state.bmSubView=btn.dataset.bmView;render()});
    });
    c.appendChild(toggle);

    if(state.bmSubView==='domain'){
      const allBm=collectAllBookmarks(foldersToShow);
      const groups={};
      allBm.forEach(bm=>{let d='Other';try{d=new URL(bm.url).hostname||'Other'}catch(e){}(groups[d]=groups[d]||[]).push(bm)});
      Object.entries(groups).sort((a,b)=>b[1].length-a[1].length).forEach(([domain,bms],i)=>{
        const group=document.createElement('div');group.className='group';group.style.animationDelay=`${i*.05}s`;
        if(bms.length>6)group.classList.add('full-width');
        const header=document.createElement('div');header.className='bm-folder-header';
        let fav='';try{fav=`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}catch(e){}
        header.innerHTML=`<img class="sidebar-domain-favicon" src="${fav}" onerror="this.style.display='none'" style="width:16px;height:16px"/><span class="bm-folder-title">${esc(domain)}</span><span class="win-badge">${bms.length} ${t().items}</span>`;
        group.appendChild(header);
        const grid=document.createElement('div');grid.className='bm-grid';
        bms.forEach(bm=>{
          const card=document.createElement('a');card.className='bm-item';card.href=bm.url;
          card.addEventListener('click',e=>{e.preventDefault();chrome.tabs.create({url:bm.url})});
          const bmFav=bm.url.startsWith('http')?`https://www.google.com/s2/favicons?domain=${domain}&sz=32`:'data:image/svg+xml,'+encodeURIComponent(fbSvg(bm.title));
          card.innerHTML=`<img class="bm-favicon" src="${bmFav}" onerror="this.style.display='none'"/><div class="bm-item-info"><span class="bm-item-title">${esc(bm.title||domain)}</span><span class="bm-item-url">${esc(domain)}</span></div>`;
          grid.appendChild(card);
        });
        group.appendChild(grid);c.appendChild(group);
      });
      return;
    }

    foldersToShow.forEach((folder,fi)=>{
      if(!folder.children||!folder.children.length)return;
      const group=document.createElement('div');group.className='group full-width';
      group.style.animationDelay=`${fi*.05}s`;
      group.innerHTML=`<div class="bm-folder-card"><div class="bm-folder-header"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h4l2 2h8v10H3V4z"/></svg><span class="bm-folder-title">${esc(folder.title||t().bookmarks)}</span><span class="win-badge">${countBookmarks(folder)} ${t().items}</span><button class="bm-open-all" title="${t().openAll}">↗</button></div><div class="bm-folder-body"></div></div>`;
      group.querySelector('.bm-open-all').addEventListener('click',e=>{
        e.stopPropagation();
        const urls=collectUrls(folder);
        urls.slice(0,20).forEach(url=>chrome.tabs.create({url,active:false}));
      });
      const body=group.querySelector('.bm-folder-body');
      renderBookmarkFolder(folder.children,body,0);
      c.appendChild(group);
    });
  }
  function collectUrls(node){
    if(node.url)return[node.url];
    return(node.children||[]).flatMap(collectUrls);
  }
  function renderBookmarkFolder(items,container,depth){
    const grid=document.createElement('div');
    grid.className=depth===0?'bm-grid':'bm-subfolder-grid';
    items.forEach((item,i)=>{
      if(item.url){
        const card=document.createElement('a');card.className='bm-item';card.href=item.url;
        card.addEventListener('click',e=>{e.preventDefault();chrome.tabs.create({url:item.url})});
        let domain='';try{domain=new URL(item.url).hostname}catch(e){}
        const fav=item.url.startsWith('http')?`https://www.google.com/s2/favicons?domain=${domain}&sz=32`:'data:image/svg+xml,'+encodeURIComponent(fbSvg(item.title));
        card.innerHTML=`<img class="bm-favicon" src="${fav}" onerror="this.style.display='none'"/><div class="bm-item-info"><span class="bm-item-title">${esc(item.title||domain)}</span><span class="bm-item-url">${esc(domain)}</span></div>`;
        grid.appendChild(card);
      } else if(item.children&&item.children.length){
        const sub=document.createElement('div');sub.className='bm-subfolder';
        const header=document.createElement('div');header.className='bm-subfolder-header';
        header.innerHTML=`<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h4l2 2h8v10H3V4z"/></svg><span>${esc(item.title)}</span><span class="sidebar-domain-count">${countBookmarks(item)}</span>`;
        let expanded=depth<1;
        const subBody=document.createElement('div');subBody.className='bm-subfolder-body';
        if(!expanded)subBody.style.display='none';
        header.style.cursor='pointer';
        header.addEventListener('click',()=>{expanded=!expanded;subBody.style.display=expanded?'':'none';header.classList.toggle('expanded',expanded)});
        if(expanded)header.classList.add('expanded');
        renderBookmarkFolder(item.children,subBody,depth+1);
        sub.appendChild(header);sub.appendChild(subBody);
        grid.appendChild(sub);
      }
    });
    container.appendChild(grid);
  }

  /* ---- Stats & Clock ---- */
  function updateStats(tabs){
    $('tabCount').textContent=tabs.length;$('totalCount').textContent=state.tabs.length;$('windowCount').textContent=state.windows.length;
    const d=new Set();tabs.forEach(t=>{try{d.add(new URL(t.url).hostname)}catch(e){}});$('domainCount').textContent=d.size;
  }
  function updateClock(){
    const n=new Date();const s=state.settings;
    let timeStr=`${p(n.getHours())}:${p(n.getMinutes())}`;
    if(s.showSeconds)timeStr+=`:${p(n.getSeconds())}`;
    $('timeDisplay').textContent=timeStr;
    const days=s.lang==='zh'?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const months=s.lang==='zh'?['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    $('dateDisplay').textContent=s.lang==='zh'?`${days[n.getDay()]} ${months[n.getMonth()]}${n.getDate()}日`:`${days[n.getDay()]} ${months[n.getMonth()]} ${n.getDate()}`;
    $('dateDisplay').style.display=s.showDate?'':'none';
  }
  function p(n){return String(n).padStart(2,'0')}
  function updateGreeting(){const h=new Date().getHours();let g=t().eveningGreet;if(h<6)g=t().lateGreet;else if(h<12)g=t().morningGreet;else if(h<18)g=t().noonGreet;$('greeting').textContent=g}

  function updateAudioIndicator(){
    const audibleTabs=state.tabs.filter(tab=>tab.audible);
    const indicator=$('audioIndicator');
    if(!audibleTabs.length){indicator.style.display='none';return}
    indicator.style.display='flex';
    const info=$('audioInfo');
    info.textContent=audibleTabs.length===1?(audibleTabs[0].title||'').substring(0,30):`${audibleTabs.length} ${t().nowPlaying}`;
  }

  function showAudioPopup(){
    if(document.getElementById('audio-popup'))document.getElementById('audio-popup').remove();
    const audibleTabs=state.tabs.filter(tab=>tab.audible);
    if(!audibleTabs.length)return;
    const popup=document.createElement('div');popup.id='audio-popup';popup.className='audio-popup';
    const indicator=$('audioIndicator');
    const rect=indicator.getBoundingClientRect();
    popup.style.top=(rect.bottom+8)+'px';popup.style.right=(window.innerWidth-rect.right)+'px';

    let html=`<div class="audio-popup-title">${t().nowPlaying}</div>`;
    audibleTabs.forEach(tab=>{
      let domain='';try{domain=new URL(tab.url).hostname}catch(e){}
      const fav=getFav(tab);
      const isMuted=tab.mutedInfo&&tab.mutedInfo.muted;
      html+=`<div class="audio-tab-item" data-tab-id="${tab.id}" data-win-id="${tab.windowId}">
        <img class="audio-tab-icon" src="${fav}" onerror="this.style.display='none'"/>
        <div class="audio-tab-info"><div class="audio-tab-title">${esc((tab.title||'').substring(0,40))}</div><div class="audio-tab-domain">${esc(domain)}</div></div>
        <button class="audio-mute-btn${isMuted?' muted':''}" data-tab-id="${tab.id}" data-muted="${isMuted}" title="${isMuted?t().unmute:t().mute}">${isMuted?'🔇':'🔊'}</button>
      </div>`;
    });
    popup.innerHTML=html;

    popup.querySelectorAll('.audio-tab-item').forEach(item=>{
      item.addEventListener('click',e=>{
        if(e.target.closest('.audio-mute-btn'))return;
        msg({action:'switchToTab',tabId:+item.dataset.tabId,windowId:+item.dataset.winId});
      });
    });
    popup.querySelectorAll('.audio-mute-btn').forEach(btn=>{
      btn.addEventListener('click',e=>{
        e.stopPropagation();
        const muted=btn.dataset.muted==='true';
        msg({action:'muteTab',tabId:+btn.dataset.tabId,muted:!muted});
        btn.dataset.muted=String(!muted);btn.textContent=!muted?'🔇':'🔊';btn.title=!muted?t().unmute:t().mute;
        btn.classList.toggle('muted',!muted);
      });
    });

    document.body.appendChild(popup);
    const closePopup=e=>{if(!popup.contains(e.target)&&e.target!==$('audioIndicator')&&!$('audioIndicator').contains(e.target)){popup.remove();document.removeEventListener('click',closePopup)}};
    setTimeout(()=>document.addEventListener('click',closePopup),10);
  }
  function getTimeAgo(ts){const m=Math.floor((Date.now()-ts)/60000);if(m<1)return t().justNow;if(m<60)return m+t().mAgo;const h=Math.floor(m/60);if(h<24)return h+t().hAgo;return Math.floor(h/24)+t().dAgo}

  function createParticles(){
    const c=$('particles');c.innerHTML='';if(!state.settings.particles)return;
    const st=getComputedStyle(document.documentElement);
    const cols=[st.getPropertyValue('--accent').trim(),st.getPropertyValue('--accent-light').trim(),st.getPropertyValue('--pink').trim()].filter(Boolean);
    const style=state.settings.particleStyle||'float';
    const speed=Number(state.settings.particleSpeed)||3;
    const speedFactor=[2.2,1.5,1,0.65,0.4][speed-1]||1;
    const configs={
      float:{count:20,cls:'',size:()=>2+Math.random()*3,dur:()=>(8+Math.random()*12),pos:d=>{d.style.left=`${Math.random()*100}%`},delay:()=>Math.random()*10},
      star:{count:45,cls:'p-star',size:()=>1+Math.random()*2.5,dur:()=>(2+Math.random()*4),pos:d=>{d.style.left=`${Math.random()*100}%`;d.style.top=`${Math.random()*100}%`},delay:()=>Math.random()*5},
      snow:{count:30,cls:'p-snow',size:()=>2+Math.random()*4,dur:()=>(7+Math.random()*9),pos:d=>{d.style.left=`${Math.random()*100}%`;d.style.top='-5vh'},delay:()=>Math.random()*12},
      bubble:{count:16,cls:'p-bubble',size:()=>5+Math.random()*10,dur:()=>(10+Math.random()*14),pos:d=>{d.style.left=`${Math.random()*100}%`},delay:()=>Math.random()*10},
      firefly:{count:14,cls:'p-firefly',size:()=>3+Math.random()*3,dur:()=>(4+Math.random()*5),pos:d=>{d.style.left=`${5+Math.random()*90}%`;d.style.top=`${10+Math.random()*80}%`},delay:()=>Math.random()*6}
    };
    const cfg=configs[style]||configs.float;
    for(let i=0;i<cfg.count;i++){
      const d=document.createElement('div');
      d.className='particle'+(cfg.cls?' '+cfg.cls:'');
      cfg.pos(d);
      const dur=cfg.dur()*speedFactor;
      d.style.animationDuration=`${dur.toFixed(1)}s`;
      d.style.animationDelay=`${(cfg.delay()*speedFactor).toFixed(1)}s`;
      const sz=cfg.size();d.style.width=d.style.height=`${sz.toFixed(1)}px`;
      d.style.background=cols[Math.floor(Math.random()*cols.length)]||'#8b5cf6';
      c.appendChild(d);
    }
  }
  function esc(s){const d=document.createElement('div');d.textContent=s||'';return d.innerHTML}

  /* ---- Proxy Management View ---- */
  async function renderProxy(c){
    const res=await msg({action:'getProxyProfiles'});
    const profiles=res?.profiles||[];
    const activeId=res?.active||'direct';
    const activeProfile=profiles.find(p=>p.id===activeId);

    const typeLabels={fixed:'HTTP/SOCKS',pac:'PAC',switch:'规则切换',direct:'直连',system:'系统代理'};
    const defaultColors=['#7c3aed','#06b6d4','#f43f5e','#10b981','#f59e0b','#ec4899','#8b5cf6','#14b8a6'];

    c.innerHTML=`
      <div class="proxy-header">
        <h2 class="proxy-title">代理管理</h2>
        <div class="proxy-header-actions">
          <button class="proxy-btn proxy-export-btn" id="proxyExportBtn">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 14v2a1 1 0 001 1h12a1 1 0 001-1v-2M10 13V3M7 6l3-3 3 3"/></svg>
            导出配置
          </button>
          <button class="proxy-btn proxy-import-btn" id="proxyImportBtn">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 14v2a1 1 0 001 1h12a1 1 0 001-1v-2M10 3v10M7 10l3 3 3-3"/></svg>
            导入SwitchyOmega
          </button>
        </div>
      </div>
      <button class="proxy-btn proxy-add-btn-big" id="proxyAddBtn">
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 4v12M4 10h12"/></svg>
        添加代理配置
      </button>
      <div class="proxy-status-bar" id="proxyStatusBar">
        <div class="proxy-status-dot" style="background:${activeProfile?activeProfile.color:'#64748b'}"></div>
        <span class="proxy-status-name">${activeProfile?activeProfile.name:'直连 (无代理)'}</span>
        <span class="proxy-status-type">${activeProfile?typeLabels[activeProfile.type]||activeProfile.type:'直连'}</span>
        ${activeId!=='direct'?'<button class="proxy-disconnect-btn" id="proxyDisconnect">断开</button>':''}
      </div>
      <div class="proxy-grid" id="proxyGrid"></div>
    `;

    const grid=c.querySelector('#proxyGrid');
    renderProxyCards(grid,profiles,activeId,typeLabels);

    c.querySelector('#proxyAddBtn').onclick=()=>showProxyEditor(null,profiles,c);
    c.querySelector('#proxyImportBtn').onclick=()=>importSwitchyOmega(c);
    c.querySelector('#proxyExportBtn').onclick=()=>exportProxyProfiles(profiles);
    const discBtn=c.querySelector('#proxyDisconnect');
    if(discBtn) discBtn.onclick=async()=>{await msg({action:'clearProxy'});renderProxy(c)};
  }

  function renderProxyCards(grid,profiles,activeId,typeLabels){
    if(!profiles.length){
      grid.innerHTML='<div class="proxy-empty"><div class="proxy-empty-icon">🌐</div><div class="proxy-empty-text">暂无代理配置</div><div class="proxy-empty-sub">点击"添加配置"或"导入SwitchyOmega"开始</div></div>';
      return;
    }
    grid.innerHTML='';
    profiles.forEach(p=>{
      const isActive=p.id===activeId;
      const card=document.createElement('div');
      card.className='proxy-card'+(isActive?' active':'');
      if(isActive) card.style.borderColor=p.color;
      let detail='';
      if(p.type==='fixed') detail=`${p.scheme||'http'}://${p.host}:${p.port}`;
      else if(p.type==='pac') detail=p.pacUrl||'内联PAC脚本';
      else if(p.type==='switch') detail=`${(p.rules||[]).length} 条规则`;
      card.innerHTML=`
        <div class="proxy-card-header">
          <div class="proxy-card-dot" style="background:${p.color}"></div>
          <span class="proxy-card-name">${esc(p.name)}</span>
          <span class="proxy-type-badge">${typeLabels[p.type]||p.type}</span>
        </div>
        <div class="proxy-card-detail">${esc(detail)}</div>
        ${p.type==='fixed'&&p.bypassList&&p.bypassList.length?`<div class="proxy-card-bypass">绕过: ${p.bypassList.length} 条规则</div>`:''}
        <div class="proxy-card-actions">
          <button class="proxy-card-btn proxy-activate-btn${isActive?' active':''}">${isActive?'✓ 已启用':'启用'}</button>
          <button class="proxy-card-btn proxy-edit-btn">编辑</button>
          <button class="proxy-card-btn proxy-delete-btn">删除</button>
        </div>
      `;
      card.querySelector('.proxy-activate-btn').onclick=async()=>{
        await msg({action:'setActiveProxy',profileId:p.id});
        const container=card.closest('.proxy-container');
        renderProxy(container);
      };
      card.querySelector('.proxy-edit-btn').onclick=()=>{
        const container=card.closest('.proxy-container');
        showProxyEditor(p,profiles,container);
      };
      card.querySelector('.proxy-delete-btn').onclick=async()=>{
        if(!confirm(`确定删除代理配置 "${p.name}"？`)) return;
        const newProfiles=profiles.filter(x=>x.id!==p.id);
        await msg({action:'saveProxyProfiles',profiles:newProfiles});
        if(p.id===activeId) await msg({action:'clearProxy'});
        const container=card.closest('.proxy-container');
        renderProxy(container);
      };
      grid.appendChild(card);
    });
  }

  function showProxyEditor(profile,allProfiles,container){
    const isEdit=!!profile;
    const p=isEdit?{...profile}:{id:'',name:'',color:'#7c3aed',type:'fixed',host:'',port:1080,scheme:'http',bypassList:[],pacUrl:'',pacScript:'',rules:[],defaultProfile:'direct'};
    const colors=['#7c3aed','#06b6d4','#f43f5e','#10b981','#f59e0b','#ec4899','#8b5cf6','#14b8a6','#ef4444','#3b82f6'];
    if(p.color && !colors.includes(p.color)) colors.push(p.color);

    const overlay=document.createElement('div');
    overlay.className='proxy-editor-overlay';
    overlay.innerHTML=`
      <div class="proxy-editor">
        <div class="proxy-editor-header">
          <h3>${isEdit?'编辑代理配置':'添加代理配置'}</h3>
          <button class="proxy-editor-close">&times;</button>
        </div>
        <div class="proxy-editor-body">
          <div class="proxy-editor-left">
            <div class="proxy-field">
              <label>配置名称</label>
              <input type="text" class="proxy-input" id="peditName" value="${esc(p.name)}" placeholder="我的代理" />
            </div>
            <div class="proxy-field">
              <label>颜色</label>
              <div class="proxy-color-picker" id="peditColors">
                ${colors.map(c=>`<span class="proxy-color-dot${c===p.color?' active':''}" data-color="${c}" style="background:${c}"></span>`).join('')}
              </div>
            </div>
            <div class="proxy-field">
              <label>代理类型</label>
              <div class="proxy-type-group" id="peditTypeGroup">
                <button class="proxy-type-btn${p.type==='fixed'?' active':''}" data-type="fixed">HTTP/SOCKS</button>
                <button class="proxy-type-btn${p.type==='pac'?' active':''}" data-type="pac">PAC</button>
                <button class="proxy-type-btn${p.type==='switch'?' active':''}" data-type="switch">自动切换</button>
              </div>
            </div>
            <div class="proxy-dynamic-fields" id="peditFields"></div>
          </div>
          <div class="proxy-editor-right" id="peditRight">
          </div>
        </div>
        <div class="proxy-editor-footer">
          <button class="proxy-btn proxy-cancel-btn" id="peditCancel">取消</button>
          <button class="proxy-btn proxy-save-btn" id="peditSave">保存</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    let selectedColor=p.color;
    let selectedType=p.type==='pac'?'pac':p.type==='switch'?'switch':'fixed';

    function renderFields(){
      const fields=overlay.querySelector('#peditFields');
      const right=overlay.querySelector('#peditRight');
      if(selectedType==='fixed'){
        fields.innerHTML=`
          <div class="proxy-field">
            <label>协议</label>
            <div class="proxy-type-group" id="peditScheme">
              <button class="proxy-type-btn${(p.scheme||'http')==='http'?' active':''}" data-type="http">HTTP</button>
              <button class="proxy-type-btn${p.scheme==='https'?' active':''}" data-type="https">HTTPS</button>
              <button class="proxy-type-btn${p.scheme==='socks4'?' active':''}" data-type="socks4">SOCKS4</button>
              <button class="proxy-type-btn${p.scheme==='socks5'?' active':''}" data-type="socks5">SOCKS5</button>
            </div>
          </div>
        `;
        right.innerHTML=`
          <div class="proxy-editor-right-title">服务器配置</div>
          <div class="proxy-field-row" style="margin-bottom:14px">
            <div class="proxy-field" style="flex:3">
              <label>服务器地址</label>
              <input type="text" class="proxy-input" id="peditHost" value="${esc(p.host)}" placeholder="127.0.0.1" />
            </div>
            <div class="proxy-field" style="flex:1">
              <label>端口</label>
              <input type="number" class="proxy-input" id="peditPort" value="${p.port||1080}" placeholder="1080" />
            </div>
          </div>
          <div class="proxy-field">
            <label>绕过列表 (每行一个)</label>
            <textarea class="proxy-textarea" id="peditBypass" placeholder="localhost&#10;127.0.0.1&#10;*.local" style="min-height:120px">${(p.bypassList||[]).join('\n')}</textarea>
          </div>
        `;
        const schemeGroup=fields.querySelector('#peditScheme');
        schemeGroup.querySelectorAll('.proxy-type-btn').forEach(btn=>{
          btn.onclick=()=>{
            schemeGroup.querySelectorAll('.proxy-type-btn').forEach(b=>b.classList.remove('active'));
            btn.classList.add('active');
            p.scheme=btn.dataset.type;
          };
        });
      } else if(selectedType==='pac') {
        fields.innerHTML=`
          <div class="proxy-field">
            <label>PAC 文件 URL</label>
            <input type="text" class="proxy-input" id="peditPacUrl" value="${esc(p.pacUrl||'')}" placeholder="https://example.com/proxy.pac" />
          </div>
          <input type="hidden" id="peditPacScript" value="${esc(p.pacScript||'')}" />
        `;
        const displayCode = p.pacScript || (p.pacUrl ? '// PAC URL: ' + p.pacUrl + '\n// Chrome fetches PAC from this URL' : '// No PAC configured');
        right.innerHTML = `
          <div class="proxy-editor-right-title">PAC Preview</div>
          <div class="proxy-pac-preview" id="peditPacPreview">${highlightPac(displayCode)}</div>
        `;
      } else {
        const profileOptions=allProfiles.filter(x=>x.type!=='switch').map(x=>`<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('');
        const existingRules=p.rules||[];
        fields.innerHTML=`
          <div class="proxy-field">
            <label>默认代理</label>
            <select class="proxy-input" id="peditDefaultProfile">
              <option value="direct"${(p.defaultProfile||'direct')==='direct'?' selected':''}>直连</option>
              ${allProfiles.filter(x=>x.type!=='switch').map(x=>`<option value="${esc(x.name)}"${x.name===p.defaultProfile?' selected':''}>${esc(x.name)}</option>`).join('')}
            </select>
          </div>
        `;
        // Right column: rules + PAC preview
        right.innerHTML=`
          <div class="proxy-editor-right-title">切换规则 & PAC 预览</div>
          <button class="proxy-btn proxy-rule-add-btn proxy-rule-add-top" id="peditAddRule">+ 添加规则</button>
          <div class="proxy-rules-list" id="peditRules">
            ${existingRules.map((r,i)=>`
              <div class="proxy-rule-row" data-idx="${i}">
                <input type="text" class="proxy-input proxy-rule-condition" value="${esc(r.condition||'')}" placeholder="*.example.com" />
                <select class="proxy-input proxy-rule-profile">
                  <option value="direct"${r.profileName==='direct'?' selected':''}>直连</option>
                  ${allProfiles.filter(x=>x.type!=='switch').map(x=>`<option value="${esc(x.name)}"${x.name===r.profileName?' selected':''}>${esc(x.name)}</option>`).join('')}
                </select>
                <button class="proxy-rule-del" data-idx="${i}">&times;</button>
              </div>
            `).join('')}
          </div>
          <div class="proxy-editor-right-title" style="margin-top:14px">生成的 PAC 脚本</div>
          <div class="proxy-pac-preview" id="peditPacPreview"></div>
        `;
        right.querySelector('#peditAddRule').onclick=()=>{
          p.rules=p.rules||[];
          p.rules.unshift({condition:'',profileName:'direct'});
          renderFields();
        };
        right.querySelectorAll('.proxy-rule-del').forEach(btn=>{
          btn.onclick=()=>{
            p.rules.splice(parseInt(btn.dataset.idx),1);
            renderFields();
          };
        });
        // Live PAC preview
        right.querySelectorAll('.proxy-rule-condition, .proxy-rule-profile').forEach(el=>{
          el.addEventListener('input',updatePacPreview);
          el.addEventListener('change',updatePacPreview);
        });
        updatePacPreview();
      }
      function updatePacPreview(){
        const rules=[];
        right.querySelectorAll('.proxy-rule-row').forEach(row=>{
          const condition=row.querySelector('.proxy-rule-condition').value.trim();
          const profileName=row.querySelector('.proxy-rule-profile').value;
          if(condition) rules.push({condition,profileName});
        });
        const defaultProfile=fields.querySelector('#peditDefaultProfile')?.value||'direct';
        const tempProfile={type:'switch',rules,defaultProfile};
        const pacScript=generatePacPreview(tempProfile,allProfiles);
        const highlighted=highlightPac(pacScript);
        const previewEl=right.querySelector('#peditPacPreview');
        if(previewEl) previewEl.innerHTML=highlighted;
      }
    }
    renderFields();

    function generatePacPreview(switchProfile, allProfiles) {
      function resolveProxy(profileName) {
        if (!profileName || profileName === 'direct' || profileName === '[direct]') return 'DIRECT';
        if (profileName === '[system]') return 'DIRECT';
        const p = allProfiles.find(x => x.name === profileName);
        if (!p) return 'DIRECT';
        if (p.type === 'fixed') {
          const s = (p.scheme || 'http').toUpperCase();
          if (s.startsWith('SOCKS')) return `${s} ${p.host}:${p.port}`;
          if (s === 'HTTPS') return `HTTPS ${p.host}:${p.port}`;
          return `PROXY ${p.host}:${p.port}`;
        }
        return 'DIRECT';
      }
      const rules = switchProfile.rules || [];
      const defaultProxy = resolveProxy(switchProfile.defaultProfile);
      const sortedRules = [...rules].sort((a, b) => {
        const aDirect = resolveProxy(a.profileName) === 'DIRECT';
        const bDirect = resolveProxy(b.profileName) === 'DIRECT';
        if (aDirect !== bDirect) return aDirect ? 1 : -1;
        return (b.condition||'').length - (a.condition||'').length;
      });
      let conditions = sortedRules.map(r => {
        const pattern = r.condition || '';
        const proxy = resolveProxy(r.profileName);
        const domain = pattern.replace(/^\*\./, '.');
        return `    if (shExpMatch(host, "${pattern}") || dnsDomainIs(host, "${domain}")) return "${proxy}";`;
      }).join('\n');
      return `function FindProxyForURL(url, host) {\n${conditions}\n    return "${defaultProxy}";\n}`;
    }

    function highlightPac(code) {
      return esc(code)
        .replace(/\b(function|return|if|var|let|const)\b/g, '<span class="pac-kw">$1</span>')
        .replace(/\b(shExpMatch|dnsDomainIs|isInNet|isResolvable|dnsResolve|localHostOrDomainIs|isPlainHostName)\b/g, '<span class="pac-fn">$1</span>')
        .replace(/&quot;([^&]*?)&quot;/g, '<span class="pac-str">&quot;$1&quot;</span>')
        .replace(/&#39;([^&]*?)&#39;/g, '<span class="pac-str">&#39;$1&#39;</span>')
        .replace(/\b(\d+)\b/g, '<span class="pac-num">$1</span>');
    }

    overlay.querySelector('#peditColors').onclick=e=>{
      const dot=e.target.closest('.proxy-color-dot');
      if(!dot) return;
      overlay.querySelectorAll('.proxy-color-dot').forEach(d=>d.classList.remove('active'));
      dot.classList.add('active');
      selectedColor=dot.dataset.color;
    };

    overlay.querySelector('#peditTypeGroup').querySelectorAll('.proxy-type-btn').forEach(btn=>{
      btn.onclick=()=>{
        overlay.querySelector('#peditTypeGroup').querySelectorAll('.proxy-type-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        selectedType=btn.dataset.type;
        renderFields();
      };
    });

    const closeEditor=()=>{overlay.classList.add('closing');setTimeout(()=>overlay.remove(),200)};
    overlay.querySelector('.proxy-editor-close').onclick=closeEditor;
    overlay.querySelector('#peditCancel').onclick=closeEditor;
    overlay.onclick=e=>{if(e.target===overlay)closeEditor()};

    overlay.querySelector('#peditSave').onclick=async()=>{
      const name=overlay.querySelector('#peditName').value.trim();
      if(!name){overlay.querySelector('#peditName').style.borderColor='#f43f5e';return}

      const newProfile={
        id:isEdit?p.id:('proxy_'+Date.now()+'_'+Math.random().toString(36).slice(2,6)),
        name, color:selectedColor, type:selectedType
      };
      if(selectedType==='fixed'){
        const schemeBtn=overlay.querySelector('#peditScheme .proxy-type-btn.active');
        newProfile.scheme=schemeBtn?schemeBtn.dataset.type:'http';
        newProfile.host=overlay.querySelector('#peditHost').value.trim();
        newProfile.port=parseInt(overlay.querySelector('#peditPort').value)||1080;
        newProfile.bypassList=overlay.querySelector('#peditBypass').value.split('\n').map(s=>s.trim()).filter(Boolean);
      } else if(selectedType==='pac') {
        newProfile.pacUrl=overlay.querySelector('#peditPacUrl').value.trim();
        newProfile.pacScript=overlay.querySelector('#peditPacScript').value;
      } else if(selectedType==='switch') {
        newProfile.defaultProfile=overlay.querySelector('#peditDefaultProfile')?.value||'direct';
        const ruleRows=overlay.querySelectorAll('.proxy-rule-row');
        newProfile.rules=[];
        ruleRows.forEach(row=>{
          const condition=row.querySelector('.proxy-rule-condition').value.trim();
          const profileName=row.querySelector('.proxy-rule-profile').value;
          if(condition) newProfile.rules.push({condition,profileName});
        });
      }

      let newProfiles;
      if(isEdit){
        newProfiles=allProfiles.map(x=>x.id===p.id?newProfile:x);
      } else {
        newProfiles=[newProfile,...allProfiles];
      }
      await msg({action:'saveProxyProfiles',profiles:newProfiles});
      closeEditor();
      renderProxy(container);
    };
  }

  function importSwitchyOmega(container){
    const input=document.createElement('input');
    input.type='file';
    input.accept='.json,.bak';
    input.onchange=async e=>{
      const file=e.target.files[0];
      if(!file) return;
      try{
        const text=await file.text();
        const data=JSON.parse(text);
        if(data.type==='tabflow-proxy-backup'&&Array.isArray(data.profiles)){
          const existing=await msg({action:'getProxyProfiles'});
          const cur=existing?.profiles||[];
          await msg({action:'saveProxyProfiles',profiles:[...cur,...data.profiles]});
          showToast(`成功导入 ${data.profiles.length} 个代理配置`);
          renderProxy(container);
          return;
        }
        const res=await msg({action:'importSwitchyOmega',data});
        if(res?.success){
          showToast(`成功导入 ${res.count} 个代理配置`);
          renderProxy(container);
        } else {
          showToast('导入失败','error');
        }
      } catch(err){
        showToast('文件解析失败: '+err.message,'error');
      }
    };
    input.click();
  }

  function exportProxyProfiles(profiles){
    if(!profiles.length){showToast('暂无配置可导出','error');return}
    const data={version:'1.0',type:'tabflow-proxy-backup',profiles,exportedAt:Date.now()};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='tabflow-proxy-backup-'+new Date().toISOString().slice(0,10)+'.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('代理配置已导出');
  }

  function showToast(text,type='success'){
    const toast=document.createElement('div');
    toast.className='proxy-toast'+(type==='error'?' error':'');
    toast.textContent=text;
    document.body.appendChild(toast);
    requestAnimationFrame(()=>toast.classList.add('show'));
    setTimeout(()=>{toast.classList.remove('show');setTimeout(()=>toast.remove(),300)},2500);
  }

  /* ---- Time popup with weather ---- */
  function showTimePopup(){
    if(document.getElementById('time-popup-overlay'))return;
    const overlay=document.createElement('div');
    overlay.id='time-popup-overlay';
    overlay.className='time-popup-overlay';
    overlay.addEventListener('click',e=>{if(e.target===overlay||e.target.classList.contains('tp-fullscreen'))closeTimePopup(overlay)});

    const n=new Date();
    const zh=state.settings.lang==='zh';
    const dayNames=zh?['周日','周一','周二','周三','周四','周五','周六']:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const monthNames=zh?['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']:['January','February','March','April','May','June','July','August','September','October','November','December'];
    const fullDate=zh?`${n.getFullYear()}年 ${monthNames[n.getMonth()]}${n.getDate()}日`:`${monthNames[n.getMonth()]} ${n.getDate()}, ${n.getFullYear()}`;
    const h=p(n.getHours()),m=p(n.getMinutes()),s=p(n.getSeconds());

    overlay.innerHTML=`
      <div class="tp-fullscreen">
        <button class="tp-close">&times;</button>
        <div class="tp-aurora"></div>
        <div class="tp-aurora tp-aurora-2"></div>
        <div class="tp-orbs" id="tpOrbs"></div>
        <div class="tp-particles" id="tpParticles"></div>
        <div class="tp-center">
          <div class="tp-glow-ring"></div>
          <div class="tp-time">
            <span class="tp-digit" id="tpH0">${h[0]}</span><span class="tp-digit" id="tpH1">${h[1]}</span>
            <span class="tp-colon" id="tpColon">:</span>
            <span class="tp-digit" id="tpM0">${m[0]}</span><span class="tp-digit" id="tpM1">${m[1]}</span>
            <span class="tp-sec" id="tpSec">${s}</span>
          </div>
          <div class="tp-progress-ring" id="tpProgressRing">
            <svg viewBox="0 0 200 6" preserveAspectRatio="none"><rect class="tp-prog-bg" x="0" y="2" width="200" height="2" rx="1"/><rect class="tp-prog-bar" id="tpProgBar" x="0" y="0" width="0" height="6" rx="3"/></svg>
          </div>
          <div class="tp-date">${dayNames[n.getDay()]}</div>
          <div class="tp-fulldate">${fullDate}</div>
          <div class="tp-location" id="tpLocation">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 2C6.7 2 4 4.7 4 8c0 5 6 10 6 10s6-5 6-10c0-3.3-2.7-6-6-6z"/><circle cx="10" cy="8" r="2"/></svg>
            <span id="locationName">${t().weatherLoading}</span>
          </div>
          <div class="time-popup-city-row" id="cityRow" style="display:none">
            <input class="time-popup-city-input" id="cityInput" type="text" placeholder="${t().cityPlaceholder}"/>
            <button class="time-popup-city-btn" id="citySearchBtn">→</button>
          </div>
        </div>
        <div class="tp-weather-bar" id="popupWeather">
          <div class="weather-loading"><div class="weather-spinner"></div><span>${t().weatherLoading}</span></div>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    // Floating orbs (large blurred circles)
    const orbBox=overlay.querySelector('#tpOrbs');
    const accentColors=['var(--accent)','var(--accent-light)','var(--pink)'];
    for(let i=0;i<5;i++){
      const orb=document.createElement('div');orb.className='tp-orb';
      const size=60+Math.random()*120;
      orb.style.cssText=`width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*100}%;background:${accentColors[i%3]};animation-delay:${Math.random()*8}s;animation-duration:${10+Math.random()*10}s`;
      orbBox.appendChild(orb);
    }

    // Floating particles (small dots)
    const particleBox=overlay.querySelector('#tpParticles');
    for(let i=0;i<30;i++){
      const dot=document.createElement('div');dot.className='tp-particle';
      dot.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*8}s;animation-duration:${3+Math.random()*7}s;width:${1+Math.random()*3}px;height:${1+Math.random()*3}px;--p-opacity:${0.15+Math.random()*0.35}`;
      particleBox.appendChild(dot);
    }

    // Shooting stars
    function spawnStar(){
      if(!document.getElementById('time-popup-overlay'))return;
      const star=document.createElement('div');star.className='tp-shooting-star';
      star.style.top=Math.random()*60+'%';
      star.style.animationDuration=(0.6+Math.random()*0.8)+'s';
      particleBox.appendChild(star);
      star.addEventListener('animationend',()=>star.remove());
      setTimeout(spawnStar,2000+Math.random()*6000);
    }
    setTimeout(spawnStar,1000+Math.random()*3000);

    requestAnimationFrame(()=>overlay.classList.add('open'));

    overlay.querySelector('.tp-close').addEventListener('click',()=>closeTimePopup(overlay));

    // Live clock with flip animation + progress bar
    const els={h0:overlay.querySelector('#tpH0'),h1:overlay.querySelector('#tpH1'),m0:overlay.querySelector('#tpM0'),m1:overlay.querySelector('#tpM1'),sec:overlay.querySelector('#tpSec'),colon:overlay.querySelector('#tpColon'),progBar:overlay.querySelector('#tpProgBar')};
    let prev={h0:h[0],h1:h[1],m0:m[0],m1:m[1],s};
    const clockTimer=setInterval(()=>{
      const now=new Date();
      const nh=p(now.getHours()),nm=p(now.getMinutes()),ns=p(now.getSeconds());
      [{el:els.h0,nv:nh[0],pv:prev.h0,key:'h0'},{el:els.h1,nv:nh[1],pv:prev.h1,key:'h1'},{el:els.m0,nv:nm[0],pv:prev.m0,key:'m0'},{el:els.m1,nv:nm[1],pv:prev.m1,key:'m1'}].forEach(({el,nv,pv,key})=>{
        if(nv!==pv){el.textContent=nv;el.classList.remove('tp-flip');void el.offsetWidth;el.classList.add('tp-flip');prev[key]=nv;}
      });
      els.sec.textContent=ns;
      els.colon.style.opacity=now.getSeconds()%2===0?'1':'0.2';
      // progress = seconds through current minute
      const secPct=(now.getSeconds()/60)*200;
      els.progBar.setAttribute('width',secPct);
    },1000);
    overlay._clockTimer=clockTimer;

    // Location + city search
    const locationEl=overlay.querySelector('#tpLocation');
    const cityRow=overlay.querySelector('#cityRow');
    const cityInput=overlay.querySelector('#cityInput');
    const citySearchBtn=overlay.querySelector('#citySearchBtn');

    locationEl.style.cursor='pointer';
    locationEl.addEventListener('click',()=>{
      cityRow.style.display=cityRow.style.display==='none'?'flex':'none';
      if(cityRow.style.display==='flex')cityInput.focus();
    });
    citySearchBtn.addEventListener('click',()=>searchCity(cityInput.value,overlay));
    cityInput.addEventListener('keydown',e=>{if(e.key==='Enter')searchCity(cityInput.value,overlay)});

    fetchWeatherAuto(overlay);
  }

  async function geocodeCity(name){
    const geoUrl=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=${state.settings.lang==='zh'?'zh':'en'}`;
    let geoData=null;
    try{
      const geoRes=await fetch(geoUrl);
      if(geoRes.ok) geoData=await geoRes.json();
    }catch(directErr){}
    if(!geoData){
      const bgRes=await msg({action:'fetchWeather',url:geoUrl});
      if(bgRes&&bgRes.success) geoData=bgRes.data;
    }
    if(!geoData||!geoData.results||!geoData.results.length)return null;
    const city=geoData.results[0];
    return{lat:city.latitude,lon:city.longitude,displayName:city.name+(city.country?', '+city.country:'')};
  }

  async function searchCity(name,overlay){
    if(!name.trim())return;
    const container=overlay.querySelector('#popupWeather');
    const locEl=overlay.querySelector('#locationName');
    container.innerHTML=`<div class="weather-loading"><div class="weather-spinner"></div><span>${t().searching}</span></div>`;
    try{
      const result=await geocodeCity(name);
      if(!result){container.innerHTML=`<div class="weather-fail">${t().weatherFail}</div>`;return}
      locEl.textContent=result.displayName;
      state.settings.weatherLat=result.lat;
      state.settings.weatherLon=result.lon;
      state.settings.weatherCity=result.displayName;
      saveSettings();
      localStorage.removeItem('tf_weather_cache');
      const cityDisplay=$('weatherCityDisplay');
      if(cityDisplay)cityDisplay.textContent=result.displayName;
      await fetchWeatherByCoords(result.lat,result.lon,container);
    }catch(e){container.innerHTML=`<div class="weather-fail">${t().weatherFail}</div>`}
  }

  async function fetchWeatherAuto(overlay){
    const container=overlay.querySelector('#popupWeather');
    const locEl=overlay.querySelector('#locationName');

    if(state.settings.weatherLat&&state.settings.weatherLon){
      locEl.textContent=state.settings.weatherCity||`${state.settings.weatherLat.toFixed(2)}, ${state.settings.weatherLon.toFixed(2)}`;
      await fetchWeatherByCoords(state.settings.weatherLat,state.settings.weatherLon,container);
      return;
    }

    try{
      const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{timeout:8000}));
      const {latitude:lat,longitude:lon}=pos.coords;
      try{
        const geoRes=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=&latitude=${lat}&longitude=${lon}&count=1`);
        const revRes=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=auto`);
        const revData=await revRes.json();
        locEl.textContent=revData.timezone?revData.timezone.replace(/_/g,' ').replace(/\//g,' / '):`${lat.toFixed(2)}, ${lon.toFixed(2)}`;
      }catch(e){
        locEl.textContent=`${lat.toFixed(2)}, ${lon.toFixed(2)}`;
      }
      await fetchWeatherByCoords(lat,lon,container);
    }catch(e){
      locEl.textContent=t().changeCity;
      container.innerHTML=`<div class="weather-fail">${t().weatherFail}<br><span style="font-size:11px;opacity:.6">${state.settings.lang==='zh'?'点击位置切换城市':'Click location to change city'}</span></div>`;
    }
  }

  function closeTimePopup(overlay){
    if(overlay._clockTimer)clearInterval(overlay._clockTimer);
    overlay.classList.remove('open');
    overlay.classList.add('closing');
    setTimeout(()=>overlay.remove(),350);
  }

  async function fetchWeatherByCoords(lat,lon,container){
    const cached=getWeatherCache(lat,lon);
    if(cached){renderPopupWeatherData(cached,container);return}
    try{
      const res=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=8`);
      const data=await res.json();
      setWeatherCache(lat,lon,data);
      renderPopupWeatherData(data,container);
    }catch(e){
      container.innerHTML=`<div class="weather-fail">${t().weatherFail}</div>`;
    }
  }

  function renderPopupWeatherData(data,container){
    const cur=data.current;
    const daily=data.daily;
    const wCode=cur.weather_code;
    const icon=getWeatherIcon(wCode);
    const desc=getWeatherDesc(wCode);
    let forecastHTML='';
    if(daily&&daily.time){
      const dayNames=state.settings.lang==='zh'?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      for(let i=1;i<daily.time.length&&i<=6;i++){
        const d=new Date(daily.time[i]);
        const dayName=dayNames[d.getDay()];
        const fIcon=getWeatherIcon(daily.weather_code[i]);
        forecastHTML+=`<div class="tp-forecast-day"><span class="tp-fc-icon">${fIcon}</span><span class="tp-fc-temp">${Math.round(daily.temperature_2m_min[i])}°~${Math.round(daily.temperature_2m_max[i])}°</span><span class="tp-fc-name">${dayName}</span></div>`;
      }
    }
    container.innerHTML=`
      <div class="tp-wx-current">
        <span class="tp-wx-icon">${icon}</span>
        <span class="tp-wx-temp">${Math.round(cur.temperature_2m)}°C</span>
        <span class="tp-wx-desc">${desc}</span>
        <span class="tp-wx-sep"></span>
        <span class="tp-wx-detail">${t().feelsLike} ${Math.round(cur.apparent_temperature)}°</span>
        <span class="tp-wx-detail">${t().humidity} ${cur.relative_humidity_2m}%</span>
        <span class="tp-wx-detail">${t().wind} ${cur.wind_speed_10m}km/h</span>
      </div>
      ${forecastHTML?`<div class="tp-forecast">${forecastHTML}</div>`:''}`;
  }

  function getWeatherIcon(code){
    if(code===0)return'☀️';if(code<=3)return'⛅';if(code<=48)return'🌫️';
    if(code<=57)return'🌧️';if(code<=67)return'🌧️';if(code<=77)return'🌨️';
    if(code<=82)return'🌧️';if(code<=86)return'🌨️';if(code>=95)return'⛈️';return'☁️';
  }
  function getWeatherDesc(code){
    const zh={0:'晴',1:'大部晴朗',2:'多云',3:'阴天',45:'雾',48:'雾凇',51:'小毛毛雨',53:'毛毛雨',55:'大毛毛雨',61:'小雨',63:'中雨',65:'大雨',71:'小雪',73:'中雪',75:'大雪',80:'阵雨',81:'中阵雨',82:'大阵雨',95:'雷暴',96:'冰雹雷暴',99:'强冰雹雷暴'};
    const en={0:'Clear',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Foggy',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Showers',81:'Moderate showers',82:'Heavy showers',95:'Thunderstorm',96:'Hail storm',99:'Heavy hail storm'};
    const dict=state.settings.lang==='zh'?zh:en;
    return dict[code]||dict[0];
  }

  /* ---- Inline switcher overlay (for Alt+1 on this page) ---- */
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'showSwitcher') {
      buildSwitcherOverlay(message.data);
      sendResponse({ ok: true });
    }
    if (message.action === 'hideSwitcher') {
      const el = document.getElementById('tabflow-switcher-root');
      if (el) el.remove();
      sendResponse({ ok: true });
    }
  });

  // Mirrors the Morandi palette defined in css/newtab.css theme blocks.
  // Duplicated in js/switcher-overlay.js and js/switcher.js (independent standalone scripts).
  const SWITCHER_THEME_COLORS = {
    violet:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(30,41,59,.97)',panelBg2:'rgba(15,23,42,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#6366f1',accentLight:'#818cf8',pink:'#f472b6',accentGlow:'rgba(99,102,241,.18)',accentBg:'rgba(99,102,241,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(99,102,241,.25)'},
    ocean:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(30,41,59,.97)',panelBg2:'rgba(15,23,42,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#38bdf8',accentLight:'#7dd3fc',pink:'#c084fc',accentGlow:'rgba(56,189,248,.18)',accentBg:'rgba(56,189,248,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(56,189,248,.25)'},
    rose:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(28,21,37,.97)',panelBg2:'rgba(17,24,39,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#f472b6',accentLight:'#f9a8d4',pink:'#8b5cf6',accentGlow:'rgba(244,114,182,.18)',accentBg:'rgba(244,114,182,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(244,114,182,.25)'},
    emerald:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(20,83,45,.97)',panelBg2:'rgba(5,46,22,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#22c55e',accentLight:'#4ade80',pink:'#86efac',accentGlow:'rgba(34,197,94,.18)',accentBg:'rgba(34,197,94,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(34,197,94,.25)'},
    galaxy:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(24,24,27,.97)',panelBg2:'rgba(9,9,11,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#7c3aed',accentLight:'#8b5cf6',pink:'#00e0ff',accentGlow:'rgba(124,58,237,.2)',accentBg:'rgba(124,58,237,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(124,58,237,.3)'},
    aurora:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(37,37,38,.97)',panelBg2:'rgba(30,30,30,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#007acc',accentLight:'#3ba0e0',pink:'#569cd6',accentGlow:'rgba(0,122,204,.18)',accentBg:'rgba(0,122,204,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(0,122,204,.3)'},
    lightViolet:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(243,232,255,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#a855f7',accentLight:'#c084fc',pink:'#d8b4fe',accentGlow:'rgba(168,85,247,.12)',accentBg:'rgba(168,85,247,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(168,85,247,.3)'},
    lightBlue:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(224,242,254,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#38bdf8',accentLight:'#7dd3fc',pink:'#bae6fd',accentGlow:'rgba(56,189,248,.12)',accentBg:'rgba(56,189,248,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(56,189,248,.3)'},
    lightRose:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(253,242,248,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#ec4899',accentLight:'#f472b6',pink:'#fbcfe8',accentGlow:'rgba(236,72,153,.12)',accentBg:'rgba(236,72,153,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(236,72,153,.3)'},
    lightEmerald:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(236,253,245,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#10b981',accentLight:'#6ee7b7',pink:'#a7f3d0',accentGlow:'rgba(16,185,129,.12)',accentBg:'rgba(16,185,129,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(16,185,129,.3)'},
    lightAmber:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(255,251,235,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#fbbf24',accentLight:'#fcd34d',pink:'#f59e0b',accentGlow:'rgba(251,191,36,.12)',accentBg:'rgba(251,191,36,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(251,191,36,.3)'},
    lightSlate:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(248,249,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#495057',accentLight:'#6c757d',pink:'#adb5bd',accentGlow:'rgba(73,80,87,.1)',accentBg:'rgba(73,80,87,.07)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(73,80,87,.3)'},
    lightGalaxy:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(254,254,254,.98)',panelBg2:'rgba(243,232,255,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#9333ea',accentLight:'#c084fc',pink:'#d8b4fe',accentGlow:'rgba(147,51,234,.12)',accentBg:'rgba(147,51,234,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(147,51,234,.3)'},
    pureWhite:{overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#333333',accentLight:'#555555',pink:'#666666',accentGlow:'rgba(0,0,0,.06)',accentBg:'rgba(0,0,0,.03)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(0,0,0,.15)'},
    whiteBlack:{overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.12)',borderSoft:'rgba(0,0,0,.08)',accent:'#111111',accentLight:'#333333',pink:'#444444',accentGlow:'rgba(0,0,0,.06)',accentBg:'rgba(0,0,0,.03)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.88)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(0,0,0,.2)'},
    whiteRainbow:{overlayBg:'rgba(0,0,0,.3)',panelBg1:'rgba(255,255,255,.98)',panelBg2:'rgba(250,250,250,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#8b5cf6',accentLight:'#a78bfa',pink:'#ec4899',accentGlow:'rgba(139,92,246,.08)',accentBg:'rgba(139,92,246,.04)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(139,92,246,.2)'},
    pureBlack:{overlayBg:'rgba(0,0,0,.6)',panelBg1:'rgba(10,10,10,.97)',panelBg2:'rgba(0,0,0,.97)',border:'rgba(255,255,255,.12)',borderSoft:'rgba(255,255,255,.06)',accent:'#ffffff',accentLight:'#e0e0e0',pink:'#cccccc',accentGlow:'rgba(255,255,255,.08)',accentBg:'rgba(255,255,255,.04)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(255,255,255,.15)'},
    blackRainbow:{overlayBg:'rgba(0,0,0,.6)',panelBg1:'rgba(10,10,10,.97)',panelBg2:'rgba(0,0,0,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#a78bfa',accentLight:'#c4b5fd',pink:'#f472b6',accentGlow:'rgba(167,139,250,.12)',accentBg:'rgba(167,139,250,.06)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.7)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(167,139,250,.2)'},
    nord:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(59,66,82,.97)',panelBg2:'rgba(46,52,64,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#88c0d0',accentLight:'#8fbcbb',pink:'#b48ead',accentGlow:'rgba(136,192,208,.18)',accentBg:'rgba(136,192,208,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,255,255,.9)',textSoft:'rgba(255,255,255,.75)',textDim:'rgba(255,255,255,.25)',textFaint:'rgba(255,255,255,.15)',scrollbar:'rgba(136,192,208,.25)'},
    catppuccin:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(24,24,37,.97)',panelBg2:'rgba(30,30,46,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#cba6f7',accentLight:'#b4befe',pink:'#f5c2e7',accentGlow:'rgba(203,166,247,.18)',accentBg:'rgba(203,166,247,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(205,214,244,.9)',textSoft:'rgba(205,214,244,.75)',textDim:'rgba(205,214,244,.25)',textFaint:'rgba(205,214,244,.15)',scrollbar:'rgba(203,166,247,.25)'},
    sunset:{overlayBg:'rgba(0,0,0,.55)',panelBg1:'rgba(45,29,22,.97)',panelBg2:'rgba(28,19,16,.97)',border:'rgba(255,255,255,.08)',borderSoft:'rgba(255,255,255,.05)',accent:'#fb923c',accentLight:'#fdba74',pink:'#f43f5e',accentGlow:'rgba(251,146,60,.18)',accentBg:'rgba(251,146,60,.1)',hoverBg:'rgba(255,255,255,.05)',text:'rgba(255,232,214,.9)',textSoft:'rgba(255,232,214,.75)',textDim:'rgba(255,232,214,.25)',textFaint:'rgba(255,232,214,.15)',scrollbar:'rgba(251,146,60,.25)'},
    peach:{overlayBg:'rgba(0,0,0,.35)',panelBg1:'rgba(255,253,251,.98)',panelBg2:'rgba(255,243,236,.98)',border:'rgba(0,0,0,.08)',borderSoft:'rgba(0,0,0,.05)',accent:'#ff8a65',accentLight:'#ffab91',pink:'#fb7185',accentGlow:'rgba(255,138,101,.12)',accentBg:'rgba(255,138,101,.08)',hoverBg:'rgba(0,0,0,.04)',text:'rgba(0,0,0,.85)',textSoft:'rgba(0,0,0,.68)',textDim:'rgba(0,0,0,.4)',textFaint:'rgba(0,0,0,.25)',scrollbar:'rgba(255,138,101,.3)'},
  };
  function applySwitcherTheme(root, themeName) {
    const colors = SWITCHER_THEME_COLORS[themeName] || SWITCHER_THEME_COLORS.violet;
    Object.entries(colors).forEach(([key, val]) => {
      root.style.setProperty('--sw-' + key.replace(/([A-Z])/g, '-$1').toLowerCase(), val);
    });
  }

  function buildSwitcherOverlay(data) {
    if (document.getElementById('tabflow-switcher-root')) return;

    const GROUP_COLORS = {grey:'#9ca3af',blue:'#3b82f6',red:'#ef4444',yellow:'#eab308',green:'#22c55e',pink:'#ec4899',purple:'#a855f7',cyan:'#06b6d4',orange:'#f97316'};
    const windows = data.windows || [];
    const tabGroups = data.tabGroups || [];
    const altRelease = data.settings?.altReleaseClose !== false;
    let selWinIdx = windows.findIndex(w => w.focused);
    if (selWinIdx < 0) selWinIdx = 0;
    let selGroupId = null, selTabIdx = 0, altDown = true;
    let dragTabId = null, dragSrcWinId = null;

    const root = document.createElement('div');
    root.id = 'tabflow-switcher-root';
    applySwitcherTheme(root, (data.settings && data.settings.theme) || state.settings.theme);
    root.innerHTML = `
      <div class="tf-panel tf-panel-3col">
        <div class="tf-header">
          <div class="tf-title">TabFlow</div>
          <input class="tf-search" type="text" placeholder="搜索标签页..." autofocus/>
          <div class="tf-hint"><b>↑↓</b> 导航 &nbsp; <b>←→</b> 窗口 &nbsp; <b>Enter</b> 切换 &nbsp; <b>Esc</b> 关闭</div>
        </div>
        <div class="tf-columns">
          <div class="tf-col tf-col-groups"><div class="tf-col-title">标签组</div><div class="tf-col-body" id="tfGroupList"></div></div>
          <div class="tf-col tf-col-windows"><div class="tf-col-title">窗口</div><div class="tf-col-body" id="tfWindowList"></div></div>
          <div class="tf-col tf-col-tabs"><div class="tf-col-title" id="tfTabsTitle">标签页</div><div class="tf-col-body" id="tfTabList"></div></div>
        </div>
      </div>`;
    document.body.appendChild(root);

    const search = root.querySelector('.tf-search');
    const groupListEl = root.querySelector('#tfGroupList');
    const windowListEl = root.querySelector('#tfWindowList');
    const tabListEl = root.querySelector('#tfTabList');
    const tabsTitleEl = root.querySelector('#tfTabsTitle');
    root.addEventListener('click', e => { if (e.target === root) closeSw(); });

    function getVisibleTabs() {
      const q = search.value.toLowerCase();
      let tabs = [];
      if (selGroupId !== null) {
        windows.forEach(w => (w.tabs||[]).forEach(t => { if (t.groupId === selGroupId) tabs.push(t); }));
      } else {
        const win = windows[selWinIdx];
        if (win) tabs = [...(win.tabs||[])];
      }
      if (q) tabs = tabs.filter(t => (t.title||'').toLowerCase().includes(q) || (t.url||'').toLowerCase().includes(q));
      return tabs;
    }

    function renderGroups() {
      groupListEl.innerHTML = '';
      if (!tabGroups.length) { groupListEl.innerHTML = '<div class="tf-col-empty">无标签组</div>'; return; }
      tabGroups.forEach((g, i) => {
        const color = GROUP_COLORS[g.color] || GROUP_COLORS.grey;
        const title = (g.title && g.title.trim()) ? g.title : `组 ${i+1}`;
        let count = 0;
        windows.forEach(w => (w.tabs||[]).forEach(t => { if (t.groupId === g.id) count++; }));
        if (!count) return;
        const item = document.createElement('div');
        item.className = 'tf-group-item' + (selGroupId === g.id ? ' active' : '');
        item.innerHTML = `<span class="tf-group-dot" style="background:${color}"></span><span class="tf-group-name">${esc(title)}</span><span class="tf-group-count">${count}</span>`;
        item.addEventListener('click', () => { selGroupId = selGroupId === g.id ? null : g.id; selTabIdx = 0; renderAll(); });
        item.addEventListener('dragover', e => { e.preventDefault(); item.classList.add('tf-drop-target'); });
        item.addEventListener('dragleave', () => item.classList.remove('tf-drop-target'));
        item.addEventListener('drop', e => { e.preventDefault(); item.classList.remove('tf-drop-target'); if (dragTabId) { msg({action:'moveTabToGroup',tabId:dragTabId,groupId:g.id}); setTimeout(closeSw,300); } });
        groupListEl.appendChild(item);
      });
    }

    function renderWindows() {
      windowListEl.innerHTML = '';
      windows.forEach((win, i) => {
        const item = document.createElement('div');
        item.className = 'tf-win-item' + (selGroupId === null && i === selWinIdx ? ' active' : '');
        item.innerHTML = `<div class="tf-win-item-icon">${win.focused ? '★' : '◇'}</div><div class="tf-win-item-info"><span class="tf-win-item-name">窗口 ${i+1}${win.focused?' (当前)':''}</span><span class="tf-win-item-count">${(win.tabs||[]).length} 个标签</span></div>`;
        item.addEventListener('click', () => { selGroupId = null; selWinIdx = i; selTabIdx = 0; renderAll(); });
        item.addEventListener('dragover', e => { e.preventDefault(); item.classList.add('tf-drop-target'); });
        item.addEventListener('dragleave', () => item.classList.remove('tf-drop-target'));
        item.addEventListener('drop', e => { e.preventDefault(); item.classList.remove('tf-drop-target'); if (dragTabId && dragSrcWinId !== win.id) { msg({action:'moveTab',tabId:dragTabId,windowId:win.id,index:-1}); setTimeout(closeSw,300); } });
        windowListEl.appendChild(item);
      });
    }

    function renderTabs() {
      const tabs = getVisibleTabs();
      tabListEl.innerHTML = '';
      if (selGroupId !== null) { const g = tabGroups.find(g => g.id === selGroupId); tabsTitleEl.textContent = g ? (g.title || '标签组') : '标签组'; }
      else { const win = windows[selWinIdx]; tabsTitleEl.textContent = win ? `窗口 ${selWinIdx+1}${win.focused?' (当前)':''}` : '标签页'; }
      if (!tabs.length) { tabListEl.innerHTML = '<div class="tf-col-empty">没有匹配的标签页</div>'; return; }
      if (selTabIdx >= tabs.length) selTabIdx = tabs.length - 1;
      tabs.forEach((tab, i) => {
        let domain = ''; try { domain = new URL(tab.url).hostname; } catch(e) {}
        const fav = getFav(tab);
        const item = document.createElement('div');
        item.className = 'tf-tab-item' + (i === selTabIdx ? ' selected' : '') + (tab.active ? ' is-active' : '');
        item.dataset.idx = i; item.draggable = true;
        item.innerHTML = `<img class="tf-tab-fav" src="${fav}" onerror="this.style.display='none'"/><div class="tf-tab-info"><div class="tf-tab-name">${esc((tab.title||'').substring(0,60))}</div><div class="tf-tab-url">${esc(domain)}</div></div>${tab.active?'<span class="tf-tab-active-badge">活跃</span>':''}<button class="tf-tab-close">&times;</button>`;
        item.addEventListener('dragstart', e => { dragTabId = tab.id; dragSrcWinId = tab.windowId; e.dataTransfer.setData('text/plain',JSON.stringify({tabId:tab.id})); item.classList.add('tf-dragging'); });
        item.addEventListener('dragend', () => { item.classList.remove('tf-dragging'); dragTabId = null; dragSrcWinId = null; });
        item.addEventListener('dragover', e => { e.preventDefault(); item.classList.add('tf-drop-target'); });
        item.addEventListener('dragleave', () => item.classList.remove('tf-drop-target'));
        item.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); item.classList.remove('tf-drop-target'); if (dragTabId && dragTabId !== tab.id) { msg({action:'moveTab',tabId:dragTabId,windowId:tab.windowId,index:tab.index}); setTimeout(closeSw,300); } });
        item.addEventListener('click', e => {
          if (e.target.closest('.tf-tab-close')) { e.stopPropagation(); msg({action:'closeTab',tabId:tab.id}); item.classList.add('tf-removing'); setTimeout(()=>item.remove(),200); return; }
          msg({action:'switchToTab',tabId:tab.id,windowId:tab.windowId}); closeSw();
        });
        tabListEl.appendChild(item);
      });
    }

    function renderAll() { renderGroups(); renderWindows(); renderTabs(); }

    function updSel() {
      tabListEl.querySelectorAll('.tf-tab-item').forEach(el => {
        const i = +el.dataset.idx;
        el.classList.toggle('selected', i === selTabIdx);
        if (i === selTabIdx) el.scrollIntoView({block:'nearest',behavior:'smooth'});
      });
    }

    function closeSw() {
      root.classList.add('closing');
      msg({action:'closeSwitcher'});
      setTimeout(() => root.remove(), 250);
      document.removeEventListener('keydown', onKD, true);
      document.removeEventListener('keyup', onKU, true);
    }

    function onKD(e) {
      if (e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSw();return}
      const tabs = getVisibleTabs();
      if (e.key==='ArrowDown'||(e.key==='Tab'&&!e.shiftKey)){e.preventDefault();e.stopPropagation();if(tabs.length){selTabIdx=(selTabIdx+1)%tabs.length;updSel()}return}
      if (e.key==='ArrowUp'||(e.key==='Tab'&&e.shiftKey)){e.preventDefault();e.stopPropagation();if(tabs.length){selTabIdx=(selTabIdx-1+tabs.length)%tabs.length;updSel()}return}
      if (e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();if(selGroupId!==null){selGroupId=null}else{selWinIdx=(selWinIdx+1)%windows.length}selTabIdx=0;renderAll();return}
      if (e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();if(selGroupId!==null){selGroupId=null}else{selWinIdx=(selWinIdx-1+windows.length)%windows.length}selTabIdx=0;renderAll();return}
      if (e.key==='Enter'){e.preventDefault();e.stopPropagation();const tab=tabs[selTabIdx];if(tab){msg({action:'switchToTab',tabId:tab.id,windowId:tab.windowId});closeSw()}return}
      if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key>='1'&&e.key<='9'&&document.activeElement!==search){const tab=tabs[+e.key-1];if(tab){msg({action:'switchToTab',tabId:tab.id,windowId:tab.windowId});closeSw()}}
    }
    function onKU(e) { if (e.key==='Alt'&&altDown&&altRelease) closeSw(); }

    document.addEventListener('keydown', onKD, true);
    document.addEventListener('keyup', onKU, true);
    search.addEventListener('focus', () => { altDown = false; });
    search.addEventListener('blur', () => { altDown = true; });
    search.addEventListener('input', () => { selTabIdx = 0; renderTabs(); });

    renderAll();
    setTimeout(() => search.focus(), 50);
  }
});
