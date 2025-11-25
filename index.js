// JS
const content = document.getElementById('content');
const fakeScroll = document.getElementById('fakeScroll');
const thumb = document.getElementById('thumb');

function refreshThumbSizeAndVisibility() {
  const trackW = fakeScroll.clientWidth;
  const visible = content.clientWidth < content.scrollWidth; // 是否可水平捲動
  if (!visible) {
    fakeScroll.style.display = 'none';
    return;
  } else {
    fakeScroll.style.display = '';
  }

  // Thumb 寬度按比例 (可調最小寬度)
  const ratioVisible = content.clientWidth / content.scrollWidth;
  const minThumb = 30; // 最小寬度
  const thumbW = Math.max(minThumb, Math.floor(trackW * ratioVisible));
  thumb.style.width = thumbW + 'px';
  updateThumb(); // 計算 left
}

function updateThumb() {
  const trackW = fakeScroll.clientWidth;
  const thumbW = thumb.offsetWidth;
  const maxThumbLeft = Math.max(0, trackW - thumbW);
  const denom = (content.scrollWidth - content.clientWidth);
  const ratio = denom === 0 ? 0 : content.scrollLeft / denom;
  thumb.style.left = (ratio * maxThumbLeft) + 'px';
}

// 內容 scroll -> 更新 thumb
content.addEventListener('scroll', updateThumb);

// resize / 內容變動 -> 重新計算 thumb 大小
window.addEventListener('resize', refreshThumbSizeAndVisibility);
// 若內容寬度會動（例如圖片載入），可在需要時再呼叫 refreshThumbSizeAndVisibility()

// 拖曳邏輯 (mouse + touch)
let dragging = false;
let startClientX = 0;
let startLeft = 0;

function startDrag(clientX) {
  dragging = true;
  startClientX = clientX;
  startLeft = parseFloat(getComputedStyle(thumb).left) || 0;
  thumb.style.cursor = 'grabbing';
  document.body.style.userSelect = 'none';
}

function moveDrag(clientX) {
  if (!dragging) return;
  const delta = clientX - startClientX;
  const trackW = fakeScroll.clientWidth;
  const thumbW = thumb.offsetWidth;
  const maxThumbLeft = Math.max(0, trackW - thumbW);
  let newLeft = startLeft + delta;
  newLeft = Math.max(0, Math.min(maxThumbLeft, newLeft));
  thumb.style.left = newLeft + 'px';

  // 換算成 content.scrollLeft
  const ratio = maxThumbLeft === 0 ? 0 : newLeft / maxThumbLeft;
  content.scrollLeft = ratio * (content.scrollWidth - content.clientWidth);
}

function endDrag() {
  dragging = false;
  thumb.style.cursor = 'grab';
  document.body.style.userSelect = '';
}

// mouse events
thumb.addEventListener('mousedown', (e) => { e.preventDefault(); startDrag(e.clientX); });
document.addEventListener('mousemove', (e) => moveDrag(e.clientX));
document.addEventListener('mouseup', endDrag);

// touch events
thumb.addEventListener('touchstart', (e) => { e.preventDefault(); startDrag(e.touches[0].clientX); }, {passive:false});
document.addEventListener('touchmove', (e) => { if (e.touches && e.touches[0]) moveDrag(e.touches[0].clientX); }, {passive:false});
document.addEventListener('touchend', endDrag);

// 初始設定
refreshThumbSizeAndVisibility();