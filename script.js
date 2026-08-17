// script.js — QQ群号复制 + 价格数字递增 + 导航高亮
// ------------------------------------------------------------------

// ========== 复制QQ群号 ==========
function copyQQNumber() {
  const qqNumber = '1097605429';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(qqNumber).then(showCopySuccess).catch(() => fallbackCopy(qqNumber));
  } else {
    fallbackCopy(qqNumber);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showCopySuccess(); }
  catch (e) { alert('请手动复制群号: ' + text); }
  document.body.removeChild(ta);
}

function showCopySuccess() {
  const btn = document.querySelector('.copy-btn');
  if (!btn) return;
  const originalHTML = btn.innerHTML;
  btn.classList.add('copied');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>已复制</span>';
  setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = originalHTML; }, 2000);
}

// ========== 价格数字递增动画 ==========
function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  if (isNaN(target)) return;
  const duration = 1400;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

const priceObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      priceObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('[data-count]').forEach((el) => priceObserver.observe(el));

// ========== 导航高亮 ==========
const navLinks = document.querySelectorAll('.nav__links .nav__item');
const sections = ['pricing', 'features', 'qq-group'].map((id) => document.getElementById(id)).filter(Boolean);

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.3 });

sections.forEach((s) => navObserver.observe(s));
