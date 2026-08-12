/* ==========================================================================
   report-form.js — the food waste reporting form
   ========================================================================== */
const ReportForm = (() => {
  let form, categoryChips, reasonChips, fileInput, filePreview, selectedImage = null;

  function init(){
    form = document.getElementById('reportForm');
    if(!form) return;
    categoryChips = document.getElementById('categoryChips');
    reasonChips = document.getElementById('reasonChips');
    fileInput = document.getElementById('reportImage');
    filePreview = document.getElementById('filePreview');

    document.getElementById('dateInput').value = new Date().toISOString().slice(0,10);
    document.getElementById('dateInput').max = new Date().toISOString().slice(0,10);
    const now = new Date();
    document.getElementById('timeInput').value = now.toTimeString().slice(0,5);

    categoryChips.addEventListener('click', (e) => selectChip(e, categoryChips, 'category'));
    reasonChips.addEventListener('click', (e) => selectChip(e, reasonChips, 'reason'));

    fileInput.addEventListener('change', handleFile);
    form.addEventListener('submit', handleSubmit);
    document.getElementById('useLocationBtn').addEventListener('click', useApproxLocation);
  }

  function selectChip(e, group, field){
    const chip = e.target.closest('.chip');
    if(!chip) return;
    [...group.children].forEach(c => c.classList.remove('selected'));
    chip.classList.add('selected');
    group.dataset.value = chip.dataset.value;
    clearError(field);
  }

  function handleFile(){
    const file = fileInput.files[0];
    if(!file){ filePreview.innerHTML = ''; selectedImage = null; return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      selectedImage = e.target.result;
      filePreview.innerHTML = `<img src="${selectedImage}" alt="Uploaded food waste preview">`;
    };
    reader.readAsDataURL(file);
  }

  function useApproxLocation(){
    if(!navigator.geolocation){
      EcoNotify.show('Geolocation is not supported by this browser.', 'warn');
      return;
    }
    navigator.geolocation.getCurrentPosition((pos) => {
      // Round coordinates to ~1.1km precision — approximate only, never store exact position.
      const lat = pos.coords.latitude.toFixed(2);
      const lng = pos.coords.longitude.toFixed(2);
      document.getElementById('geoNote').textContent = `Approximate location captured (${lat}, ${lng}) — precise coordinates are not stored.`;
      EcoNotify.show('Approximate location captured for this report.', 'info');
    }, () => {
      EcoNotify.show('Location permission denied or unavailable.', 'warn');
    }, { enableHighAccuracy:false, timeout:6000 });
  }

  function clearError(field){
    const el = document.querySelector(`[data-field="${field}"]`);
    if(el){ el.classList.remove('has-error'); const em = el.querySelector('.error-msg'); if(em) em.textContent=''; }
  }

  function showErrors(errors){
    document.querySelectorAll('.field').forEach(f => { f.classList.remove('has-error'); const em=f.querySelector('.error-msg'); if(em) em.textContent=''; });
    Object.entries(errors).forEach(([field, msg]) => {
      const el = document.querySelector(`[data-field="${field}"]`);
      if(el){ el.classList.add('has-error'); const em = el.querySelector('.error-msg'); if(em) em.textContent = msg; }
    });
  }

  function collect(){
    return {
      category: categoryChips.dataset.value || '',
      quantity: document.getElementById('quantityInput').value,
      unit: document.getElementById('unitInput').value,
      location: document.getElementById('locationInput').value,
      date: document.getElementById('dateInput').value,
      time: document.getElementById('timeInput').value,
      reason: reasonChips.dataset.value || '',
      description: document.getElementById('descriptionInput').value.trim(),
      image: selectedImage
    };
  }

  function handleSubmit(e){
    e.preventDefault();
    const data = collect();
    const { valid, errors } = EcoValidate.validateReport(data);
    if(!valid){ showErrors(errors); EcoNotify.show('Please fix the highlighted fields.', 'error'); return; }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    setTimeout(() => { // simulate a brief cloud-sync moment for realism
      const report = WasteService.add(data);
      EcoNotify.show(`Report ${report.id} submitted successfully.`, 'success');

      const newAch = WasteService.checkAchievements(WasteService.getAll());
      newAch.forEach(a => EcoNotify.show(`Achievement unlocked: ${a.icon} ${a.name}`, 'success'));

      resetForm();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Report';
      document.dispatchEvent(new CustomEvent('ecobite:report-added'));
      EcoApp.navigate('dashboard');
    }, 500);
  }

  function resetForm(){
    form.reset();
    [categoryChips, reasonChips].forEach(g => { g.dataset.value=''; [...g.children].forEach(c=>c.classList.remove('selected')); });
    filePreview.innerHTML = ''; selectedImage = null;
    document.getElementById('geoNote').textContent = '';
    document.getElementById('dateInput').value = new Date().toISOString().slice(0,10);
  }

  return { init };
})();
