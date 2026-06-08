var API_BASE = '/api';
var currentUser = JSON.parse(localStorage.getItem('studyUser') || 'null');

var SCENES = [
  { id: 'mountain-lake', name: '高山湖泊', icon: '▲',
    quote: '静水深流，心宁致远', bg: "url('/image/Alpine Lake.png') center/cover no-repeat" },
  { id: 'beach', name: '海边沙滩', icon: '~',
    quote: '海浪拍岸，思绪澄明', bg: "url('/image/Seaside Beach.png') center/cover no-repeat" },
  { id: 'forest', name: '森林晨光', icon: '♦',
    quote: '晨光穿林，万物生长', bg: "url('/image/Forest Morning Light.png') center/cover no-repeat" },
  { id: 'library', name: '图书馆', icon: '■',
    quote: '书中自有天地，静处即是远方', bg: "url('/image/Library.png') center/cover no-repeat" },
  { id: 'cafe', name: '雨天咖啡馆', icon: '●',
    quote: '雨声滴答，时光静好', bg: "url('/image/Rainy Day Cafe.png') center/cover no-repeat" },
  { id: 'snow', name: '雪山窗边', icon: '◆',
    quote: '窗外飞雪，心中温暖', bg: "url('/image/Snow Mountain Bedside.png') center/cover no-repeat" },
  { id: 'starry', name: '星空草原', icon: '★',
    quote: '繁星如织，心随宇宙', bg: "url('/image/Starry Grassland.png') center/cover no-repeat" },
  { id: 'bamboo', name: '竹林深处', icon: '▎',
    quote: '竹影摇曳，清风徐来', bg: "url('/image/Bamboo Forest.png') center/cover no-repeat" },
  { id: 'sakura', name: '樱花庭院', icon: '✿',
    quote: '落樱缤纷，时光漫流', bg: "url('/image/Cherry Blossom Garden.png') center/cover no-repeat" },
  { id: 'autumn', name: '秋日枫林', icon: '◈',
    quote: '枫红如染，岁月静好', bg: "url('/image/Autumn Maple Forest.png') center/cover no-repeat" }
];

var MUSIC_PLAYLIST = [
  { name: 'Merry Christmas Mr. Lawrence', artist: '坂本龙一', src: '/Music/%E5%9D%82%E6%9C%AC%E9%BE%99%E4%B8%80%20_%20Jaques%20Morelenbaum%20_%20Judy%20Kang%20-%20Merry%20Christmas%20Mr_%20Lawrence_H.mp3' },
  { name: '千与千寻 (钢琴版)', artist: '昼夜', src: '/Music/%E6%98%BC%E5%A4%9C%20-%20%E5%8D%83%E4%B8%8E%E5%8D%83%E5%AF%BB%20(%E9%92%A2%E7%90%B4%E7%89%88)_H.mp3' },
  { name: 'The Unhurried Day', artist: '纯音乐', src: '/Music/The_Unhurried_Day.mp3' }
];

async function api(method, path, body) {
  var opts = { method: method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  var res = await fetch(API_BASE + path, opts);
  return res.json();
}

function showToast(msg) {
  var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  gsap.fromTo(t, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.3 });
  gsap.to(t, { opacity: 0, y: -20, delay: 2.2, duration: 0.3, onComplete: function() { t.remove(); }});
}

function getCurrentScene() {
  var id = localStorage.getItem('currentScene') || 'mountain-lake';
  return SCENES.find(function(s) { return s.id === id; }) || SCENES[0];
}
function setCurrentScene(sceneId) { localStorage.setItem('currentScene', sceneId); }
function isLoggedIn() { return currentUser !== null; }
function setUser(user) { currentUser = user; localStorage.setItem('studyUser', JSON.stringify(user)); }
function logout() { currentUser = null; localStorage.removeItem('studyUser'); window.location.href = '/login.html'; }
