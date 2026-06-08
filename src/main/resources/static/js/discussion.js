var discussionPollTimer = null;
var lastDiscussionId = 0;

function initDiscussion() {
  var panel = document.getElementById('discussionPanel');
  var overlay = document.getElementById('discussionOverlay');
  var openBtn = document.getElementById('discussionBtn');
  var closeBtn = document.getElementById('discussionClose');
  var input = document.getElementById('discussionInput');
  var sendBtn = document.getElementById('discussionSend');
  var listEl = document.getElementById('discussionList');

  // 事件委托：处理"添加到我的备忘录"按钮
  listEl.addEventListener('click', function(e) {
    var btn = e.target;
    while (btn && btn !== listEl) {
      if (btn.classList && btn.classList.contains('disc-add-btn')) break;
      btn = btn.parentNode;
    }
    if (!btn || !btn.classList.contains('disc-add-btn')) return;
    window.addSharedMemo(decodeURIComponent(btn.getAttribute('data-title') || ''), decodeURIComponent(btn.getAttribute('data-content') || ''));
  });

  function openPanel() {
    panel.style.display = 'flex';
    overlay.style.display = 'block';
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(panel, { opacity: 0, scale: 0.92, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.3)' });
    loadDiscussions();
    discussionPollTimer = setInterval(loadDiscussions, 3000);
  }

  function closePanel() {
    clearInterval(discussionPollTimer);
    gsap.to(overlay, { opacity: 0, duration: 0.3, onComplete: function() { overlay.style.display = 'none'; }});
    gsap.to(panel, { opacity: 0, scale: 0.92, y: 20, duration: 0.3, onComplete: function() { panel.style.display = 'none'; }});
  }

  openBtn.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
  overlay.addEventListener('click', closePanel);

  async function loadDiscussions() {
    try {
      var res = await api('GET', '/discussions?limit=50');
      if (res.code === 200) {
        var list = res.data || [];
        list.reverse();
        var html = '';
        list.forEach(function(d) {
          if (d.type === 'share') {
            html += '<div class="disc-item share">' +
              '<div class="disc-meta"><span class="disc-user">' + escapeHtml(d.username) + '</span> 分享了备忘录</div>' +
              '<div class="disc-share-card">' +
                '<div class="disc-share-title">' + escapeHtml(d.memoTitle || '') + '</div>' +
                '<div class="disc-share-content">' + escapeHtml((d.memoContent || '').substring(0, 100)) + '</div>' +
                '<button class="glass-btn disc-add-btn" style="padding:4px 12px;font-size:11px;margin-top:6px;" data-title="' + encodeURIComponent(d.memoTitle || '') + '" data-content="' + encodeURIComponent(d.memoContent || '') + '">+ 添加到我的备忘录</button>' +
              '</div>' +
            '</div>';
          } else {
            html += '<div class="disc-item chat">' +
              '<span class="disc-user">' + escapeHtml(d.username) + '</span>' +
              '<span class="disc-text">' + escapeHtml(d.content) + '</span>' +
            '</div>';
          }
        });
        listEl.innerHTML = html || '<div style="text-align:center;color:var(--text-muted);padding:30px;">还没有消息，来打个招呼吧</div>';
        listEl.scrollTop = listEl.scrollHeight;
      }
    } catch(e) {}
  }

  async function sendMessage() {
    var text = input.value.trim();
    if (!text || !currentUser) return;
    try {
      await api('POST', '/discussions', {
        userId: currentUser.id,
        username: currentUser.nickname || currentUser.username,
        type: 'chat',
        content: text
      });
      input.value = '';
      loadDiscussions();
    } catch(e) {}
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') sendMessage();
  });

  // 分享备忘录（从 memo.js 调用）
  window.shareMemo = async function(title, content) {
    if (!currentUser) return;
    try {
      await api('POST', '/discussions', {
        userId: currentUser.id,
        username: currentUser.nickname || currentUser.username,
        type: 'share',
        content: '分享了备忘录',
        memoTitle: title,
        memoContent: content
      });
      showToast('已分享到讨论区');
      loadDiscussions();
    } catch(e) { showToast('分享失败'); }
  };

  // 添加分享的备忘录到自己的列表
  window.addSharedMemo = async function(title, content) {
    if (!currentUser) { showToast('请先登录'); return; }
    try {
      var res = await api('POST', '/memos', { title: title, content: content, userId: currentUser.id });
      if (res.code === 200) {
        showToast('已添加到我的备忘录');
      }
    } catch(e) { showToast('添加失败'); }
  };

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }
}
