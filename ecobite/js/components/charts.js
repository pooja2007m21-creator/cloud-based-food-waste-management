/* ==========================================================================
   charts.js — Chart.js visualisations for the Analytics section
   ========================================================================== */
const EcoCharts = (() => {
  let catChart, locChart, trendChart, reasonChart;
  const PALETTE = ['#1F7A54','#0FA3A3','#2E86D6','#F2994A','#F5C242','#8B5FBF','#E85D75'];

  function init(){
    if(!document.getElementById('categoryChart')) return;
    document.addEventListener('ecobite:report-added', render);
    document.addEventListener('ecobite:theme-changed', render);
    render();
  }

  function last7Days(){
    const days = [];
    for(let i=6;i>=0;i--){
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().slice(0,10));
    }
    return days;
  }

  function last8Weeks(reports){
    const weeks = [];
    for(let i=7;i>=0;i--){
      const end = new Date();
      end.setDate(end.getDate() - i*7);
      const start = new Date(end); start.setDate(start.getDate()-6);
      const kg = reports.filter(r => { const d=new Date(r.date); return d>=start && d<=end; })
        .reduce((s,r)=> s + EcoCalc.toKg(r.quantity, r.unit), 0);
      weeks.push({ label:`W${8-i}`, kg: +kg.toFixed(1) });
    }
    return weeks;
  }

  function textColor(){
    return getComputedStyle(document.body).getPropertyValue('--ink-soft').trim() || '#4A5D54';
  }

  function render(){
    const reports = WasteService.getAll();
    const color = textColor();
    Chart.defaults.color = color;
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

    // --- Category bar chart ---
    const byCat = EcoCalc.groupSum(reports, 'category');
    const catLabels = Object.keys(byCat);
    const catData = catLabels.map(k => +byCat[k].toFixed(1));
    catChart = upsertChart(catChart, 'categoryChart', {
      type:'bar',
      data:{ labels: catLabels, datasets:[{ label:'kg wasted', data:catData, backgroundColor: PALETTE, borderRadius:8, maxBarThickness:38 }] },
      options: baseOptions({ legend:false })
    });

    // --- Location doughnut chart ---
    const byLoc = EcoCalc.groupSum(reports, 'location');
    locChart = upsertChart(locChart, 'locationChart', {
      type:'doughnut',
      data:{ labels:Object.keys(byLoc), datasets:[{ data:Object.values(byLoc).map(v=>+v.toFixed(1)), backgroundColor: PALETTE, borderWidth:0 }] },
      options:{ ...baseOptions({ legend:true }), cutout:'62%' }
    });

    // --- Weekly trend line chart ---
    const weeks = last8Weeks(reports);
    trendChart = upsertChart(trendChart, 'trendChart', {
      type:'line',
      data:{ labels: weeks.map(w=>w.label), datasets:[{ label:'kg / week', data:weeks.map(w=>w.kg), borderColor:'#0FA3A3', backgroundColor:'rgba(15,163,163,.15)', fill:true, tension:.4, pointRadius:3 }] },
      options: baseOptions({ legend:false })
    });

    // --- Top reasons chart ---
    const byReason = EcoCalc.groupSum(reports, 'reason');
    const reasonLabels = Object.keys(byReason);
    reasonChart = upsertChart(reasonChart, 'reasonChart', {
      type:'bar',
      data:{ labels:reasonLabels, datasets:[{ label:'kg wasted', data:reasonLabels.map(k=>+byReason[k].toFixed(1)), backgroundColor:'#F2994A', borderRadius:8, maxBarThickness:30 }] },
      options:{ ...baseOptions({ legend:false }), indexAxis:'y' }
    });
  }

  function baseOptions({ legend }){
    return {
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ display: legend, position:'bottom', labels:{ boxWidth:10, padding:14 } } },
      scales:{ x:{ grid:{ display:false } }, y:{ grid:{ color:'rgba(0,0,0,.05)' }, beginAtZero:true } }
    };
  }

  function upsertChart(instance, canvasId, config){
    const el = document.getElementById(canvasId);
    if(!el) return instance;
    if(instance) instance.destroy();
    return new Chart(el.getContext('2d'), config);
  }

  return { init, render };
})();
