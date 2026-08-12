/* ==========================================================================
   statistics.js — sustainability score, environmental impact, achievements
   ========================================================================== */
const Statistics = (() => {
  const RING_R = 78; // matches svg circle radius
  const CIRC = 2 * Math.PI * RING_R;

  function init(){
    if(!document.getElementById('scoreFg')) return;
    document.addEventListener('ecobite:report-added', render);
    render();
  }

  function render(){
    const reports = WasteService.getAll();
    const score = EcoCalc.sustainabilityScore(reports);
    const fg = document.getElementById('scoreFg');
    const offset = CIRC - (score/100) * CIRC;
    fg.style.strokeDasharray = `${CIRC}`;
    fg.style.strokeDashoffset = `${offset}`;
    document.getElementById('scoreNum').textContent = `${score}%`;

    const impact = EcoCalc.environmentalImpact(reports);
    document.getElementById('impactMeals').textContent = impact.mealsSaved.toLocaleString();
    document.getElementById('impactWater').textContent = `${impact.waterLiters.toLocaleString()} L`;
    document.getElementById('impactCo2').textContent = `${impact.co2Kg.toLocaleString()} kg`;
    document.getElementById('impactWaste').textContent = `${impact.wasteKg.toFixed(1)} kg`;

    renderAchievements(reports);
  }

  function renderAchievements(reports){
    const grid = document.getElementById('achGrid');
    if(!grid) return;
    const unlocked = EcoStorage.getAchievements();
    grid.innerHTML = WasteService.ACHIEVEMENT_DEFS.map(def => `
      <div class="card ach-card ${unlocked[def.id] ? 'unlocked' : ''}">
        <div class="ach-icon">${def.icon}</div>
        <h4>${def.name}</h4>
        <p>${def.desc}</p>
      </div>
    `).join('');
  }

  return { init, render };
})();
