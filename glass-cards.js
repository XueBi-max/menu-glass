// glass-cards.js — 多卡片实时液态玻璃折射同步。
// 每张 data-glass-card 内部都有一个 dup-video-container > canvas.dup-image。
// 每帧把每张卡片对齐到视口原点，在 canvas 上重绘视频帧，
// 再由 CSS filter: url(#liquid-glass-refraction) 在合成阶段做位移 + 色散。
// ------------------------------------------------------------------

const video = document.getElementById('bg-video');
const cards = Array.from(document.querySelectorAll('[data-glass-card]'));

// 预解析每张卡片的 DOM 引用，避免每帧 query。
const slots = cards.map((card) => {
  const container = card.querySelector('.dup-video-container');
  const canvas = card.querySelector('.dup-image');
  return {
    card,
    container,
    canvas,
    ctx: canvas.getContext('2d'),
    lastW: 0,
    lastH: 0,
  };
});

const DUP_PIXEL_RATIO = 1; // 1× 即便 retina：SVG 滤镜成本随像素数线性增长，折射是软效果，4× 无收益。

function resizeIfNeeded(slot, vw, vh) {
  const w = Math.round(vw * DUP_PIXEL_RATIO);
  const h = Math.round(vh * DUP_PIXEL_RATIO);
  if (slot.lastW === w && slot.lastH === h) return;
  slot.canvas.width = w;
  slot.canvas.height = h;
  slot.lastW = w;
  slot.lastH = h;
}

function frame() {
  if (video && video.videoWidth > 0 && video.videoHeight > 0) {
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    for (const slot of slots) {
      const rect = slot.card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;

      // 对齐视口原点：容器在卡片内绝对定位，left/top 取负偏移
      // 让它的像素与卡片背后的真实视频 1:1 重合。
      // 用视口尺寸而非卡片尺寸：滤镜把每个颜色通道位移不同距离，
      // 元素自身的前缘会出现硬色带；视口尺寸下色带落在卡片外，
      // 只剩干净的折射。
      slot.container.style.left = `${-rect.left}px`;
      slot.container.style.top = `${-rect.top}px`;
      slot.container.style.width = `${vw}px`;
      slot.container.style.height = `${vh}px`;

      resizeIfNeeded(slot, vw, vh);

      // 复刻 object-fit: cover 裁切
      const cover = Math.max(vw / video.videoWidth, vh / video.videoHeight);
      const sw = vw / cover;
      const sh = vh / cover;
      const sx = (video.videoWidth - sw) / 2;
      const sy = (video.videoHeight - sh) / 2;
      try {
        slot.ctx.drawImage(video, sx, sy, sw, sh, 0, 0, slot.lastW, slot.lastH);
      } catch (_) {
        // 帧尚未解码，跳过。
      }
    }
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
