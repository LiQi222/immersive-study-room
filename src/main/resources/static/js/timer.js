function FocusTimer() {
  this.seconds = 0;
  this.totalSeconds = 0;
  this.interval = null;
  this.running = false;
  this.onTick = null;
  this.onComplete = null;
}
FocusTimer.prototype.setTime = function(s) { if (!this.running) { this.seconds = s; this.totalSeconds = s; }};
FocusTimer.prototype.start = function() {
  if (this.running || this.seconds <= 0) return; this.running = true; var self = this;
  this.interval = setInterval(function() { self.seconds--;
    if (self.onTick) self.onTick(self.seconds, self.totalSeconds);
    if (self.seconds <= 0) { self.stop(); if (self.onComplete) self.onComplete(); }
  }, 1000);
};
FocusTimer.prototype.pause = function() { if (this.running) { clearInterval(this.interval); this.running = false; }};
FocusTimer.prototype.stop = function() { clearInterval(this.interval); this.running = false; };
FocusTimer.prototype.reset = function() { this.stop(); this.seconds = this.totalSeconds; if (this.onTick) this.onTick(this.seconds, this.totalSeconds); };
FocusTimer.prototype.formatTime = function(sec) {
  var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h > 0) return h + ':' + String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
  return String(m).padStart(2,'0') + ':' + String(s).padStart(2,'0');
};

function initTimer() {
  var timer = new FocusTimer();
  var display = document.getElementById('timerDisplay');
  var progressRing = document.getElementById('timerProgress');
  var startBtn = document.getElementById('timerStart');
  var pauseBtn = document.getElementById('timerPause');
  var resetBtn = document.getElementById('timerReset');
  var presetBtns = document.querySelectorAll('.timer-preset');
  var customH = document.getElementById('timerCustomH');
  var customM = document.getElementById('timerCustomM');
  var setCustom = document.getElementById('timerCustomSet');
  var circumference = 2 * Math.PI * 54;
  progressRing.style.strokeDasharray = circumference;
  progressRing.style.strokeDashoffset = '0';

  function upd(sec, total) {
    display.textContent = timer.formatTime(sec);
    progressRing.style.strokeDashoffset = circumference * (1 - (total > 0 ? sec / total : 0));
  }
  timer.onTick = upd;
  timer.onComplete = function() {
    showToast('专注时间结束，休息一下吧');
    var bgMusic = document.getElementById('bgMusic');
    if (bgMusic && !bgMusic.paused) { bgMusic.pause(); if (typeof isPlaying !== 'undefined') isPlaying = false; }
    var ding = document.getElementById('dingSound');
    if (ding) { ding.currentTime = 0; ding.play().catch(function(){}); }
  };

  presetBtns.forEach(function(b) {
    b.addEventListener('click', function() {
      presetBtns.forEach(function(x) { x.classList.remove('active'); });
      b.classList.add('active');
      var mins = parseInt(b.getAttribute('data-minutes'));
      timer.stop(); timer.setTime(mins * 60); timer.running = false;
      upd(timer.seconds, timer.totalSeconds);
      customH.value = ''; customM.value = '';
    });
  });

  setCustom.addEventListener('click', function() {
    var h = parseInt(customH.value) || 0, m = parseInt(customM.value) || 0;
    var total = h * 3600 + m * 60;
    if (total > 0 && total <= 28800) {
      presetBtns.forEach(function(x) { x.classList.remove('active'); });
      timer.stop(); timer.setTime(total); timer.running = false;
      upd(timer.seconds, timer.totalSeconds);
    }
  });

  startBtn.addEventListener('click', function() {
    if (!timer.running && timer.seconds > 0) { timer.start(); startBtn.style.display = 'none'; pauseBtn.style.display = 'flex'; }
  });
  pauseBtn.addEventListener('click', function() {
    timer.pause(); pauseBtn.style.display = 'none'; startBtn.style.display = 'flex';
  });
  resetBtn.addEventListener('click', function() {
    timer.reset(); pauseBtn.style.display = 'none'; startBtn.style.display = 'flex';
    upd(timer.seconds, timer.totalSeconds);
  });

  timer.setTime(30 * 60); upd(timer.seconds, timer.totalSeconds);
  document.querySelector('.timer-preset[data-minutes="30"]').classList.add('active');
  return timer;
}
