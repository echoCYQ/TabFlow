window.__tabflowMusic = function() {
  // If called from music.html (standalone page), the DOM already exists
  let root = document.getElementById('tabflow-music-root');
  let standalone = false;
  if (root && root.querySelector('.tf-music-panel')) {
    standalone = true; // Page already has the full UI
  } else if (root) {
    root.remove(); // Toggle off (injected mode)
    return;
  } else {
    // Injected mode — build the full overlay
    root = document.createElement('div');
    root.id = 'tabflow-music-root';
    root.innerHTML = `
      <div class="tf-music-panel">
        <div class="tf-music-header">
          <span class="tf-music-title">🎵 网易云音乐</span>
          <button class="tf-music-close">&times;</button>
        </div>
        <div class="tf-music-body">
          <div class="tf-music-left">
            <div class="tf-music-user" id="musicUser">
              <div class="tf-music-avatar">🎵</div>
              <span class="tf-music-username" id="musicUsername">未登录</span>
            </div>
            <button class="tf-music-login-btn" id="musicLoginBtn" style="display:none">登录网易云</button>
            <div class="tf-music-playlist-list" id="musicPlaylistList">
              <div class="tf-music-loading">加载中...</div>
            </div>
          </div>
          <div class="tf-music-center">
            <div class="tf-music-album" id="musicAlbum" style="display:none">
              <img class="tf-music-cover" id="musicCover" src="" />
              <div class="tf-music-song-info">
                <div class="tf-music-song-name" id="musicSongName"></div>
                <div class="tf-music-artist" id="musicArtist"></div>
              </div>
            </div>
            <div class="tf-music-lyrics" id="musicLyrics">
              <div class="tf-music-lyric-empty">选择歌曲开始播放</div>
            </div>
            <div class="tf-music-song-list" id="musicSongList" style="display:none"></div>
            <div class="tf-music-search-bar">
              <input class="tf-music-search-input" id="musicSearchInput" placeholder="搜索歌曲..." />
              <button class="tf-music-search-btn" id="musicSearchBtn">搜索</button>
            </div>
          </div>
        </div>
        <div class="tf-music-controls">
          <button class="tf-music-btn" id="musicPrev">⏮</button>
          <button class="tf-music-btn play" id="musicPlay">▶</button>
          <button class="tf-music-btn" id="musicNext">⏭</button>
          <div class="tf-music-progress">
            <span class="tf-music-time" id="musicCurTime">0:00</span>
            <div class="tf-music-progress-bar" id="musicProgressBar">
              <div class="tf-music-progress-fill" id="musicProgressFill"></div>
            </div>
            <span class="tf-music-time" id="musicDurTime">0:00</span>
          </div>
          <div class="tf-music-volume">
            <span style="font-size:12px">🔊</span>
            <div class="tf-music-volume-bar" id="musicVolumeBar">
              <div class="tf-music-volume-fill" id="musicVolumeFill"></div>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(root);
  }

  function msg(d) { return new Promise(r => chrome.runtime.sendMessage(d, r)); }
  let audio = null;
  let currentPlaylist = [];
  let currentIndex = -1;
  let parsedLyrics = [];
  let loginFrame = null;
  let loginCheckTimer = null;

  const $ = id => root.querySelector('#' + id);

  function fmtTime(s) { if(!s||isNaN(s))return '0:00'; const m=Math.floor(s/60),sec=Math.floor(s%60); return m+':'+String(sec).padStart(2,'0'); }

  // Fix image URLs — netease uses http://, convert to https://
  function fixImgUrl(url) {
    if (!url) return '';
    return url.replace(/^http:\/\//, 'https://');
  }

  function esc(s) { const d=document.createElement('div'); d.textContent=s||''; return d.innerHTML; }

  $('musicClose')?.addEventListener('click', () => {
    if (audio) audio.pause();
    if (standalone) { window.close(); }
    else { root.classList.add('closing'); setTimeout(()=>root.remove(),200); }
  });
  if (!standalone) {
    root.addEventListener('click', e => { if (e.target === root) $('musicClose')?.click(); });
  }

  async function checkLogin() {
    const userEl = $('musicUsername');
    const loginBtn = $('musicLoginBtn');
    const listEl = $('musicPlaylistList');
    userEl.textContent = '检查登录状态...';
    listEl.innerHTML = '<div class="tf-music-loading">检查登录状态...</div>';
    try {
      const res = await msg({ action:'neteaseLoginStatus' });
      if (res?.loggedIn) {
        loginBtn.style.display = 'none';
        const name = res.profile?.userName || res.profile?.nickname || '网易云用户';
        userEl.textContent = name;
        const uid = res.profile?.userId || res.profile?.account?.id;
        if (uid) loadPlaylists(uid);
        else { listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.4);font-size:.78rem">获取用户ID失败</div>'; loginBtn.style.display='block'; }
      } else {
        userEl.textContent = '未登录';
        loginBtn.style.display = 'block';
        loginBtn.textContent = '登录网易云';
        listEl.innerHTML = '<div style="padding:30px 20px;text-align:center;color:rgba(255,255,255,.4);font-size:.82rem;line-height:1.6">请先登录网易云账号<br/>点击下方「登录网易云」按钮</div>';
      }
    } catch(e) {
      userEl.textContent = '检查失败';
      loginBtn.style.display = 'block';
      listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3);font-size:.78rem">错误: '+esc(e.message||'')+'</div>';
    }
  }

  $('musicLoginBtn').onclick = () => {
    if (loginFrame) { loginFrame.remove(); loginFrame=null; if(loginCheckTimer)clearInterval(loginCheckTimer); $('musicLoginBtn').textContent='登录网易云'; return; }
    // For standalone page, open login in new tab
    if (standalone) {
      chrome.tabs.create({ url: 'https://music.163.com/#/login' });
      $('musicLoginBtn').textContent = '已打开登录页，登录后点此刷新';
      loginCheckTimer = setInterval(async () => {
        const res = await msg({ action:'neteaseLoginStatus' });
        if (res?.loggedIn) {
          clearInterval(loginCheckTimer); loginCheckTimer=null;
          $('musicLoginBtn').style.display='none';
          $('musicLoginBtn').textContent='登录网易云';
          const name = res.profile?.userName||res.profile?.nickname||'网易云用户';
          $('musicUsername').textContent = name;
          const uid = res.profile?.userId||res.profile?.account?.id;
          if (uid) loadPlaylists(uid);
        }
      }, 3000);
      return;
    }
    // Injected mode — use iframe
    loginFrame = document.createElement('iframe');
    loginFrame.className = 'tf-music-login-iframe';
    loginFrame.src = 'https://music.163.com/#/login';
    root.appendChild(loginFrame);
    $('musicLoginBtn').textContent = '取消登录';
    loginCheckTimer = setInterval(async () => {
      const res = await msg({ action:'neteaseLoginStatus' });
      if (res?.loggedIn) {
        clearInterval(loginCheckTimer); loginCheckTimer=null;
        if (loginFrame) { loginFrame.remove(); loginFrame=null; }
        $('musicLoginBtn').style.display='none';
        $('musicLoginBtn').textContent='登录网易云';
        const name = res.profile?.userName||res.profile?.nickname||'网易云用户';
        $('musicUsername').textContent = name;
        const uid = res.profile?.userId||res.profile?.account?.id;
        if (uid) loadPlaylists(uid);
      }
    }, 2000);
  };

  async function loadPlaylists(uid) {
    const res = await msg({ action:'neteaseUserPlaylists', uid });
    const playlists = res?.data || [];
    const listEl = $('musicPlaylistList');
    if (!playlists.length) { listEl.innerHTML='<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3);font-size:.78rem">没有歌单</div>'; return; }
    listEl.innerHTML = '';
    playlists.forEach((pl,i) => {
      const item = document.createElement('div');
      item.className = 'tf-music-playlist-item';
      item.style.animationDelay = (i*0.03)+'s';
      const cover = document.createElement('img');
      cover.className = 'tf-music-playlist-cover';
      cover.src = fixImgUrl(pl.coverImgUrl||pl.picUrl||'');
      cover.onerror = function() { this.style.display='none'; };
      const info = document.createElement('div');
      info.style.cssText = 'flex:1;min-width:0';
      info.innerHTML = `<div class="tf-music-playlist-name">${esc(pl.name||'')}</div><div class="tf-music-playlist-count">${pl.trackCount||0} 首</div>`;
      item.appendChild(cover);
      item.appendChild(info);
      item.onclick = () => {
        listEl.querySelectorAll('.tf-music-playlist-item').forEach(x => x.classList.remove('active'));
        item.classList.add('active');
        loadPlaylistDetail(pl.id);
      };
      listEl.appendChild(item);
    });
  }

  async function loadPlaylistDetail(id) {
    $('musicSongList').style.display='block';
    $('musicLyrics').style.display='none';
    const listEl = $('musicSongList');
    listEl.innerHTML = '<div class="tf-music-loading">加载中...</div>';
    const res = await msg({ action:'neteasePlaylistDetail', id });
    const songs = res?.data?.tracks || [];
    if (!songs.length) { listEl.innerHTML='<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3)">没有歌曲</div>'; return; }
    currentPlaylist = songs;
    listEl.innerHTML = '';
    songs.forEach((song,i) => {
      const item = document.createElement('div');
      item.className = 'tf-music-song-item';
      item.innerHTML = `<span class="tf-music-song-idx">${i+1}</span><span class="tf-music-song-title">${esc(song.name||'')}</span><span class="tf-music-song-dur">${fmtTime((song.dt||0)/1000)}</span>`;
      item.onclick = () => playSong(i);
      listEl.appendChild(item);
    });
  }

  async function playSong(idx) {
    if (idx<0||idx>=currentPlaylist.length) return;
    currentIndex = idx;
    const song = currentPlaylist[idx];
    $('musicAlbum').style.display='flex';
    $('musicSongName').textContent = song.name||'';
    $('musicArtist').textContent = (song.ar||[]).map(a=>a.name).join(', ');
    const cover = $('musicCover');
    const picUrl = fixImgUrl(song.al?.picUrl || song.album?.picUrl || '');
    if (picUrl) { cover.src = picUrl; cover.style.display='block'; } else { cover.style.display='none'; }
    root.querySelectorAll('.tf-music-song-item').forEach((el,i) => {
      el.classList.toggle('playing', i===idx);
      if (i===idx) el.scrollIntoView({block:'nearest'});
    });

    const urlRes = await msg({ action:'neteaseSongUrl', id: song.id });
    if (!urlRes?.url) {
      $('musicLyrics').innerHTML = '<div class="tf-music-lyric-empty">无法获取播放地址（可能需要VIP）</div>';
      $('musicLyrics').style.display='block';
      $('musicSongList').style.display='none';
      return;
    }

    if (audio) audio.pause();
    audio = new Audio(urlRes.url);
    audio.volume = 0.8;
    const playBtn = $('musicPlay');
    playBtn.textContent = '⏸';

    audio.ontimeupdate = () => {
      const pct = audio.duration ? (audio.currentTime/audio.duration*100) : 0;
      $('musicProgressFill').style.width = pct+'%';
      $('musicCurTime').textContent = fmtTime(audio.currentTime);
      $('musicDurTime').textContent = fmtTime(audio.duration);
      updateLyrics();
    };
    audio.onended = () => playNext();
    audio.onplay = () => { playBtn.textContent='⏸'; $('musicCover').classList.add('playing'); };
    audio.onpause = () => { playBtn.textContent='▶'; $('musicCover').classList.remove('playing'); };
    audio.play().catch(e => console.error('play failed:', e));

    const lyricRes = await msg({ action:'neteaseSongLyric', id: song.id });
    if (lyricRes?.lyric) parseLyrics(lyricRes.lyric);
    else $('musicLyrics').innerHTML = '<div class="tf-music-lyric-empty">无歌词</div>';
    $('musicLyrics').style.display='block';
    $('musicSongList').style.display='none';
  }

  function parseLyrics(lrcText) {
    parsedLyrics = [];
    lrcText.split('\n').forEach(line => {
      const m = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/);
      if (m) parsedLyrics.push({ time: +m[1]*60 + +m[2] + +('0.'+m[3]), text: m[4].trim() });
    });
    parsedLyrics.sort((a,b) => a.time - b.time);
    const el = $('musicLyrics');
    el.innerHTML = parsedLyrics.length ? parsedLyrics.map((l,i) => `<div class="tf-music-lyric-line" data-idx="${i}">${esc(l.text||'...')}</div>`).join('') : '<div class="tf-music-lyric-empty">无歌词</div>';
  }

  function updateLyrics() {
    if (!parsedLyrics.length || !audio) return;
    let idx = -1;
    for (let i=0; i<parsedLyrics.length; i++) { if (parsedLyrics[i].time <= audio.currentTime) idx=i; else break; }
    const el = $('musicLyrics');
    el.querySelectorAll('.tf-music-lyric-line').forEach((line,i) => line.classList.toggle('active', i===idx));
    if (idx>=0) { const active=el.querySelector(`[data-idx="${idx}"]`); if(active) active.scrollIntoView({block:'center',behavior:'smooth'}); }
  }

  function playNext() { if (currentIndex < currentPlaylist.length-1) playSong(currentIndex+1); }
  function playPrev() { if (currentIndex > 0) playSong(currentIndex-1); }

  $('musicPlay').onclick = () => { if (audio) { audio.paused ? audio.play() : audio.pause(); } };
  $('musicNext').onclick = playNext;
  $('musicPrev').onclick = playPrev;
  $('musicProgressBar').onclick = e => { if(!audio||!audio.duration)return; const rect=e.currentTarget.getBoundingClientRect(); audio.currentTime=audio.duration*((e.clientX-rect.left)/rect.width); };
  $('musicVolumeBar').onclick = e => { if(!audio)return; const rect=e.currentTarget.getBoundingClientRect(); const pct=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)); audio.volume=pct; $('musicVolumeFill').style.width=(pct*100)+'%'; };

  async function searchSongs() {
    const kw = $('musicSearchInput').value.trim();
    if (!kw) return;
    $('musicSongList').style.display='block';
    $('musicLyrics').style.display='none';
    const listEl = $('musicSongList');
    listEl.innerHTML = '<div class="tf-music-loading">搜索中...</div>';
    const res = await msg({ action:'neteaseSearch', keyword: kw });
    const songs = res?.data || [];
    if (!songs.length) { listEl.innerHTML='<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3)">没有结果</div>'; return; }
    currentPlaylist = songs.map(s => ({ id:s.id, name:s.name, ar:[{name:s.artists?.[0]?.name||''}], al:{picUrl:fixImgUrl(s.album?.picUrl||'')}, dt:(s.duration||0)*1000 }));
    listEl.innerHTML = '';
    songs.forEach((song,i) => {
      const item = document.createElement('div');
      item.className = 'tf-music-song-item';
      item.innerHTML = `<span class="tf-music-song-idx">${i+1}</span><span class="tf-music-song-title">${esc(song.name||'')}</span><span class="tf-music-song-dur">${fmtTime((song.duration||0)/1000)}</span>`;
      item.onclick = () => playSong(i);
      listEl.appendChild(item);
    });
  }
  $('musicSearchBtn').onclick = searchSongs;
  $('musicSearchInput').addEventListener('keydown', e => { if(e.key==='Enter') searchSongs(); });

  checkLogin();
};
