export function qs(sel, el = document) { return el.querySelector(sel); }
export function qsa(sel, el = document) { return [...el.querySelectorAll(sel)]; }
export function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.substring(2), v);
    else e.setAttribute(k, v);
  });
  children.forEach(c => e.append(c));
  return e;
}
export function toast(msg) {
  const t = el('div', { class: 'fixed bottom-4 right-4 bg-gray-900/80 border border-gray-700 text-white px-4 py-2 rounded-xl shadow-xl' }, [msg]);
  document.body.append(t);
  setTimeout(() => t.remove(), 2500);
}
export function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
