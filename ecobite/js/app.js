/* ==========================================================================
   app.js — application bootstrap: navigation, theme, clock, wiring
   ========================================================================== */
const EcoApp = (() => {
  const sections = ['home','dashboard','report','reports','analytics','impact','awareness','about'];
  let navButtons, navLinksEl;

  function navigate(target){
    sections.forEach(s => {
      const el = document.getElementById(`view-${s}`);
      if(el) el.hidden = (s !== target);
    });
    navButtons.forEach(b => b.classList.toggle('active', b.dataset.target === target));
    navLinksEl.classList.remove('mobile-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if(target === 'reports') ReportList.render();
    if(target === 'analytics') EcoCharts.render();
  }

  function initNav(){
    navButtons = document.querySelectorAll('[data-target]');
    navLinksEl = document.getElementById('navLinks');
    navButtons.forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.target)));
    document.getElementById('navBurger').addEventListener('click', () => navLinksEl.classList.toggle('mobile-open'));
  }

  function initTheme(){
    const toggle = document.getElementById('themeToggle');
    const saved = EcoStorage.getTheme();
    applyTheme(saved);
    toggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      EcoStorage.saveTheme(next);
    });
  }

  function applyTheme(theme){
    if(theme === 'dark'){ document.documentElement.setAttribute('data-theme','dark'); document.getElementById('themeToggle').textContent = '☀️'; }
    else { document.documentElement.removeAttribute('data-theme'); document.getElementById('themeToggle').textContent = '🌙'; }
    document.dispatchEvent(new CustomEvent('ecobite:theme-changed'));
  }

  function initClock(){
    EcoDateTime.startClock(document.getElementById('liveClock'));
  }

  function checkWeeklyNotice(){
    const reports = WasteService.getAll();
    if(reports.length < 2) return;
    const reduction = EcoCalc.reductionPercent(reports);
    setTimeout(() => {
      if(reduction < 0) EcoNotify.show('Weekly waste is higher than last week.', 'warn');
      else if(reduction > 0) EcoNotify.show('Campus waste reduced this week — nice work!', 'success');
    }, 900);
  }

  function init(){
    EcoNotify.init();
    WasteService.seedDemoData();
    initNav();
    initTheme();
    initClock();
    ReportForm.init();
    Dashboard.init();
    ReportList.init();
    Statistics.init();
    EcoCharts.init();
    navigate('home');
    checkWeeklyNotice();
  }

  return { navigate, init };
})();

document.addEventListener('DOMContentLoaded', EcoApp.init);
