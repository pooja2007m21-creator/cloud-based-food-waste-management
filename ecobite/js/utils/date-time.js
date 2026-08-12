/* ==========================================================================
   date-time.js — clock, formatting, and date-range helpers
   ========================================================================== */
const EcoDateTime = (() => {
  const DAY_MS = 24 * 60 * 60 * 1000;

  function startOfWeek(d = new Date()){
    const date = new Date(d);
    const day = date.getDay();
    date.setHours(0,0,0,0);
    date.setDate(date.getDate() - day);
    return date;
  }

  function startOfMonth(d = new Date()){
    const date = new Date(d);
    date.setHours(0,0,0,0);
    date.setDate(1);
    return date;
  }

  function isWithin(dateStr, sinceDate){
    const d = new Date(dateStr);
    return d >= sinceDate;
  }

  function formatDate(dateStr){
    const d = new Date(dateStr);
    if(isNaN(d)) return dateStr;
    return d.toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' });
  }

  function nowTimestamp(){
    return new Date().toISOString();
  }

  function startClock(el){
    function tick(){
      const now = new Date();
      const date = now.toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' });
      const time = now.toLocaleTimeString(undefined, { hour:'2-digit', minute:'2-digit', second:'2-digit' });
      if(el) el.textContent = `${date} · ${time}`;
    }
    tick();
    return setInterval(tick, 1000);
  }

  return { DAY_MS, startOfWeek, startOfMonth, isWithin, formatDate, nowTimestamp, startClock };
})();
