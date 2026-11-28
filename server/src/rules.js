/* Shared validation + priority score. Used by the browser (window.Rules) and the server (require). */
(function (root) {
  'use strict';

  var GENDERS = ['male', 'female', 'other'];
  var CLASSES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  var PARENT_STATUS = ['alive', 'deceased', 'away'];
  var OCCUPATIONS = ['daily_wage', 'farm_labour', 'farmer', 'small_business', 'private_job', 'govt_job', 'no_work', 'other'];
  var INCOMES = ['lt5', '5to10', '10to15', 'gt15'];
  var STATUSES = ['new', 'verified', 'selected', 'not_selected', 'paid'];

  // Verhoeff checksum tables (used by Aadhaar)
  var D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
  var P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];

  function verhoeff(num) {
    var c = 0, digits = String(num).split('').reverse();
    for (var i = 0; i < digits.length; i++) c = D[c][P[i % 8][parseInt(digits[i], 10)]];
    return c === 0;
  }

  function cleanDigits(v) { return String(v == null ? '' : v).replace(/[\s-]/g, ''); }
  function str(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function isAadhaar(v) { return /^\d{12}$/.test(cleanDigits(v)); }
  function isPhone(v) { v = cleanDigits(v).replace(/^(\+?91)(?=\d{10}$)/, ''); return /^[6-9]\d{9}$/.test(v); }
  function normPhone(v) { return cleanDigits(v).replace(/^(\+?91)(?=\d{10}$)/, ''); }
  function isName(v, min) { v = str(v); return v.length >= (min || 2) && v.length <= 100 && !/[<>{}\d]/.test(v); }
  function intIn(v, lo, hi) { var s = str(v); if (!/^\d{1,3}$/.test(s)) return false; var n = +s; return n >= lo && n <= hi; }
  function absent(s) { return s === 'deceased' || s === 'away'; }

  /** Normalise raw input into a clean application object. */
  function normalize(raw) {
    raw = raw || {};
    return {
      student_name: str(raw.student_name),
      gender: str(raw.gender),
      age: str(raw.age),
      school: str(raw.school),
      class_name: str(raw.class_name),
      village: str(raw.village) || 'Rentala',
      aadhaar: cleanDigits(raw.aadhaar),
      father_name: str(raw.father_name),
      father_status: str(raw.father_status),
      mother_name: str(raw.mother_name),
      mother_status: str(raw.mother_status),
      guardian_name: str(raw.guardian_name),
      guardian_relation: str(raw.guardian_relation),
      occupation: str(raw.occupation),
      phone: normPhone(raw.phone),
      family_members: str(raw.family_members),
      children_in_school: str(raw.children_in_school),
      income: str(raw.income),
      consent: raw.consent === true || raw.consent === 'on' || raw.consent === 'true'
    };
  }

  /** Returns { field: errorKey } — empty object means valid. */
  function validate(a) {
    var e = {};
    function req(f) { if (!a[f]) { e[f] = 'err_required'; return false; } return true; }
    function maxLen(f, n) { if (a[f] && a[f].length > n) e[f] = 'err_too_long'; }

    if (req('student_name') && !isName(a.student_name)) e.student_name = 'err_name';
    if (req('gender') && GENDERS.indexOf(a.gender) < 0) e.gender = 'err_required';
    if (req('age') && !intIn(a.age, 3, 21)) e.age = 'err_age';
    if (req('school') && a.school.length < 2) e.school = 'err_required';
    maxLen('school', 150);
    if (req('class_name') && CLASSES.indexOf(a.class_name) < 0) e.class_name = 'err_required';
    if (!isName(a.village)) e.village = 'err_name';
    if (req('aadhaar') && !isAadhaar(a.aadhaar)) e.aadhaar = 'err_aadhaar';

    if (a.father_name && !isName(a.father_name)) e.father_name = 'err_name';
    if (req('father_status') && PARENT_STATUS.indexOf(a.father_status) < 0) e.father_status = 'err_required';
    if (a.mother_name && !isName(a.mother_name)) e.mother_name = 'err_name';
    if (req('mother_status') && PARENT_STATUS.indexOf(a.mother_status) < 0) e.mother_status = 'err_required';
    if (a.father_status === 'alive' && !a.father_name) e.father_name = 'err_required';
    if (a.mother_status === 'alive' && !a.mother_name) e.mother_name = 'err_required';

    if (absent(a.father_status) && absent(a.mother_status)) {
      if (!isName(a.guardian_name)) e.guardian_name = 'err_guardian';
      if (!a.guardian_relation) e.guardian_relation = 'err_guardian';
    } else if (a.guardian_name && !isName(a.guardian_name)) {
      e.guardian_name = 'err_name';
    }
    maxLen('guardian_relation', 50);

    if (req('occupation') && OCCUPATIONS.indexOf(a.occupation) < 0) e.occupation = 'err_required';
    if (req('phone') && !isPhone(a.phone)) e.phone = 'err_phone';

    if (req('family_members') && !intIn(a.family_members, 1, 30)) e.family_members = 'err_number';
    if (req('children_in_school') && !intIn(a.children_in_school, 1, 15)) e.children_in_school = 'err_number';
    if (!e.family_members && !e.children_in_school && +a.children_in_school > +a.family_members) e.children_in_school = 'err_children';
    if (req('income') && INCOMES.indexOf(a.income) < 0) e.income = 'err_required';
    if (!a.consent) e.consent = 'err_consent';
    return e;
  }

  /** Priority score 0–100: lower income, absent parents, more school children ⇒ higher. */
  function score(a) {
    var income = { lt5: 40, '5to10': 28, '10to15': 14, gt15: 0 }[a.income] || 0;
    var gone = (absent(a.father_status) ? 1 : 0) + (absent(a.mother_status) ? 1 : 0);
    var parents = gone === 2 ? 35 : gone === 1 ? 20 : 0;
    var children = Math.min(20, Math.max(0, (parseInt(a.children_in_school, 10) || 0) * 5));
    var work = ['daily_wage', 'farm_labour', 'no_work'].indexOf(a.occupation) >= 0 ? 5 : 0;
    return { total: income + parents + children + work, income: income, parents: parents, children: children, work: work };
  }

  function category(a) {
    var gone = (absent(a.father_status) ? 1 : 0) + (absent(a.mother_status) ? 1 : 0);
    return gone === 2 ? 'orphan' : gone === 1 ? 'single_parent' : 'both_parents';
  }

  var api = {
    GENDERS: GENDERS, CLASSES: CLASSES, PARENT_STATUS: PARENT_STATUS, OCCUPATIONS: OCCUPATIONS,
    INCOMES: INCOMES, STATUSES: STATUSES,
    verhoeff: verhoeff, isAadhaar: isAadhaar, isPhone: isPhone, normalize: normalize,
    validate: validate, score: score, category: category
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rules = api;
})(this);
