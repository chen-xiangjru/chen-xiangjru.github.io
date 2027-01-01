
(function () {
  'use strict';

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function () {
    var open = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '✕' : '☰';
    navToggle.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
  });
  siteNav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' && window.innerWidth < 900) {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.textContent = '☰';
    }
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------- 速查数据与筛选 ---------- */
  var DATA = [
    { title: '入口分级页', tag: '分级标记', desc: '网站自行设置的年龄确认页面，通常说明内容类别与年龄要求，并提供一个确认按钮。' },
    { title: '平台年龄分级', tag: '分级标记', desc: '应用商店或内容平台用年龄数字描述内容强度，是跨站点比较时较稳定的参考。' },
    { title: '浏览器风险拦截', tag: '访问安全', desc: '浏览器依据站点信誉与内容特征给出的提醒，需优先核查域名与证书后再决定。' },
    { title: '年龄声明勾选', tag: '年龄核验', desc: '最低成本的核验方式，只要求用户确认已满年龄，不收集身份信息。' },
    { title: '证件或人脸核验', tag: '年龄核验', desc: '涉及敏感身份数据，应确认主体资质与数据留存说明，非必要场景不建议提供。' },
    { title: 'HTTPS 传输确认', tag: '访问安全', desc: '地址栏锁标代表传输加密，但不代表内容可信，两者需要分开判断。' },
    { title: '权限索要异常', tag: '隐私保护', desc: '分级页索要通讯录、相册、摄像头等无关权限时，属于高风险信号。' },
    { title: '重定向与短链', tag: '访问安全', desc: '短链接跳转后应再次核对域名，避免被引至与原目标不符的页面。' },
    { title: '账号登录与 Cookie', tag: '隐私保护', desc: '确认页上出现的登录框需格外谨慎，不要在来源不明的页面输入账号密码。' }
  ];

  var resultList = document.getElementById('resultList');
  var searchInput = document.getElementById('searchInput');
  var tagBar = document.getElementById('tagBar');
  var currentTag = '全部';

  function render() {
    var kw = (searchInput.value || '').trim().toLowerCase();
    var list = DATA.filter(function (item) {
      var tagOk = currentTag === '全部' || item.tag === currentTag;
      var kwOk = !kw || (item.title + item.desc + item.tag).toLowerCase().indexOf(kw) > -1;
      return tagOk && kwOk;
    });
    resultList.innerHTML = '';
    if (!list.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = '没有匹配的条目，试试“年龄核验”“访问安全”等关键词。';
      resultList.appendChild(empty);
      return;
    }
    list.forEach(function (item) {
      var box = document.createElement('article');
      box.className = 'result';
      var h3 = document.createElement('h3');
      h3.textContent = item.title;
      var p = document.createElement('p');
      p.textContent = item.desc;
      var tg = document.createElement('div');
      tg.className = 'result-tags';
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = item.tag;
      tg.appendChild(chip);
      box.appendChild(h3);
      box.appendChild(p);
      box.appendChild(tg);
      resultList.appendChild(box);
    });
  }

  searchInput.addEventListener('input', render);
  tagBar.addEventListener('click', function (e) {
    var btn = e.target.closest('.tag');
    if (!btn) return;
    currentTag = btn.getAttribute('data-tag');
    Array.prototype.forEach.call(tagBar.querySelectorAll('.tag'), function (b) {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    render();
  });
  render();

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var liked = false, baseLikes = 128;
  likeBtn.addEventListener('click', function () {
    liked = !liked;
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    likeCount.textContent = String(baseLikes + (liked ? 1 : 0));
    showToast(liked ? '感谢反馈，已记为有帮助' : '已取消点赞');
  });

  /* ---------- 收藏 ---------- */
  var favBtn = document.getElementById('favBtn');
  var favText = document.getElementById('favText');
  var faved = false;
  favBtn.addEventListener('click', function () {
    faved = !faved;
    favBtn.setAttribute('aria-pressed', faved ? 'true' : 'false');
    favText.textContent = faved ? '已收藏' : '收藏本页';
    showToast(faved ? '已加入收藏，可在本设备回看' : '已取消收藏');
  });

  /* ---------- 复制链接 ---------- */
  document.getElementById('copyBtn').addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('链接已复制到剪贴板');
      }).catch(function () {
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      showToast('当前浏览器不支持自动复制，请手动复制地址栏链接');
    }
  });

  /* ---------- 分享提示 ---------- */
  document.getElementById('shareBtn').addEventListener('click', function () {
    showToast('可分享给需要判断访问提示的朋友，请勿转发来源不明的链接');
  });

  /* ---------- FAQ 折叠 ---------- */
  var faqList = document.getElementById('faqList');
  faqList.addEventListener('click', function (e) {
    var btn = e.target.closest('.faq-q');
    if (!btn) return;
    var item = btn.parentElement;
    var open = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- 弹窗 ---------- */
  var modal = document.getElementById('modal');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');

  function openModal(title, text) {
    modalTitle.textContent = title;
    modalBody.textContent = text;
    modal.classList.add('open');
    modalClose.focus();
  }
  function closeModal() {
    modal.classList.remove('open');
  }
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  document.getElementById('reportBtn').addEventListener('click', function () {
    openModal('举报反馈', '如发现条目描述与实际提示不符，请记录提示文字与出现位置，再通过站内补充入口提交。本站不代收任何账号信息。');
  });
  document.getElementById('submitBtn').addEventListener('click', function () {
    openModal('补充说明', '你可以补充遇到的具体提示文案、浏览器类型与所在网络环境。请勿在反馈中附带个人证件、账号密码或人脸影像等敏感数据。');
  });

  /* ---------- 回到顶部 ---------- */
  var backTop = document.getElementById('backTop');
  function toggleBackTop() {
    if (window.scrollY > 420) backTop.classList.add('show');
    else backTop.classList.remove('show');
  }
  window.addEventListener('scroll', toggleBackTop, { passive: true });
  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  toggleBackTop();

  /* ---------- 结构化数据 ---------- */
  var ld = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "18+网页",
    "url": "https://example-club.invalid/18plus-web",
    "description": "聚焦网页内容分级与访问提示，梳理成人向内容、年龄核验与安全浏览要点。",
    "inLanguage": "zh-CN",
    "publisher": {
      "@type": "Organization",
      "name": "18+网页"
    }
  };
  var script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(ld);
  document.head.appendChild(script);

})();
