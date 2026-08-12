/* ==========================================================================
   waste-service.js
   Business-logic layer sitting between the UI components and EcoStorage.
   Swapping localStorage for a real cloud API later only means rewriting
   this file — components below never call localStorage directly.
   ========================================================================== */
const WasteService = (() => {
  const ACHIEVEMENT_DEFS = [
    { id:'first_report', icon:'🏆', name:'First Report', desc:'Submit your first waste report', test: r => r.length >= 1 },
    { id:'starter', icon:'🌱', name:'Sustainability Starter', desc:'Submit 5 reports', test: r => r.length >= 5 },
    { id:'data_contributor', icon:'📊', name:'Data Contributor', desc:'Report from 3+ locations', test: r => new Set(r.map(x=>x.location)).size >= 3 },
    { id:'champion', icon:'♻️', name:'Waste Reduction Champion', desc:'Achieve a 20%+ weekly reduction', test: r => EcoCalc.reductionPercent(r) >= 20 }
  ];

  function generateId(){
    const n = (WasteService.getAll().length + 1).toString().padStart(4, '0');
    return `EB-${n}`;
  }

  function getAll(){
    return EcoStorage.getReports().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function add(reportInput){
    const reports = EcoStorage.getReports();
    const report = {
      id: `EB-${(reports.length + 1).toString().padStart(4,'0')}`,
      ...reportInput,
      status: 'Reported',
      createdAt: EcoDateTime.nowTimestamp()
    };
    reports.push(report);
    EcoStorage.saveReports(reports);
    checkAchievements(reports);
    return report;
  }

  function updateStatus(id, status){
    const reports = EcoStorage.getReports();
    const idx = reports.findIndex(r => r.id === id);
    if(idx > -1){ reports[idx].status = status; EcoStorage.saveReports(reports); }
    return reports;
  }

  function checkAchievements(reports){
    const unlocked = EcoStorage.getAchievements();
    const newlyUnlocked = [];
    ACHIEVEMENT_DEFS.forEach(def => {
      if(!unlocked[def.id] && def.test(reports)){
        unlocked[def.id] = EcoDateTime.nowTimestamp();
        newlyUnlocked.push(def);
      }
    });
    if(newlyUnlocked.length) EcoStorage.saveAchievements(unlocked);
    return newlyUnlocked;
  }

  function seedDemoData(){
    if(EcoStorage.isSeeded()) return;
    const cats = ['🍚 Rice & Grains','🥗 Vegetables','🍎 Fruits','🍞 Bakery','🥛 Dairy','🍛 Prepared Food','🍱 Other'];
    const locs = ['College Canteen','Hostel','Cafeteria','Food Court','Campus Event'];
    const reasons = ['Overproduction','Excess food','Spoilage','Expired food','Poor storage','Leftovers'];
    const units = ['kg','portions','items'];
    const demo = [];
    for(let i=0;i<14;i++){
      const d = new Date();
      d.setDate(d.getDate() - Math.floor(Math.random()*27));
      demo.push({
        id:`EB-${(i+1).toString().padStart(4,'0')}`,
        category: cats[Math.floor(Math.random()*cats.length)],
        quantity: (Math.random()*8 + 1).toFixed(1),
        unit: units[Math.floor(Math.random()*units.length)],
        location: locs[Math.floor(Math.random()*locs.length)],
        date: d.toISOString().slice(0,10),
        time: `${String(Math.floor(Math.random()*12)+8).padStart(2,'0')}:00`,
        reason: reasons[Math.floor(Math.random()*reasons.length)],
        description: '',
        image: null,
        status: ['Reported','Under Review','Resolved'][Math.floor(Math.random()*3)],
        createdAt: d.toISOString()
      });
    }
    EcoStorage.saveReports(demo);
    EcoStorage.setSeeded();
  }

  return { getAll, add, updateStatus, checkAchievements, seedDemoData, ACHIEVEMENT_DEFS };
})();
