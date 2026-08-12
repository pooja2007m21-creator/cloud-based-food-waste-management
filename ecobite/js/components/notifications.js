/* ==========================================================================
   notifications.js — toast notification system
   ========================================================================== */
const EcoNotify = (() => {
  const ICONS = { success:'🟢', warn:'🟡', info:'🔵', error:'🔴' };
  let stack;

  function init(){
    stack = document.getElementById('toastStack');
  }

  function show(message, type = 'info', duration = 4200){
    if(!stack) init();
    const toast = document.createElement('div');
    toast.className = `toast ${type} fade-up`;
    toast.innerHTML = `<span class="t-dot">${ICONS[type] || ICONS.info}</span><span>${message}</span>`;
    stack.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity .3s ease, transform .3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(24px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  return { init, show };
})();
