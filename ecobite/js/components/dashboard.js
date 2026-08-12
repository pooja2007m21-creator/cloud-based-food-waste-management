/* ==========================================================================
   dashboard.js — top-level stat cards
   ========================================================================== */
const Dashboard = (() => {
  let els;

  function init(){
    if(!document.getElementById('statTotalWaste')) return;
    els = {
      total: document.getElementById('statTotalWaste'),
      reports: document.getElementById('statReports'),
      week: document.getElementById('statWeek'),
      month: document.getElementById('statMonth'),
      topCat: document.getElementById('statTopCategory'),
      topLoc: document.getElementById('statTopLocation'),
      reduction: document.getElementById('statReduction'),
      reductionSub: document.getElementById('statReductionSub')
    };
    document.addEventListener('ecobite:report-added', render);
    render();
  }

  function render(){
    const reports = WasteService.getAll();
    const total = EcoCalc.totalWasteKg(reports);
    const week = EcoCalc.wasteSince(reports, EcoDateTime.startOfWeek());
    const month = EcoCalc.wasteSince(reports, EcoDateTime.startOfMonth());
    const reduction = EcoCalc.reductionPercent(reports);

    els.total.textContent = `${total.toFixed(1)} kg`;
    els.reports.textContent = reports.length;
    els.week.textContent = `${week.toFixed(1)} kg`;
    els.month.textContent = `${month.toFixed(1)} kg`;
    els.topCat.textContent = reports.length ? EcoCalc.mostFrequent(reports, 'category') : '—';
    els.topLoc.textContent = reports.length ? EcoCalc.mostFrequent(reports, 'location') : '—';
    els.reduction.textContent = `${reduction > 0 ? '' : ''}${reduction}%`;
    els.reductionSub.textContent = reduction >= 0 ? 'lower than last week' : 'higher than last week';
    els.reductionSub.className = `stat-sub ${reduction >= 0 ? 'up' : 'down'}`;
  }

  return { init, render };
})();
