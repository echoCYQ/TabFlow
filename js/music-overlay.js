window.__tabflowMusic = function() {
  if (document.getElementById('tabflow-music-root')) {
    const root = document.getElementById('tabflow-music-root');
    root.classList.add('closing');
    if (window.__tfMusicAudio) { window.__tfMusicAudio.pause(); }
    setTimeout(() => root.remove(), 200);
    return;
  }

  function msg(d) { return new Promise(r => chrome.runtime.sendMessage(d, r)); }
  let audio = null;
  let currentPlaylist = [];
  let currentIndex = -1;
  let playlists = [];
  let loginFrame = null;
  let loginCheckTimer = null;

  const root = document.createElement('div');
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
            <div class="tf-music-avatar"></div>
            <span class="tf-music-username" id="musicUsername">未登录</span>
          </div>
          <button class="tf-music-login-btn" id="musicLoginBtn" style="display:none">登录网易云</button>
          <div class="tf-music-playlist-list" id="musicPlaylistList"></div>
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

  root.querySelector('.tf-music-close').onclick = () => {
    root.classList.add('closing');
    if (audio) audio.pause();
    setTimeout(() => root.remove(), 200);
  };
  root.onclick = e => { if (e.target === root) { root.querySelector('.tf-music-close').click(); } };

  function fmtTime(s) { if (!s || isNaN(s)) return '0:00'; const m = Math.floor(s/60); const sec = Math.floor(s%60); return m+':'+String(sec).padStart(2,'0'); }

  async function checkLogin() {
    const userEl = root.querySelector('#musicUsername');
    const loginBtn = root.querySelector('#musicLoginBtn');
    const listEl = root.querySelector('#musicPlaylistList');
    userEl.textContent = '检查登录状态...';
    listEl.innerHTML = '<div class="tf-music-loading">检查登录状态...</div>';
    try {
      const res = await msg({ action: 'neteaseLoginStatus' });
      if (res?.loggedIn) {
        loginBtn.style.display = 'none';
        const name = res.profile?.userName || res.profile?.nickname || '网易云用户';
        userEl.textContent = name;
        if (res.profile?.userId) loadPlaylists(res.profile.userId);
        else if (res.profile?.account?.id) loadPlaylists(res.profile.account.id);
        else { listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.4);font-size:.78rem">获取用户ID失败，请重新登录</div>'; loginBtn.style.display = 'block'; }
        return true;
      } else {
        userEl.textContent = '未登录';
        loginBtn.style.display = 'block';
        loginBtn.textContent = '登录网易云';
        listEl.innerHTML = '<div style="padding:30px 20px;text-align:center;color:rgba(255,255,255,.4);font-size:.82rem;line-height:1.6">请先登录网易云账号<br/>点击下方「登录网易云」按钮</div>';
        return false;
      }
    } catch(e) {
      userEl.textContent = '检查失败';
      loginBtn.style.display = 'block';
      listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3);font-size:.78rem">网络错误: ' + (e.message||'') + '</div>';
      return false;
    }
  }

  root.querySelector('#musicLoginBtn').onclick = () => {
    if (loginFrame) { loginFrame.remove(); loginFrame = null; if (loginCheckTimer) clearInterval(loginCheckTimer); return; }
    loginFrame = document.createElement('iframe');
    loginFrame.className = 'tf-music-login-iframe';
    loginFrame.src = 'https://music.163.com/#/login';
    root.appendChild(loginFrame);
    root.querySelector('#musicLoginBtn').textContent = '取消登录';
    loginCheckTimer = setInterval(async () => {
      const res = await msg({ action: 'neteaseLoginStatus' });
      if (res?.loggedIn) {
        clearInterval(loginCheckTimer);
        loginCheckTimer = null;
        if (loginFrame) { loginFrame.remove(); loginFrame = null; }
        root.querySelector('#musicLoginBtn').style.display = 'none';
        root.querySelector('#musicLoginBtn').textContent = '登录网易云';
        const name = res.profile?.userName || res.profile?.nickname || '网易云用户';
        root.querySelector('#musicUsername').textContent = name;
        if (res.profile?.userId) loadPlaylists(res.profile.userId);
      }
    }, 2000);
  };

  async function loadPlaylists(uid) {
    const res = await msg({ action: 'neteaseUserPlaylists', uid });
    playlists = res?.data || [];
    const listEl = root.querySelector('#musicPlaylistList');
    if (!playlists.length) { listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3);font-size:.78rem">没有歌单</div>'; return; }
    listEl.innerHTML = '';
    playlists.forEach((pl, i) => {
      const item = document.createElement('div');
      item.className = 'tf-music-playlist-item';
      item.style.animationDelay = (i*0.03)+'s';
      item.innerHTML = `
        <img class="tf-music-playlist-cover" src="${pl.coverImgUrl||pl.picUrl||''}" onerror="this.style.display='none'" />
        <div style="flex:1;min-width:0">
          <div class="tf-music-playlist-name">${(pl.name||'').replace(/</g,'&lt;')}</div>
          <div class="tf-music-playlist-count">${pl.trackCount||0} 首</div>
        </div>`;
      item.onclick = () => {
        listEl.querySelectorAll('.tf-music-playlist-item').forEach(x => x.classList.remove('active'));
        item.classList.add('active');
        loadPlaylistDetail(pl.id);
      };
      listEl.appendChild(item);
    });
  }

  async function loadPlaylistDetail(id) {
    root.querySelector('#musicSongList').style.display = 'block';
    root.querySelector('#musicLyrics').style.display = 'none';
    const listEl = root.querySelector('#musicSongList');
    listEl.innerHTML = '<div class="tf-music-loading">加载中...</div>';
    const res = await msg({ action: 'neteasePlaylistDetail', id });
    const songs = res?.data?.tracks || [];
    if (!songs.length) { listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3)">没有歌曲</div>'; return; }
    currentPlaylist = songs;
    listEl.innerHTML = '';
    songs.forEach((song, i) => {
      const item = document.createElement('div');
      item.className = 'tf-music-song-item';
      item.innerHTML = `
        <span class="tf-music-song-idx">${i+1}</span>
        <span class="tf-music-song-title">${(song.name||'').replace(/</g,'&lt;')}</span>
        <span class="tf-music-song-dur">${fmtTime(song.dt/1000||0)}</span>`;
      item.onclick = () => playSong(i);
      listEl.appendChild(item);
    });
  }

  async function playSong(idx) {
    if (idx < 0 || idx >= currentPlaylist.length) return;
    currentIndex = idx;
    const song = currentPlaylist[idx];
    root.querySelector('#musicAlbum').style.display = 'flex';
    root.querySelector('#musicSongName').textContent = song.name || '';
    root.querySelector('#musicArtist').textContent = (song.ar||[]).map(a=>a.name).join(', ');
    const cover = root.querySelector('#musicCover');
    if (song.al?.picUrl) { cover.src = song.al.picUrl; cover.style.display = 'block'; } else { cover.style.display = 'none'; }
    root.querySelectorAll('.tf-music-song-item').forEach((el,i) => el.classList.toggle('playing', i===idx));
    root.querySelectorAll('.tf-music-song-item').forEach((el,i) => { if(i===idx) el.scrollIntoView({block:'nearest'}); });

    const urlRes = await msg({ action: 'neteaseSongUrl', id: song.id });
    if (!urlRes?.url) { root.querySelector('#musicLyrics').innerHTML = '<div class="tf-music-lyric-empty">无法获取播放地址</div>'; return; }

    if (audio) audio.pause();
    audio = new Audio(urlRes.url);
    window.__tfMusicAudio = audio;
    audio.volume = 0.8;
    const playBtn = root.querySelector('#musicPlay');
    playBtn.textContent = '⏸';

    audio.ontimeupdate = () => {
      const pct = audio.duration ? (audio.currentTime / audio.duration * 100) : 0;
      root.querySelector('#musicProgressFill').style.width = pct+'%';
      root.querySelector('#musicCurTime').textContent = fmtTime(audio.currentTime);
      root.querySelector('#musicDurTime').textContent = fmtTime(audio.duration);
      updateLyrics();
    };
    audio.onended = () => playNext();
    audio.onplay = () => {
      playBtn.textContent = '⏸';
      root.querySelector('#musicCover').classList.add('playing');
    };
    audio.onpause = () => {
      playBtn.textContent = '▶';
      root.querySelector('#musicCover').classList.remove('playing');
    };
    audio.play().catch(e => console.error('play failed:', e));

    // Load lyrics
    const lyricRes = await msg({ action: 'neteaseSongLyric', id: song.id });
    if (lyricRes?.lyric) parseLyrics(lyricRes.lyric);
    else root.querySelector('#musicLyrics').innerHTML = '<div class="tf-music-lyric-empty">无歌词</div>';
    root.querySelector('#musicLyrics').style.display = 'block';
    root.querySelector('#musicSongList').style.display = 'none';
  }

  let parsedLyrics = [];
  function parseLyrics(lrcText) {
    parsedLyrics = [];
    const lines = lrcText.split('\n');
    lines.forEach(line => {
      const m = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/);
      if (m) parsedLyrics.push({ time: +m[1]*60 + +m[2] + +('0.'+m[3]), text: m[4].trim() });
    });
    parsedLyrics.sort((a,b) => a.time - b.time);
    const el = root.querySelector('#musicLyrics');
    el.innerHTML = parsedLyrics.length ? parsedLyrics.map((l,i) => `<div class="tf-music-lyric-line" data-idx="${i}">${l.text||'...'}</div>`).join('') : '<div class="tf-music-lyric-empty">无歌词</div>';
  }

  function updateLyrics() {
    if (!parsedLyrics.length || !audio) return;
    let idx = -1;
    for (let i = 0; i < parsedLyrics.length; i++) {
      if (parsedLyrics[i].time <= audio.currentTime) idx = i; else break;
    }
    const el = root.querySelector('#musicLyrics');
    el.querySelectorAll('.tf-music-lyric-line').forEach((line,i) => line.classList.toggle('active', i===idx));
    if (idx >= 0) {
      const activeEl = el.querySelector(`[data-idx="${idx}"]`);
      if (activeEl) activeEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  function playNext() { if (currentIndex < currentPlaylist.length - 1) playSong(currentIndex + 1); }
  function playPrev() { if (currentIndex > 0) playSong(currentIndex - 1); }

  root.querySelector('#musicPlay').onclick = () => { if (audio) { audio.paused ? audio.play() : audio.pause(); } };
  root.querySelector('#musicNext').onclick = playNext;
  root.querySelector('#musicPrev').onclick = playPrev;

  root.querySelector('#musicProgressBar').onclick = e => {
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = audio.duration * pct;
  };

  root.querySelector('#musicVolumeBar').onclick = e => {
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.volume = pct;
    root.querySelector('#musicVolumeFill').style.width = (pct*100)+'%';
  };

  async function searchSongs() {
    const kw = root.querySelector('#musicSearchInput').value.trim();
    if (!kw) return;
    root.querySelector('#musicSongList').style.display = 'block';
    root.querySelector('#musicLyrics').style.display = 'none';
    const listEl = root.querySelector('#musicSongList');
    listEl.innerHTML = '<div class="tf-music-loading">搜索中...</div>';
    const res = await msg({ action: 'neteaseSearch', keyword: kw });
    const songs = res?.data || [];
    if (!songs.length) { listEl.innerHTML = '<div style="padding:20px;text-align:center;color:rgba(255,255,255,.3)">没有结果</div>'; return; }
    currentPlaylist = songs.map(s => ({ id: s.id, name: s.name, ar: [{name:s.artists?.[0]?.name||''}], al: {picUrl: s.album?.picUrl||''}, dt: (s.duration||0)*1000 }));
    listEl.innerHTML = '';
    songs.forEach((song, i) => {
      const item = document.createElement('div');
      item.className = 'tf-music-song-item';
      item.innerHTML = `
        <span class="tf-music-song-idx">${i+1}</span>
        <span class="tf-music-song-title">${(song.name||'').replace(/</g,'&lt;')}</span>
        <span class="tf-music-song-dur">${fmtTime((song.duration||0)/1000)}</span>`;
      item.onclick = () => playSong(i);
      listEl.appendChild(item);
    });
  }
  root.querySelector('#musicSearchBtn').onclick = searchSongs;
  root.querySelector('#musicSearchInput').addEventListener('keydown', e => { if (e.key==='Enter') searchSongs(); });

  checkLogin();
};
