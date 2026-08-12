/* ==========================================================================
   validation.js — pure validation functions for the report form
   ========================================================================== */
const EcoValidate = (() => {
  function required(value){
    return value !== undefined && value !== null && String(value).trim() !== '';
  }

  function positiveNumber(value){
    const n = Number(value);
    return !isNaN(n) && n > 0;
  }

  function notFutureDate(dateStr){
    if(!dateStr) return false;
    const picked = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0,0,0,0);
    return picked <= today;
  }

  /**
   * Validates the full report payload.
   * Returns { valid: boolean, errors: { field: message } }
   */
  function validateReport(data){
    const errors = {};
    if(!required(data.category)) errors.category = 'Choose a food category.';
    if(!positiveNumber(data.quantity)) errors.quantity = 'Enter a quantity greater than 0.';
    if(!required(data.unit)) errors.unit = 'Choose a unit.';
    if(!required(data.location)) errors.location = 'Choose a location.';
    if(!required(data.date)) errors.date = 'Pick a date.';
    else if(!notFutureDate(data.date)) errors.date = 'Date cannot be in the future.';
    if(!required(data.time)) errors.time = 'Pick a time.';
    if(!required(data.reason)) errors.reason = 'Choose a reason for the waste.';
    return { valid: Object.keys(errors).length === 0, errors };
  }

  return { required, positiveNumber, notFutureDate, validateReport };
})();
