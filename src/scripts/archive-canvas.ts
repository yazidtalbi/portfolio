const viewport = document.querySelector<HTMLElement>('.canvas-viewport')!;
const world = document.querySelector<HTMLElement>('.canvas-world')!;
const workspace = document.querySelector<HTMLElement>('.workspace')!;
const zoomOutput = document.querySelector<HTMLOutputElement>('.canvas-controls output')!;
const dialog = document.querySelector<HTMLDialogElement>('.project-dialog')!;
const content = document.querySelector<HTMLElement>('.detail-content')!;
const mobile = window.matchMedia('(max-width: 760px)');
let scale = 1;
let x = 0;
let y = 0;
let dragged = false;
let drag: { id: number; startX: number; startY: number; x: number; y: number } | null = null;
let previousFocus: HTMLElement | null = null;
const isCanvas = () => !mobile.matches && !workspace.classList.contains('is-list');
function render() {
  world.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  zoomOutput.value = `${Math.round(scale * 100)}%`;
}
function fit() {
  viewport.setAttribute('aria-label', isCanvas() ? 'Project canvas. Drag to explore, scroll to zoom, or use the controls. Select a project to inspect it.' : 'Project gallery');
  if (!isCanvas()) return;
  scale = Math.min((viewport.clientWidth - 64) / 1920, (viewport.clientHeight - 64) / 1150, 1);
  scale = Math.max(.1, scale);
  x = (viewport.clientWidth - 1920 * scale) / 2;
  y = (viewport.clientHeight - 1150 * scale) / 2;
  render();
}
function zoom(next: number, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2) {
  const bounded = Math.min(2, Math.max(.1, next));
  x = cx - (cx - x) * bounded / scale;
  y = cy - (cy - y) * bounded / scale;
  scale = bounded;
  render();
}
viewport.addEventListener('wheel', event => {
  if (!isCanvas()) return;
  event.preventDefault();
  const rect = viewport.getBoundingClientRect();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1);
  zoom(scale * Math.exp(-delta * .002), event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });
viewport.addEventListener('pointerdown', event => {
  if (!isCanvas() || event.button !== 0) return;
  dragged = false;
  drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y };
});
viewport.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!dragged && Math.hypot(dx, dy) < 6) return;
  dragged = true;
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('is-dragging');
  x = drag.x + dx;
  y = drag.y + dy;
  render();
});
function endDrag() {
  if (drag && viewport.hasPointerCapture(drag.id)) viewport.releasePointerCapture(drag.id);
  drag = null;
  viewport.classList.remove('is-dragging');
}
viewport.addEventListener('pointerup', endDrag);
viewport.addEventListener('pointercancel', endDrag);
viewport.addEventListener('lostpointercapture', endDrag);
window.addEventListener('pointerup', endDrag);
viewport.addEventListener('dragstart', event => event.preventDefault());
viewport.addEventListener('keydown', event => {
  if (!isCanvas() || event.target !== viewport) return;
  const moves: Record<string, [number, number]> = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] };
  if (moves[event.key]) { event.preventDefault(); x += moves[event.key][0]; y += moves[event.key][1]; render(); }
  if (event.key === '+' || event.key === '=') { event.preventDefault(); zoom(scale * 1.2); }
  if (event.key === '-') { event.preventDefault(); zoom(scale / 1.2); }
  if (event.key === '0') { event.preventDefault(); fit(); }
});
document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.action === 'fit') fit();
  else zoom(scale * (button.dataset.action === 'in' ? 1.2 : 1 / 1.2));
}));
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.addEventListener('click', () => {
  workspace.classList.toggle('is-list', button.dataset.view === 'list');
  viewport.scrollTop = 0;
  viewport.scrollLeft = 0;
  document.querySelectorAll('[data-view]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  viewport.setAttribute('aria-label', button.dataset.view === 'list' ? 'Project gallery' : 'Project canvas. Drag to explore, scroll to zoom, or use the controls.');
  fit();
}));
document.querySelectorAll<HTMLButtonElement>('[data-project]').forEach(button => button.addEventListener('click', event => {
  if (button.classList.contains('project-artboard') && dragged && event.detail !== 0) { dragged = false; return; }
  const template = document.getElementById(`project-${button.dataset.project}`) as HTMLTemplateElement | null;
  if (!template) return;
  previousFocus = button;
  content.replaceChildren(template.content.cloneNode(true));
  document.getElementById('detail-location')!.textContent = content.querySelector('h2')!.textContent;
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  dialog.querySelector<HTMLButtonElement>('.close-detail')!.focus();
}));
dialog.querySelector('.close-detail')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
dialog.addEventListener('close', () => { document.body.style.overflow = ''; content.replaceChildren(); previousFocus?.focus({ preventScroll: true }); });
new ResizeObserver(fit).observe(viewport);
mobile.addEventListener('change', fit);
fit();
