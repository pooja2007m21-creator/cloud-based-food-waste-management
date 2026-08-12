/* ==========================================================================
   report-list.js — report history table with search + filters
   ========================================================================== */
const ReportList = (() => {
  let tbody, emptyState, searchInput, catFilter, locFilter, statusFilter, tableWrap;

  function init(){
    tbody = document.getElementById('reportsBody');
    if(!tbody) return;
    emptyState = document.getElementById('reportsEmpty');
    tableWrap = document.getElementById('reportsTableWrap');
    searchInput = document.getElementById('reportSearch');
    catFilter = document.getElementById('filterCategory');
    locFilter = document.getElementById('filterLocation');
    statusFilter = document.getElementById('filterStatus');

    [searchInput].forEach(el => el.addEventListener('input', render));
    [catFilter, locFilter, statusFilter].forEach(el => el.addEventListener('change', render));

    document.addEventListener('ecobite:report-added', () => { populateFilterOptions(); render(); });
    populateFilterOptions();
    render();
  }

  function populateFilterOptions(){
    const reports = WasteService.getAll();
    fillSelect(catFilter, [...new Set(reports.map(r=>r.category))], 'All categories');
    fillSelect(locFilter, [...new Set(reports.map(r=>r.location))], 'All locations');
  }

  function fillSelect(select, values, allLabel){
    const current = select.value;
    select.innerHTML = `<option value="">${allLabel}</option>` + values.map(v => `<option value="${v}">${v}</option>`).join('');
    if(values.includes(current)) select.value = current;
  }

  const statusClass = { 'Reported':'b-reported', 'Under Review':'b-review', 'Resolved':'b-resolved' };
  const statusDot = { 'Reported':'🟢', 'Under Review':'🟡', 'Resolved':'🔵' };

  function render(){
    let reports = WasteService.getAll();
    const q = searchInput.value.trim().toLowerCase();
    if(q){
      reports = reports.filter(r =>
        r.id.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q)
      );
    }
    if(catFilter.value) reports = reports.filter(r => r.category === catFilter.value);
    if(locFilter.value) reports = reports.filter(r => r.location === locFilter.value);
    if(statusFilter.value) reports = reports.filter(r => r.status === statusFilter.value);

    if(!reports.length){
      tableWrap.hidden = true;
      emptyState.hidden = false;
      return;
    }
    tableWrap.hidden = false;
    emptyState.hidden = true;

    tbody.innerHTML = reports.map(r => `
      <tr>
        <td><strong>${r.id}</strong></td>
        <td>${EcoDateTime.formatDate(r.date)}</td>
        <td>${r.category}</td>
        <td>${r.quantity} ${r.unit}</td>
        <td>${r.location}</td>
        <td>${r.reason}</td>
        <td><span class="badge ${statusClass[r.status]}">${statusDot[r.status]} ${r.status}</span></td>
        <td class="row-actions">
          <button title="Advance status" data-id="${r.id}" class="advance-btn">➡️</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.advance-btn').forEach(btn => {
      btn.addEventListener('click', () => advanceStatus(btn.dataset.id));
    });
  }

  function advanceStatus(id){
    const flow = { 'Reported':'Under Review', 'Under Review':'Resolved', 'Resolved':'Resolved' };
    const reports = WasteService.getAll();
    const r = reports.find(x => x.id === id);
    if(!r) return;
    const next = flow[r.status];
    WasteService.updateStatus(id, next);
    EcoNotify.show(`${id} moved to “${next}”.`, 'info');
    document.dispatchEvent(new CustomEvent('ecobite:report-added'));
  }

  return { init, render };
})();
