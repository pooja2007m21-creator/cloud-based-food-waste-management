/* ==========================================================================
   storage.js
   All persistence for this prototype goes through localStorage.
   In production, these functions would be swapped for calls to a cloud
   API (Firebase/Supabase/AWS) — the rest of the app never touches
   localStorage directly, only this module, so that swap stays contained.
   ========================================================================== */
const EcoStorage = (() => {
  const KEYS = {
    reports: 'ecobite_reports',
    achievements: 'ecobite_achievements',
    theme: 'ecobite_theme',
    seeded: 'ecobite_seeded'
  };

  function read(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(e){
      console.error('EcoStorage read failed for', key, e);
      return fallback;
    }
  }

  function write(key, value){
    try{
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    }catch(e){
      console.error('EcoStorage write failed for', key, e);
      return false;
    }
  }

  return {
    KEYS,
    getReports: () => read(KEYS.reports, []),
    saveReports: (reports) => write(KEYS.reports, reports),
    getAchievements: () => read(KEYS.achievements, {}),
    saveAchievements: (data) => write(KEYS.achievements, data),
    getTheme: () => read(KEYS.theme, 'light'),
    saveTheme: (theme) => write(KEYS.theme, theme),
    isSeeded: () => read(KEYS.seeded, false),
    setSeeded: () => write(KEYS.seeded, true)
  };
})();
