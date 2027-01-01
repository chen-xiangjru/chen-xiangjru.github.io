
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', function(){
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mainNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- 话题搜索与标签筛选 ---------- */
  var searchInput = document.getElementById('topicSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#chipGroup .chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#topicGrid .topic-card'));
  var statusEl = document.getElementById('filterStatus');
  var grid = document.getElementById('topicGrid');
  var emptyEl = document.createElement('div');
  emptyEl.className = 'empty-state';
  emptyEl.textContent = '没有找到匹配的话题，试试更换关键词或切换分类。';

  var state = { cat:'all', q:'' };

  function applyFilter(){
    var q = state.q.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var catOk = (state.cat === 'all') || (card.getAttribute('data-cat') === state.cat);
      var text = (card.textContent + ' ' + (card.getAttribute('data-keywords')||'')).toLowerCase();
      var qOk = !q || text.indexOf(q) !== -1;
      var ok = catOk && qOk;
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    if(shown === 0){
      if(!emptyEl.parentNode) grid.appendChild(emptyEl);
    }else if(emptyEl.parentNode){
      emptyEl.parentNode.removeChild(emptyEl);
    }
    statusEl.textContent = '当前显示 ' + shown + ' 个话题';
  }

  searchInput.addEventListener('input', function(){
    state.q = searchInput.value;
    applyFilter();
  });

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      state.cat = chip.getAttribute('data-filter');
      applyFilter();
    });
  });

  /* ---------- 点赞状态与数字变化 ---------- */
  document.querySelectorAll('.like-btn').forEach(function(btn){
    var base = parseInt(btn.getAttribute('data-likes'), 10) || 0;
    var countEl = btn.querySelector('b');
    btn.addEventListener('click', function(){
      var liked = btn.classList.toggle('liked');
      btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      countEl.textContent = liked ? (base + 1) : base;
      showToast(liked ? '已标记为有帮助' : '已取消标记');
    });
  });

  /* ---------- FAQ 展开折叠 ---------- */
  document.querySelectorAll('.faq-item').forEach(function(item){
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- 复制链接与 Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.classList.remove('show');
    }, 2000);
  }

  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('页面链接已复制到剪贴板');
      }, function(){
        fallbackCopy(url);
      });
    }else{
      fallbackCopy(url);
    }
  });

  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly','');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try{ ok = document.execCommand('copy'); }catch(e){ ok = false; }
    document.body.removeChild(ta);
    showToast(ok ? '页面链接已复制到剪贴板' : '复制失败，请手动复制地址栏链接');
  }

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  var ticking = false;
  window.addEventListener('scroll', function(){
    if(ticking) return;
    ticking = true;
    window.requestAnimationFrame(function(){
      if(window.pageYOffset > 420){
        toTop.classList.add('show');
      }else{
        toTop.classList.remove('show');
      }
      ticking = false;
    });
  }, {passive:true});
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

  /* ---------- 导航当前锚点高亮 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('nav.main-nav a'));
  var sections = navLinks.map(function(a){
    return document.querySelector(a.getAttribute('href'));
  });
  function syncActive(){
    var pos = window.pageYOffset + 120;
    var idx = -1;
    sections.forEach(function(sec, i){
      if(sec && sec.offsetTop <= pos) idx = i;
    });
    navLinks.forEach(function(a, i){
      if(i === idx){
        a.classList.add('active');
      }else{
        a.classList.remove('active');
      }
    });
  }
  window.addEventListener('scroll', syncActive, {passive:true});
  window.addEventListener('resize', syncActive);
  syncActive();
})();
