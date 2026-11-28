const dialog = document.querySelector('#image-dialog');
const dialogImage = document.querySelector('#dialog-img');
const dialogCaption = document.querySelector('#dialog-caption');
let previousTrigger = null;
document.addEventListener('click', (event) => {
  const trigger = event.target.closest('.image-trigger');
  if (!trigger) return;
  previousTrigger = trigger;
  dialogImage.src = trigger.dataset.image;
  dialogImage.alt = trigger.querySelector('img').alt;
  dialogCaption.textContent = trigger.dataset.caption;
  dialog.showModal();
});
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => previousTrigger?.focus());

for (const group of document.querySelectorAll('[data-tabs]')) {
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  function activate(tab, focus = false) {
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    }
    if (focus) tab.focus();
    if (group.classList.contains("topic-explorer")) restartFlow(document.getElementById(tab.getAttribute("aria-controls")));
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = tabs.indexOf(tab);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      activate(tabs[next], true);
    });
  }
}
const reviewContent = {
  logic: ['01', '内容逻辑', '教程能照做、测评能比较、食谱能复现；每张图都有明确的页面任务。', '判断标准 / 内容可用性'],
  visual: ['02', '图片质感', '检查居家环境、自然光与生活痕迹，避免 AI 感、棚拍感和电商感。', '判断标准 / 场景与真实感'],
  product: ['03', '产品保真', '核对产品的造型、颜色、Logo 和关键结构，产品图需正面或关键细节清晰。', '判断标准 / 造型与结构'],
  advertising: ['04', '广告控制', '不连续出现产品特写，不写卖点罗列与促销口号；产品在使用步骤或尾图自然出现。', '判断标准 / 内容与产品露出'],
  publish: ['05', '发布信息', '发布前逐项确认内容逻辑、图片质感、产品保真、广告控制与发布信息。', '判断标准 / 发布前复核']
};
const reviewPanel = document.querySelector('.review-detail');
for (const button of document.querySelectorAll('[data-review]')) {
  button.addEventListener('click', () => {
    for (const other of document.querySelectorAll('[data-review]')) {
      const selected = button === other;
      other.classList.toggle('is-selected', selected);
      other.setAttribute('aria-pressed', String(selected));
    }
    const [number, title, text, label] = reviewContent[button.dataset.review];
    reviewPanel.querySelector('.review-marker').textContent = `CHECK / ${number}`;
    reviewPanel.querySelector('h4').textContent = title;
    reviewPanel.querySelector('p').textContent = text;
    reviewPanel.querySelector('.review-end').textContent = label;
    reviewPanel.classList.remove('is-changing');
    void reviewPanel.offsetWidth;
    reviewPanel.classList.add('is-changing');
  });
}
const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && motionAllowed) {
  const elements = document.querySelectorAll('.section-heading, .topic-explorer, .rules-band, .step, .prompt-feature, .evidence-row, .workflow-explorer, .deliverables, .review-explorer, .results-grid, .closing');
  document.documentElement.classList.add('js-motion');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }, { threshold: 0.08 });
  for (const element of elements) { element.classList.add('reveal'); revealObserver.observe(element); }
}
const steps = [...document.querySelectorAll('[data-step]')];
const stepLinks = [...document.querySelectorAll('.process-nav a')];
function setCurrentStep(id) {
  for (const link of stepLinks) {
    const active = link.getAttribute('href') === `#${id}`;
    const changed = active && !link.classList.contains('is-current');
    link.classList.toggle('is-current', active);
    if (active) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current');
    if (changed && window.innerWidth <= 650) {
      const nav = link.parentElement;
      const offset = link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      nav.scrollTo({ left: nav.scrollLeft + offset - (nav.clientWidth - link.offsetWidth) / 2, behavior: 'auto' });
    }
  }
}
function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.querySelector('.reading-progress span').style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  document.querySelector('.topbar').classList.toggle('is-scrolled', window.scrollY > 20);
  const section = document.querySelector('#process').getBoundingClientRect();
  if (section.top < 210 && section.bottom > 210) {
    const threshold = window.innerWidth <= 650 ? 250 : 310;
    const current = [...steps].reverse().find((step) => step.getBoundingClientRect().top <= threshold) || steps[0];
    setCurrentStep(current.id);
  }
}
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(() => { updateScroll(); ticking = false; }); ticking = true; }
}, { passive: true });
updateScroll();

// Animate each statistic once as the overview enters the viewport.
const stats = document.querySelector('.stats-wrap');
const counters = [...document.querySelectorAll('[data-count]')];
if (motionAllowed && 'IntersectionObserver' in window) {
  for (const counter of counters) counter.textContent = '0';
  const countObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    const start = performance.now();
    function count(now) {
      const progress = Math.min((now - start) / 500, 1);
      for (const counter of counters) counter.textContent = String(Math.floor(Number(counter.dataset.count) * progress));
      if (progress < 1) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
    observer.disconnect();
  }, {threshold: 0.25});
  countObserver.observe(stats);
}

const connector = document.querySelector('.section-connector');
const flowCharts = [...document.querySelectorAll('.flow-chips')];
let flowObserver;
function playFlow(chart) {
  chart.classList.remove('is-playing');
  void chart.offsetWidth;
  chart.classList.add('is-playing');
}
function restartFlow(panel) {
  const chart = panel.querySelector('.flow-chips');
  if (!chart) return;
  chart.classList.remove('is-playing');
  if (!motionAllowed || !flowObserver) { playFlow(chart); return; }
  flowObserver.unobserve(chart);
  flowObserver.observe(chart);
}
if (motionAllowed && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-path', 'js-flow');
  flowObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      playFlow(entry.target);
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  flowObserver.observe(document.querySelector('#topic-tutorial .flow-chips'));
  const connectorObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    connector.classList.add('is-playing');
    observer.disconnect();
  }, { threshold: 0.15 });
  connectorObserver.observe(connector);
} else {
  flowCharts.forEach(playFlow);
  connector.classList.add('is-playing');
}

// Slide the blue fill in from the edge nearest the pointer, with gentle tilt.
for (const card of document.querySelectorAll('.motion-card')) {
  function edge(event) {
    const rect = card.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    card.style.setProperty('--fill-origin-x', `${x}px`);
    card.style.setProperty('--fill-origin-y', `${y}px`);
    card.style.setProperty('--fill-diameter', `${Math.ceil(Math.hypot(rect.width, rect.height) * 2)}px`);
  }
  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    edge(event);
    requestAnimationFrame(() => card.classList.add('is-hovered'));
  });
  card.addEventListener('pointermove', (event) => {
    if (!motionAllowed || event.pointerType === 'touch') return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--tilt-x', `${(-y * 32).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(x * 32).toFixed(2)}deg`);
  });
  card.addEventListener('pointerleave', (event) => {
    edge(event);
    card.classList.remove('is-hovered');
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  });
}
