var audioPlayer = null, currentTrack = 0, isPlaying = false;
var triedTracks = {};

function initMusic() {
  audioPlayer = document.getElementById('bgMusic');
  var playBtn = document.getElementById('musicPlay'), prevBtn = document.getElementById('musicPrev');
  var nextBtn = document.getElementById('musicNext'), volSlider = document.getElementById('musicVolume');
  var trackName = document.getElementById('musicTrack'), trackInfo = document.getElementById('musicInfo');
  var playIcon = document.getElementById('musicPlayIcon');
  var progressBar = document.getElementById('musicProgress');
  var timeDisplay = document.getElementById('musicTime');

  // 从 API 自动读取 Music 文件夹里的 mp3 文件，无需改代码
  var playlist = MUSIC_PLAYLIST;
  fetch('/api/music/list').then(function(r){return r.json();}).then(function(res){
    if (res.code === 200 && res.data && res.data.length > 0) {
      playlist = res.data.map(function(s){ return { name: s.name, artist: '', src: s.src }; });
      audioPlayer.src = playlist[0].src; audioPlayer.load(); updUI();
    }
  }).catch(function(){});
  function getList() { return playlist; }
  function getTrack(idx) { return getList()[idx % getList().length]; }

  function updUI() {
    var t = getTrack(currentTrack);
    trackName.textContent = t.name; trackInfo.textContent = t.artist;
    if (playIcon) playIcon.textContent = isPlaying ? '| |' : '▶';
  }

  function fmtTime(s) {
    var m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return m + ':' + String(sec).padStart(2, '0');
  }

  function updProgress() {
    if (progressBar && audioPlayer.duration) {
      var pct = (audioPlayer.currentTime / audioPlayer.duration) * 100;
      progressBar.style.width = pct + '%';
      if (timeDisplay) timeDisplay.textContent = fmtTime(audioPlayer.currentTime) + ' / ' + fmtTime(audioPlayer.duration);
    }
  }

  audioPlayer.addEventListener('timeupdate', updProgress);
  audioPlayer.addEventListener('loadedmetadata', function() {
    if (timeDisplay) timeDisplay.textContent = '0:00 / ' + fmtTime(audioPlayer.duration);
  });

  // 点击进度条跳转
  var progressWrap = document.getElementById('musicProgressWrap');
  if (progressWrap) {
    progressWrap.addEventListener('click', function(e) {
      if (!audioPlayer.duration) return;
      var rect = progressWrap.getBoundingClientRect();
      var pct = (e.clientX - rect.left) / rect.width;
      audioPlayer.currentTime = pct * audioPlayer.duration;
      updProgress();
    });
  }

  function loadAndPlay(idx) {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    currentTrack = idx;
    audioPlayer.src = MUSIC_PLAYLIST[idx].src;
    audioPlayer.load();
    updUI();
    if (progressBar) progressBar.style.width = '0%';
    var p = audioPlayer.play();
    if (p) {
      p.then(function() { isPlaying = true; updUI(); })
       .catch(function() { isPlaying = false; updUI(); });
    }
  }

  function load(idx) {
    currentTrack = idx;
    audioPlayer.src = MUSIC_PLAYLIST[idx].src;
    audioPlayer.load();
    updUI();
    if (progressBar) progressBar.style.width = '0%';
  }

  playBtn.addEventListener('click', function() {
    if (isPlaying) {
      audioPlayer.pause();
      isPlaying = false;
      updUI();
    } else {
      if (!audioPlayer.src || audioPlayer.src === window.location.href) load(currentTrack);
      var p = audioPlayer.play();
      if (p) {
        p.then(function() { isPlaying = true; updUI(); })
         .catch(function() { isPlaying = false; updUI(); });
      }
    }
  });

  prevBtn.addEventListener('click', function() {
    loadAndPlay((currentTrack - 1 + getList().length) % getList().length);
  });

  nextBtn.addEventListener('click', function() {
    loadAndPlay((currentTrack + 1) % getList().length);
  });

  volSlider.addEventListener('input', function() {
    audioPlayer.volume = volSlider.value / 100;
  });

  audioPlayer.addEventListener('ended', function() {
    loadAndPlay((currentTrack + 1) % getList().length);
  });

  audioPlayer.addEventListener('error', function() {
    isPlaying = false;
    triedTracks[currentTrack] = true;
    var allFailed = Object.keys(triedTracks).length >= getList().length;
    if (!allFailed) {
      var nextIdx = (currentTrack + 1) % getList().length;
      var attempts = 0;
      while (triedTracks[nextIdx] && attempts < getList().length) {
        nextIdx = (nextIdx + 1) % getList().length;
        attempts++;
      }
      loadAndPlay(nextIdx);
    } else {
      trackName.textContent = '无法播放';
      trackInfo.textContent = '请检查音乐文件';
      updUI();
    }
  });

  audioPlayer.volume = 0.3;
  volSlider.value = 30;
  load(0);
}
