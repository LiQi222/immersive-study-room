var memoList = [];
var editingMemoId = null;
var searchQuery = '';

function initMemo() {
  var panel = document.getElementById('memoPanel');
  var overlay = document.getElementById('memoOverlay');
  var openBtn = document.getElementById('memoBtn');
  var closeBtn = document.getElementById('memoClose');

  var tabAdd = document.getElementById('memoTabAdd');
  var tabMy = document.getElementById('memoTabMy');
  var tabSlider = document.getElementById('memoTabSlider');
  var addView = document.getElementById('memoAddView');
  var myView = document.getElementById('memoMyView');
  var memoListEl = document.getElementById('memoList');

  var titleInput = document.getElementById('memoTitle');
  var contentInput = document.getElementById('memoContent');
  var saveBtn = document.getElementById('memoSave');
  var clearBtn = document.getElementById('memoClear');
  var searchInput = document.getElementById('memoSearch');
  var aiBtn = document.getElementById('memoAiBtn');
  var aiOverlay = document.getElementById('aiOverlay');
  var aiBox = document.getElementById('aiBox');
  var aiPromptInput = document.getElementById('aiPromptInput');
  var aiConfirmBtn = document.getElementById('aiConfirmBtn');
  var aiCancelBtn = document.getElementById('aiCancelBtn');

  var activeMemoTab = 'add';

  function switchMemoTab(tab) {
    activeMemoTab = tab;
    var isAdd = tab === 'add';
    tabAdd.classList.toggle('active', isAdd);
    tabMy.classList.toggle('active', !isAdd);
    tabSlider.classList.toggle('right', !isAdd);
    addView.style.display = isAdd ? 'block' : 'none';
    myView.style.display = isAdd ? 'none' : 'block';
    if (!isAdd) loadMemos();
  }

  function openPanel() {
    panel.style.display = 'block';
    overlay.style.display = 'block';
    gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(panel, { opacity: 0, scale: 0.92, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.3)' });
    if (activeMemoTab === 'my') loadMemos();
  }

  function closePanel() {
    gsap.to(overlay, { opacity: 0, duration: 0.3, onComplete: function() { overlay.style.display = 'none'; }});
    gsap.to(panel, { opacity: 0, scale: 0.92, y: 20, duration: 0.3, onComplete: function() { panel.style.display = 'none'; }});
  }

  openBtn.addEventListener('click', openPanel);
  closeBtn.addEventListener('click', closePanel);
  overlay.addEventListener('click', closePanel);

  tabAdd.addEventListener('click', function() { switchMemoTab('add'); });
  tabMy.addEventListener('click', function() { switchMemoTab('my'); });

  clearBtn.addEventListener('click', function() {
    editingMemoId = null;
    titleInput.value = '';
    contentInput.value = '';
    document.getElementById('memoAddTitle').textContent = '新建备忘录';
    saveBtn.textContent = '保存';
  });

  saveBtn.addEventListener('click', async function() {
    var title = titleInput.value.trim();
    var content = contentInput.value.trim();
    if (!title) { showToast('请输入标题'); return; }
    if (!currentUser) { showToast('请先登录'); return; }
    try {
      var res;
      if (editingMemoId) {
        res = await api('PUT', '/memos/' + editingMemoId, { title: title, content: content, userId: currentUser.id });
      } else {
        res = await api('POST', '/memos', { title: title, content: content, userId: currentUser.id });
      }
      if (res.code === 200) {
        showToast(editingMemoId ? '更新成功' : '创建成功');
        titleInput.value = '';
        contentInput.value = '';
        editingMemoId = null;
        document.getElementById('memoAddTitle').textContent = '新建备忘录';
        saveBtn.textContent = '保存';
        loadMemos();
      } else { showToast(res.message); }
    } catch (err) { showToast('操作失败，请重试'); }
  });

  if (searchInput) {
    searchInput.addEventListener('input', function() {
      searchQuery = this.value.trim().toLowerCase();
      renderMemoList();
    });
  }

  function openAiBox() {
    aiOverlay.style.display = 'block';
    aiBox.style.display = 'block';
    gsap.fromTo(aiOverlay, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(aiBox, { opacity: 0, scale: 0.92, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.3)' });
  }

  function closeAiBox() {
    gsap.to(aiOverlay, { opacity: 0, duration: 0.25 });
    gsap.to(aiBox, { opacity: 0, scale: 0.92, y: 20, duration: 0.25,
      onComplete: function() { aiOverlay.style.display = 'none'; aiBox.style.display = 'none'; }
    });
  }

  if (aiBtn) {
    aiBtn.addEventListener('click', function() {
      if (!currentUser) { showToast('请先登录'); return; }
      aiPromptInput.value = '';
      openAiBox();
      setTimeout(function() { aiPromptInput.focus(); }, 200);
    });
  }

  if (aiCancelBtn) {
    aiCancelBtn.addEventListener('click', closeAiBox);
  }

  if (aiOverlay) {
    aiOverlay.addEventListener('click', closeAiBox);
  }

  if (aiConfirmBtn) {
    aiConfirmBtn.addEventListener('click', async function() {
      var userInput = aiPromptInput.value.trim();
      var prompt = userInput || '你是一个学习规划助手。请为一名在沉浸式自习室学习的用户生成一份今日个性化学习任务清单。要求：1）包含3-5个具体任务 2）每个任务有明确的时间规划 3）任务类型多样化（阅读、练习、复习、总结等）4）语气积极鼓励。直接输出任务内容，不要开场白。';
      closeAiBox();
      var origText = aiBtn.textContent;
      aiBtn.textContent = '生成中...';
      aiBtn.disabled = true;
      try {
        var res = await api('POST', '/ai/suggest', { prompt: prompt });
        if (res.code === 200) {
          contentInput.value = res.data || '';
          gsap.fromTo(contentInput, { opacity: 0.3 }, { opacity: 1, duration: 0.6 });
          showToast('AI 建议已生成');
        } else {
          showToast(res.message || '生成失败');
        }
      } catch (err) {
        showToast('AI 服务异常，请重试');
      }
      aiBtn.textContent = origText;
      aiBtn.disabled = false;
    });
  }

  // 事件委托：处理分享按钮
  memoListEl.addEventListener('click', function(e) {
    var btn = e.target;
    while (btn && btn !== memoListEl) {
      if (btn.classList && btn.classList.contains('memo-share-btn')) break;
      btn = btn.parentNode;
    }
    if (!btn || !btn.classList.contains('memo-share-btn')) return;
    e.stopPropagation();
    var title = decodeURIComponent(btn.getAttribute('data-title') || '');
    var content = decodeURIComponent(btn.getAttribute('data-content') || '');
    if (window.shareMemo) window.shareMemo(title, content);
  });

  async function loadMemos() {
    if (!currentUser) return;
    try {
      var res = await api('GET', '/memos?userId=' + currentUser.id);
      if (res.code === 200) {
        memoList = res.data || [];
        renderMemoList();
      }
    } catch (err) { memoList = []; renderMemoList(); }
  }

  function renderMemoList() {
    var filtered = memoList;
    if (searchQuery) {
      filtered = memoList.filter(function(m) {
        return (m.title && m.title.toLowerCase().indexOf(searchQuery) !== -1) ||
               (m.content && m.content.toLowerCase().indexOf(searchQuery) !== -1);
      });
    }
    if (filtered.length === 0) {
      memoListEl.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:30px;">' +
        (searchQuery ? '没有匹配的备忘录' : '还没有备忘录') + '</div>';
      return;
    }
    memoListEl.innerHTML = filtered.map(function(m) {
      return '<div class="memo-item' + (m.completed ? ' memo-done' : '') + '" onclick="editMemo(' + m.id + ')">' +
        '<div class="memo-item-title">' +
          '<input type="checkbox" class="memo-checkbox" ' + (m.completed ? 'checked' : '') +
            ' onclick="event.stopPropagation();toggleMemoDone(' + m.id + ',this.checked)" title="标记完成">' +
          '<strong>' + escapeHtml(m.title) + '</strong>' +
          '<div style="display:flex;gap:4px;">' +
            '<button class="icon-btn memo-share-btn" style="width:24px;height:24px;font-size:11px;" data-title="' + encodeURIComponent(m.title) + '" data-content="' + encodeURIComponent(m.content || '') + '" title="分享">↗</button>' +
            '<button class="icon-btn" style="width:24px;height:24px;font-size:11px;" onclick="event.stopPropagation();deleteMemo(' + m.id + ')">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="memo-item-preview">' + escapeHtml(m.content || '无内容') + '</div>' +
      '</div>';
    }).join('');
  }

  window.editMemo = function(id) {
    editingMemoId = id;
    var memo = memoList.find(function(m) { return m.id === id; });
    if (memo) {
      titleInput.value = memo.title;
      contentInput.value = memo.content || '';
      document.getElementById('memoAddTitle').textContent = '编辑备忘录';
      saveBtn.textContent = '更新';
      switchMemoTab('add');
      gsap.fromTo('#memoAddView', { opacity: 0, x: -15 }, { opacity: 1, x: 0, duration: 0.3 });
    }
  };

  window.toggleMemoDone = async function(id, checked) {
    var res = await api('PUT', '/memos/' + id + '/toggle');
    if (res.code === 200) {
      var m = memoList.find(function(mm) { return mm.id === id; });
      if (m) m.completed = checked;
      renderMemoList();
    } else { showToast(res.message); }
  };

  window.deleteMemo = async function(id) {
    if (!confirm('确定删除这条备忘录吗？')) return;
    var res = await api('DELETE', '/memos/' + id);
    if (res.code === 200) {
      showToast('删除成功');
      if (editingMemoId === id) {
        editingMemoId = null;
        titleInput.value = '';
        contentInput.value = '';
        document.getElementById('memoAddTitle').textContent = '新建备忘录';
        saveBtn.textContent = '保存';
      }
      loadMemos();
    } else { showToast(res.message); }
  };

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
  function escapeJs(str) {
    return (str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, '\\n');
  }
}
