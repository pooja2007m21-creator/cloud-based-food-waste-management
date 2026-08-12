/* ==========================================================================
   calculations.js
   All numbers here are simplified, clearly-labelled DEMO estimates for a
   college viva, not scientifically verified figures. Formulas explained
   in README.md → "Environmental Impact Formulas".
   ========================================================================== */
const EcoCalc = (() => {
  // Rough conversion to kilograms so mixed units can be summed.
  // Portions/items are approximated using an average plate-weight assumption.
  const TO_KG = { kg: 1, g: 0.001, portions: 0.35, items: 0.2 };

  function toKg(quantity, unit){
    const factor = TO_KG[unit] ?? 1;
    return Number(quantity) * factor;
  }

  function totalWasteKg(reports){
    return reports.reduce((sum, r) => sum + toKg(r.quantity, r.unit), 0);
  }

  function wasteSince(reports, sinceDate){
    return reports
      .filter(r => new Date(r.date) >= sinceDate)
      .reduce((sum, r) => sum + toKg(r.quantity, r.unit), 0);
  }

  function mostFrequent(reports, key){
    if(!reports.length) return '—';
    const counts = {};
    reports.forEach(r => { counts[r[key]] = (counts[r[key]] || 0) + 1; });
    return Object.entries(counts).sort((a,b) => b[1]-a[1])[0][0];
  }

  function groupSum(reports, key){
    const out = {};
    reports.forEach(r => { out[r[key]] = (out[r[key]] || 0) + toKg(r.quantity, r.unit); });
    return out;
  }

  function reductionPercent(reports){
    // Compares this week's total waste to the prior week. Positive = reduction.
    const now = new Date();
    const startThis = EcoDateTime.startOfWeek(now);
    const startPrev = new Date(startThis.getTime() - 7*EcoDateTime.DAY_MS);
    const thisWeek = reports.filter(r => new Date(r.date) >= startThis)
      .reduce((s,r)=> s + toKg(r.quantity,r.unit), 0);
    const prevWeek = reports.filter(r => new Date(r.date) >= startPrev && new Date(r.date) < startThis)
      .reduce((s,r)=> s + toKg(r.quantity,r.unit), 0);
    if(prevWeek === 0) return thisWeek === 0 ? 0 : -100;
    return Math.round(((prevWeek - thisWeek) / prevWeek) * 100);
  }

  /**
   * Sustainability Score (0-100), a demonstration metric only.
   * Weighted blend of: engagement (reports logged), trend (week-over-week
   * reduction), and consistency (spread of reporting locations/categories).
   */
  function sustainabilityScore(reports){
    if(!reports.length) return 0;
    const engagement = Math.min(reports.length / 25, 1) * 40;               // up to 40 pts
    const reduction = Math.max(Math.min(reductionPercent(reports), 100), -100);
    const trend = ((reduction + 100) / 200) * 35;                            // up to 35 pts
    const uniqueLocations = new Set(reports.map(r=>r.location)).size;
    const consistency = Math.min(uniqueLocations / 4, 1) * 25;               // up to 25 pts
    return Math.round(engagement + trend + consistency);
  }

  /**
   * Estimated environmental impact — simplified demo formulas:
   *  - Meals saved: 1 meal ≈ 0.4kg of food
   *  - Water conserved: 1kg of food ≈ 1000L of embedded water (avg. estimate)
   *  - CO2e avoided: 1kg of food waste ≈ 2.5kg CO2e
   */
  function environmentalImpact(reports){
    const kg = totalWasteKg(reports);
    return {
      wasteKg: kg,
      mealsSaved: Math.round(kg / 0.4),
      waterLiters: Math.round(kg * 1000),
      co2Kg: Math.round(kg * 2.5)
    };
  }

  return { toKg, totalWasteKg, wasteSince, mostFrequent, groupSum, reductionPercent, sustainabilityScore, environmentalImpact, TO_KG };
})();
