
/* =================================================================
   CONFIGURATIE
   Pas onderstaand object aan voor jouw school of vereniging.
   Raak niets aan onder "EINDE CONFIGURATIE".
   ================================================================= */
const CONFIG = {

  /* -Evenement -------------------------------------------------- */
  event: {
    organization: 'OBS Bargerpaske',
    edition:      '2026',
    name:         'Avondvierdaagse',
    dateLabel:    '2 - 5 juni 2026',
    logoUrl:      '',   // URL naar schoollogo (PNG/SVG). Leeg = geen logo.
  },

  /* -Dagen (volgorde = weergavevolgorde in de dagplanning) ------ */
  days: [
    { key: 'dinsdag',   label: 'Dinsdag 2 juni',   date: '2026-06-02' },
    { key: 'woensdag',  label: 'Woensdag 3 juni',  date: '2026-06-03' },
    { key: 'donderdag', label: 'Donderdag 4 juni', date: '2026-06-04' },
    { key: 'vrijdag',   label: 'Vrijdag 5 juni',   date: '2026-06-05' },
  ],

  /* -Groepen ---------------------------------------------------- */
  groups: [
    { value: '1/2A', label: 'Groep 1/2A', price: 3.00, distanceFixed: 5,  requiresGuide: true, daysAllowed: ['dinsdag'] },
    { value: '1/2B', label: 'Groep 1/2B', price: 3.00, distanceFixed: 5,  requiresGuide: true, daysAllowed: ['dinsdag'] },
    { value: '3',    label: 'Groep 3',    price: 5.00, distanceFixed: 5 },
    { value: '4',    label: 'Groep 4',    price: 5.00, distanceFixed: 5 },
    { value: '5',    label: 'Groep 5',    price: 5.00, distanceFixed: 5 },
    { value: '6',    label: 'Groep 6',    price: 5.00, distanceFixed: 5 },
    { value: '7',    label: 'Groep 7',    price: 5.00, distanceFixed: 10 },
    { value: '8',    label: 'Groep 8',    price: 5.00, distanceFixed: 10 },
  ],

  /* -Begeleiders ------------------------------------------------ */
  guides: {
    max:                  2,
    roles:                ['Meelopen', 'Pauzepost'],
    meeloopPriceGroup12:  1.00,   // groep 1/2: loopt alleen op dinsdag (1 avond), direct betaald
    meeloopPriceOther:    5.00,   // groepen 3-8: 4 avonden, pas betalen bij definitieve inplanning
  },

  /* -Betaling --------------------------------------------------- */
  payment: {
    ideal:        true,
    idealFee:     0.39,
    bankTransfer: true,
  },

  /* -Contactvelden --------------------------------------------- */
  contact: {
    phone: true,   // true = telefoonnummer tonen en verplichten
  },

  /* -Sluiting --------------------------------------------------*/
  closing: {
    date: '2026-04-30',   // Inclusief deze datum; daarna geen aanmeldingen meer
  },

  /* -Koppelingen ------------------------------------------------ */
  webhook: {
    submit:   'https://engine.wiltek.nl/webhook/avond4daagse/inschrijving',
    thankYou: 'https://bargerpaske.nl/avondvierdaagse-bedankt',
  },

};
/* =================== EINDE CONFIGURATIE ========================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ----- Aanmeldperiode check ------------------------------------- */
  const closingDate = new Date(CONFIG.closing.date);
  closingDate.setHours(23, 59, 59, 999);   // t/m einde van de sluitingsdag
  if (new Date() > closingDate) {
    const formEl       = document.getElementById('avondvierdaagseForm');
    const indicatorEl  = document.getElementById('stepIndicator');
    if (formEl)      formEl.classList.add('av4d-hidden');
    if (indicatorEl) indicatorEl.classList.add('av4d-hidden');

    const gesloten = document.createElement('div');
    gesloten.className = 'step-panel';
    gesloten.style.cssText = 'text-align:center;padding:36px 24px;';
    gesloten.innerHTML = `
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#c7027f"
           stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
           style="margin:0 auto 16px;display:block" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
      <h2 style="font-size:18px;font-weight:800;color:#0d3676;margin-bottom:8px">
        Aanmelding gesloten
      </h2>
      <p style="color:#617080;font-size:14px;max-width:320px;margin:0 auto">
        De aanmeldperiode voor de Avondvierdaagse Bargerpaske 2026 is gesloten op
        <strong>30 april 2026</strong>. Aanmelden is niet meer mogelijk.
      </p>
    `;
    if (indicatorEl) indicatorEl.parentNode.insertBefore(gesloten, indicatorEl);
    else document.querySelector('.wrap.av4d-form')?.appendChild(gesloten);
    return;
  }
  /* ---------------------------------------------------------------- */

  const GROUP12 = CONFIG.groups.filter(g => g.requiresGuide).map(g => g.value);
  const PRICES  = Object.fromEntries(CONFIG.groups.map(g => [g.value, g.price]));
  const TODAY   = new Date().toISOString().split('T')[0];  // YYYY-MM-DD voor date-inputs
  const KLEDINGMAAT_12   = ['116', '128', '140', '152'];
  const KLEDINGMAAT_3_8  = ['128', '140', '152', '164', 'S', 'M'];

  /* -Paginateksten uit CONFIG ---------------------------------- */
  const pageTitle = document.getElementById('pageTitle');
  const heroTitle = document.getElementById('heroTitle');
  const heroDate  = document.getElementById('heroDateLabel');
  if (pageTitle) pageTitle.textContent = 'Aanmelding ' + CONFIG.event.name + ' \u00b7 ' + CONFIG.event.organization;
  if (heroTitle) heroTitle.textContent = CONFIG.event.name + ' ' + CONFIG.event.organization + ' ' + CONFIG.event.edition;
  if (heroDate)  heroDate.textContent  = CONFIG.event.dateLabel;

  /* -Logo in hero -------------------------------------------- */
  const heroIconWrap = document.getElementById('heroIconWrap');
  if (heroIconWrap && !heroIconWrap.children.length) {
    // Geen inline SVG aanwezig: laad via URL of gebruik standaard icoon
    if (CONFIG.event.logoUrl) {
      const img = document.createElement('img');
      img.src = CONFIG.event.logoUrl;
      img.alt = CONFIG.event.organization;
      heroIconWrap.appendChild(img);
      heroIconWrap.classList.add('has-logo');
    } else {
      heroIconWrap.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#fff" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
    }
  }

  /* -Subtitle begeleiders uit CONFIG --------------------------- */
  const guideSubtitle = document.getElementById('guidesSectionSubtitle');
  if (guideSubtitle) guideSubtitle.textContent = 'Geef aan waar u eventueel beschikbaar voor bent';

  /* -Betaalopties bouwen -------------------------------------- */
  const paymentOptions = document.getElementById('paymentOptions');
  if (paymentOptions) {
    let isFirst = true;
    function makePaymentOption(value, iconSvg, title, subtitle, feeHtml) {
      const lbl = document.createElement('label');
      lbl.className = 'payment-option' + (isFirst ? ' selected' : '');
      lbl.innerHTML = `
        <input type="radio" name="payment" value="${value}"${isFirst ? ' checked' : ''} />
        <div class="payment-icon-box">${iconSvg}</div>
        <div class="payment-text">
          <strong>${title}</strong>
          <small>${subtitle}</small>
          ${feeHtml ? '<span class="fee-note">' + feeHtml + '</span>' : ''}
        </div>
        <svg class="payment-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
      `;
      lbl.querySelector('input').addEventListener('change', () => {
        paymentOptions.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
        lbl.classList.add('selected');
      });
      paymentOptions.appendChild(lbl);
      isFirst = false;
    }
    if (CONFIG.payment.ideal) {
      makePaymentOption(
        'ideal',
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
        'iDEAL\u00a0/\u00a0WERO',
        'Direct en veilig betalen',
        '+ \u20ac\u00a0' + CONFIG.payment.idealFee.toFixed(2).replace('.', ',') + ' transactiekosten'
      );
    }
    if (CONFIG.payment.bankTransfer) {
      makePaymentOption(
        'overboeking',
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
        'Bankoverschrijving',
        'Handmatige betaling achteraf',
        null
      );
    }
  }

  /* ===================== MULTI-STEP LOGICA ===================== */
  const TOTAL_STEPS  = 4;
  const STEP_LABELS  = ['Contact', 'Deelnemers', 'Begeleiders', 'Betaling'];
  let   currentStep  = 1;

  const stepIndicator = document.getElementById('stepIndicator');
  const prevBtn       = document.getElementById('prevBtn');
  const nextBtn       = document.getElementById('nextBtn');
  const submitBtn     = document.getElementById('submitBtn');

  function buildStepIndicator() {
    stepIndicator.innerHTML = '';
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const isDone   = i < currentStep;
      const isActive = i === currentStep;

      const node = document.createElement('div');
      node.className = 'step-node' + (isActive ? ' active' : isDone ? ' done' : '');

      const circle = document.createElement('div');
      circle.className = 'step-circle' + (isActive ? ' active' : isDone ? ' done' : '');
      circle.setAttribute('aria-label', 'Stap ' + i + ': ' + STEP_LABELS[i - 1] + (isDone ? ' (afgerond)' : isActive ? ' (huidig)' : ''));
      if (isDone) {
        circle.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
      } else {
        circle.textContent = i;
      }

      node.appendChild(circle);
      stepIndicator.appendChild(node);

      if (i < TOTAL_STEPS) {
        const conn = document.createElement('div');
        conn.className = 'step-connector' + (isDone ? ' done' : '');
        stepIndicator.appendChild(conn);
      }
    }
  }

  function showStep(n) {
    for (let i = 1; i <= TOTAL_STEPS; i++) {
      const panel = document.getElementById('step-panel-' + i);
      if (panel) panel.hidden = (i !== n);
    }
    prevBtn.hidden   = (n === 1);
    nextBtn.hidden   = (n === TOTAL_STEPS);
    submitBtn.hidden = (n !== TOTAL_STEPS);
    currentStep = n;
    if (n === 2 && getParticipants().length === 0) addParticipant();
    buildStepIndicator();
    notifyResize();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.parent?.postMessage({ type: 'scrollTop' }, '*');
  }

  /* ===================== IFRAME HOOGTE SYNC ===================== */
  function notifyResize() {
    window.parent.postMessage(
      { type: 'iframeResize', height: document.documentElement.scrollHeight }, '*'
    );
  }

  /* ===================== HELPERS ===================== */
  function formatEuro(amount) {
    return '\u20ac\u00a0' + amount.toFixed(2).replace('.', ',');
  }
  function getParticipants() {
    return Array.from(document.getElementById('participantsContainer').querySelectorAll('.participant-item'));
  }
  function hasGroup12() {
    return getParticipants().some(p => GROUP12.includes(p.querySelector('.child-group').value));
  }
  /* BUGFIX-001: geboortedatum + shirtmaat alleen verplicht als meeloper */
  function guideHasAnyMeeloper() {
    const container = document.getElementById('guideAvailabilityContainer');
    if (!container) return false;
    return !!container.querySelector('.beschikbaar-meeloper:checked');
  }
  function extraGuideHasAnyMeeloper() {
    const container = document.getElementById('extraGuideAvailabilityContainer');
    if (!container) return false;
    return !!container.querySelector('.extra-beschikbaar-meeloper:checked');
  }

  /* ---- Shirt-logica: groep 1/2 meelopers dragen eigen shirt ---- */
  function guideNeedsShirt(type) {
    const containerId = type === 'extra' ? 'extraGuideAvailabilityContainer' : 'guideAvailabilityContainer';
    const cardClass   = type === 'extra' ? '.extra-avail-card' : '.guide-avail-card';
    const meelClass   = type === 'extra' ? '.extra-beschikbaar-meeloper' : '.beschikbaar-meeloper';
    const hoofdClass  = type === 'extra' ? '.extra-beschikbaar-hoofdbegeleider' : '.beschikbaar-hoofdbegeleider';
    const container   = document.getElementById(containerId);
    if (!container) return true;
    const cards        = Array.from(container.querySelectorAll(cardClass));
    const participants = getParticipants();
    let anyChecked = false;
    let onlyGroup12Meeloper = true;
    cards.forEach((card, i) => {
      const groep = participants[i]?.querySelector('.child-group')?.value ?? '';
      const meel  = card.querySelector(meelClass)?.checked ?? false;
      const hoofd = card.querySelector(hoofdClass)?.checked ?? false;
      if (meel) { anyChecked = true; if (!GROUP12.includes(groep)) onlyGroup12Meeloper = false; }
      if (hoofd) { anyChecked = true; onlyGroup12Meeloper = false; }
    });
    if (!anyChecked) return true;
    return !onlyGroup12Meeloper;
  }

  function updateGuideShirtVisibility() {
    const mainWrap  = document.getElementById('guide-kledingmaat-wrap');
    const mainHint  = document.getElementById('guide-shirt-hint');
    const extraWrap = document.getElementById('extra-guide-kledingmaat-wrap');
    const extraHint = document.getElementById('extra-guide-shirt-hint');
    if (mainWrap) {
      const needs = guideNeedsShirt('main');
      mainWrap.classList.toggle('av4d-hidden', !needs);
      if (mainHint) mainHint.style.display = !needs ? '' : 'none';
      if (!needs) { const s = document.getElementById('guide-kledingmaat'); if (s) { s.value = ''; refreshCustomSelect?.(s); } }
    }
    if (extraWrap && !document.getElementById('extraGuideSection')?.hidden) {
      const needs = guideNeedsShirt('extra');
      extraWrap.classList.toggle('av4d-hidden', !needs);
      if (extraHint) extraHint.style.display = !needs ? '' : 'none';
      if (!needs) { const s = document.getElementById('extra-guide-kledingmaat'); if (s) { s.value = ''; refreshCustomSelect?.(s); } }
    }
  }

  function getChildFullName(p) {
    const first = p.querySelector('.child-firstname')?.value.trim() ?? '';
    const last  = p.querySelector('.child-lastname')?.value.trim()  ?? '';
    return [first, last].filter(Boolean).join(' ');
  }

  /* -Contactveld zichtbaarheid --------------------------------- */
  const phoneField = document.getElementById('phoneField');
  if (phoneField) phoneField.hidden = !CONFIG.contact.phone;

  /* ===================== DEELNEMERS ===================== */
  const participantsContainer = document.getElementById('participantsContainer');
  const participantsEmpty     = document.getElementById('participantsEmpty');
  const guide12Line           = document.getElementById('guide12Line');

  function updateParticipantNumbers() {
    getParticipants().forEach((item, i) => {
      const tag = item.querySelector('.participant-tag');
      if (tag) tag.textContent = 'Kind ' + (i + 1);
    });
    participantsEmpty.hidden = getParticipants().length > 0;
  }

  function updateDistanceField(item) {
    const group      = item.querySelector('.child-group').value;
    const distSelect = item.querySelector('.distance-select');
    const distFixed  = item.querySelector('.distance-fixed');
    const hint       = item.querySelector('.group12-hint');
    const groupCfg   = CONFIG.groups.find(g => g.value === group);

    if (!groupCfg) {
      distSelect.innerHTML = '<option value="">Kies afstand</option>';
      distSelect.disabled = true; distSelect.hidden = false; distFixed.hidden = true;
      if (hint) hint.hidden = true;
      refreshCustomSelect(distSelect);
    } else if (groupCfg.distanceFixed !== undefined) {
      distSelect.hidden = true; distFixed.hidden = false;
      distFixed.value = groupCfg.distanceFixed + ' km';
      refreshCustomSelect(distSelect);
      if (hint) {
        hint.hidden = !groupCfg.daysAllowed;
        if (groupCfg.daysAllowed) {
          const dagLabel = CONFIG.days.find(d => d.key === groupCfg.daysAllowed[0])?.label ?? groupCfg.daysAllowed[0];
          hint.textContent = 'Loopt alleen op ' + dagLabel.toLowerCase() + '.';
        }
      }
    } else if (groupCfg.distanceOptions) {
      distSelect.innerHTML = '';
      groupCfg.distanceOptions.forEach(km => {
        const opt = document.createElement('option');
        opt.value = opt.textContent = km + ' km';
        distSelect.appendChild(opt);
      });
      distSelect.disabled = false; distSelect.hidden = false; distFixed.hidden = true;
      if (hint) hint.hidden = true;
      refreshCustomSelect(distSelect);
    }

    updateKledingmaatField(item);
    updateCostOverview();
    checkGroup12Warning();
  }

  function updateKledingmaatField(item) {
    const group  = item.querySelector('.child-group').value;
    const select = item.querySelector('.child-kledingmaat');
    if (!select) return;
    const isGroup12 = GROUP12.includes(group);
    const opties    = isGroup12 ? KLEDINGMAAT_12 : KLEDINGMAAT_3_8;
    const curVal    = select.value;
    select.innerHTML = '<option value="">Selecteer maat</option>';
    opties.forEach(m => {
      const opt = document.createElement('option');
      opt.value = opt.textContent = m;
      if (m === curVal) opt.selected = true;
      select.appendChild(opt);
    });
    refreshCustomSelect(select);
  }

  /* ===================== CUSTOM SELECT ===================== */
  function buildCselOptions(panel, select) {
    panel.innerHTML = '';
    const curVal = select.value;
    Array.from(select.options).forEach(opt => {
      const div = document.createElement('div');
      div.className = 'csel-option' + (opt.value === '' ? ' placeholder-opt' : '') + (opt.value === curVal ? ' selected' : '');
      div.textContent = opt.text;
      div.dataset.value = opt.value;
      panel.appendChild(div);
    });
  }

  function wrapSelect(select) {
    if (select.dataset.cselHidden) return; // already wrapped
    select.dataset.cselHidden = '1';

    const wrapper = document.createElement('div');
    wrapper.className = 'csel';
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);

    const trigger = document.createElement('div');
    trigger.className = 'csel-trigger' + (select.disabled ? ' disabled' : '');
    trigger.tabIndex = select.disabled ? -1 : 0;

    const textSpan = document.createElement('span');
    const selOpt = select.options[select.selectedIndex];
    const isPlaceholder = !selOpt || selOpt.value === '';
    textSpan.className = 'csel-trigger-text' + (isPlaceholder ? ' placeholder' : '');
    textSpan.textContent = selOpt ? selOpt.text : '';
    trigger.appendChild(textSpan);

    const panel = document.createElement('div');
    panel.className = 'csel-panel';
    buildCselOptions(panel, select);

    wrapper.appendChild(trigger);
    wrapper.appendChild(panel);

    function openPanel() {
      if (trigger.classList.contains('disabled')) return;
      // close all other panels first
      document.querySelectorAll('.csel-panel.open').forEach(p => {
        if (p !== panel) {
          p.classList.remove('open');
          p.previousElementSibling?.classList.remove('open');
          p.closest('details.day-accordion')?.style.removeProperty('overflow');
        }
      });
      buildCselOptions(panel, select); // refresh in case options changed
      panel.classList.toggle('open');
      trigger.classList.toggle('open', panel.classList.contains('open'));
      // allow accordion to overflow when panel is open
      const accordion = wrapper.closest('details.day-accordion');
      if (accordion) accordion.style.overflow = panel.classList.contains('open') ? 'visible' : '';
    }

    trigger.addEventListener('click', openPanel);
    trigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPanel(); }
      if (e.key === 'Escape') { panel.classList.remove('open'); trigger.classList.remove('open'); }
    });

    panel.addEventListener('click', e => {
      const opt = e.target.closest('.csel-option');
      if (!opt) return;
      select.value = opt.dataset.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      textSpan.textContent = opt.textContent;
      textSpan.classList.toggle('placeholder', opt.dataset.value === '');
      panel.classList.remove('open');
      trigger.classList.remove('open');
      buildCselOptions(panel, select);
      wrapper.closest('details.day-accordion')?.style.removeProperty('overflow');
    });

    // store refs for refresh
    wrapper._cselTriggerText = textSpan;
    wrapper._cselTrigger = trigger;
    wrapper._cselPanel = panel;
    select._cselWrapper = wrapper;
  }

  function refreshCustomSelect(select) {
    const wrapper = select._cselWrapper;
    if (!wrapper) return;
    const { _cselTriggerText: textSpan, _cselTrigger: trigger, _cselPanel: panel } = wrapper;
    buildCselOptions(panel, select);
    const selOpt = select.options[select.selectedIndex];
    textSpan.textContent = selOpt ? selOpt.text : '';
    textSpan.classList.toggle('placeholder', !selOpt || selOpt.value === '');
    trigger.classList.toggle('disabled', select.disabled);
    trigger.tabIndex = select.disabled ? -1 : 0;
    wrapper.hidden = select.hidden; // sync hidden state met native select
  }

  // Close panels on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.csel')) {
      document.querySelectorAll('.csel-panel.open').forEach(p => {
        p.classList.remove('open');
        p.previousElementSibling?.classList.remove('open');
        p.closest('details.day-accordion')?.style.removeProperty('overflow');
      });
    }
  });

  function extractLastName(fullName) {
    const parts = fullName.trim().split(/\s+/);
    return parts.length >= 2 ? parts.slice(1).join(' ') : '';
  }

  function addParticipant() {
    const clone = document.getElementById('participantTemplate').content.cloneNode(true);
    const item  = clone.querySelector('.participant-item');

    const groupSelect = item.querySelector('.child-group');
    CONFIG.groups.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.value; opt.textContent = g.label;
      groupSelect.appendChild(opt);
    });

    item.querySelector('.remove-participant').addEventListener('click', () => {
      item.remove();
      updateParticipantNumbers();
      updateCostOverview();
      rebuildGuideAvailability();
      checkGroup12Warning();
      notifyResize();
    });
    item.querySelector('.child-group').addEventListener('change', () => {
      updateDistanceField(item);
      rebuildGuideAvailability();
    });

    const firstInput = item.querySelector('.child-firstname');
    const lastInput  = item.querySelector('.child-lastname');
    lastInput.addEventListener('focus', function() { this.select(); });
    firstInput.addEventListener('input', () => { updateCostOverview(); rebuildGuideAvailability(); });
    lastInput.addEventListener('input', function() {
      updateCostOverview(); rebuildGuideAvailability();
    });

    // Auto-fill achternaam
    const existingKids = getParticipants();
    let lastName = '';
    if (existingKids.length > 0) {
      lastName = existingKids[existingKids.length - 1].querySelector('.child-lastname')?.value.trim() ?? '';
    } else {
      lastName = document.getElementById('parent-achternaam').value.trim();
    }
    if (lastName) lastInput.value = lastName;
    // Stel max-datum in voor geboortedatum kind
    const gbEl = item.querySelector('.child-geboortedatum');
    if (gbEl) gbEl.max = TODAY;

    participantsContainer.appendChild(item);
    item.querySelectorAll('select').forEach(wrapSelect);
    updateParticipantNumbers();
    updateCostOverview();
    notifyResize();
  }
  document.getElementById('addParticipantBtn').addEventListener('click', addParticipant);

  /* ===================== BEGELEIDERS ===================== */
  function rebuildGuideAvailability() {
    const container = document.getElementById('guideAvailabilityContainer');
    if (!container) return;

    // Sla huidige vinkjesstatus op
    const saved = {};
    container.querySelectorAll('.guide-avail-card').forEach(card => {
      const idx = card.dataset.childIndex;
      saved[idx] = {
        meeloper:        card.querySelector('.beschikbaar-meeloper')?.checked        ?? false,
        hoofdbegeleider: card.querySelector('.beschikbaar-hoofdbegeleider')?.checked ?? false,
      };
    });

    container.innerHTML = '';
    const participants = getParticipants();

    participants.forEach((p, i) => {
      const voornaam   = p.querySelector('.child-firstname').value.trim() || 'Kind\u00a0' + (i + 1);
      const achternaam = p.querySelector('.child-lastname').value.trim();
      const naam       = achternaam ? voornaam + ' ' + achternaam : voornaam;
      const groep      = p.querySelector('.child-group').value;
      const groepCfg   = CONFIG.groups.find(g => g.value === groep);
      const groepLabel = groepCfg?.label ?? '';

      const card = document.createElement('div');
      card.className = 'guide-avail-card';
      card.dataset.childIndex = i;

      const nameEl = document.createElement('div');
      nameEl.className = 'guide-avail-name';
      nameEl.textContent = naam + (groepLabel ? '\u00a0\u00b7\u00a0' + groepLabel : '');
      card.appendChild(nameEl);

      // Meeloper checkbox
      const meeloperLabel = document.createElement('label');
      meeloperLabel.className = 'checkbox-option';
      const meeloperCheck = document.createElement('input');
      meeloperCheck.type      = 'checkbox';
      meeloperCheck.className = 'beschikbaar-meeloper';
      if (saved[i]?.meeloper) meeloperCheck.checked = true;
      meeloperCheck.addEventListener('change', () => { updateCostOverview(); checkGroup12Warning(); updateGuideShirtVisibility(); });
      meeloperLabel.appendChild(meeloperCheck);
      const meeloperSpan = document.createElement('span');
      const isGroup12Main = GROUP12.includes(groep);
      meeloperSpan.innerHTML = isGroup12Main
        ? 'Ik loop mee met ' + voornaam + ' op dinsdag'
        : 'Ik ben beschikbaar als begeleider bij de klas van ' + voornaam;
      meeloperLabel.appendChild(meeloperSpan);
      card.appendChild(meeloperLabel);

      // Hoofdbegeleider checkbox (conditioneel: alleen zichtbaar als meeloper aangevinkt)
      if (groepLabel) {
        const hoofdWrapper = document.createElement('div');
        hoofdWrapper.style.cssText = 'margin-left:24px;display:' + (saved[i]?.meeloper ? '' : 'none') + ';';

        const hoofdLabel = document.createElement('label');
        hoofdLabel.className = 'checkbox-option';
        const hoofdCheck = document.createElement('input');
        hoofdCheck.type      = 'checkbox';
        hoofdCheck.className = 'beschikbaar-hoofdbegeleider';
        hoofdCheck.addEventListener('change', () => { updateGuideShirtVisibility(); });
        if (saved[i]?.hoofdbegeleider && saved[i]?.meeloper) hoofdCheck.checked = true;
        hoofdLabel.appendChild(hoofdCheck);

        const hoofdSpan = document.createElement('span');
        hoofdSpan.className = 'label-with-info';
        hoofdSpan.style.cssText = 'display:inline-flex;align-items:center;gap:5px;';
        hoofdSpan.appendChild(document.createTextNode('Ik ben beschikbaar als hoofdbegeleider'));

        const hoofdInfoBtn = document.createElement('button');
        hoofdInfoBtn.type = 'button';
        hoofdInfoBtn.className = 'info-btn';
        hoofdInfoBtn.setAttribute('aria-label', 'Toelichting hoofdbegeleider');
        hoofdInfoBtn.dataset.tooltip = 'De hoofdbegeleider:\n\u2022 Is eerste aanspreekpunt voor de organisatie\n\u2022 Houdt de presentielijst bij\n\u2022 Deelt de medailles uit';
        hoofdInfoBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
        hoofdSpan.appendChild(hoofdInfoBtn);

        hoofdLabel.appendChild(hoofdSpan);
        hoofdWrapper.appendChild(hoofdLabel);
        card.appendChild(hoofdWrapper);

        meeloperCheck.addEventListener('change', () => {
          hoofdWrapper.style.display = meeloperCheck.checked ? '' : 'none';
          if (!meeloperCheck.checked) hoofdCheck.checked = false;
        });
      }

      container.appendChild(card);
    });

    updateCostOverview();
    checkGroup12Warning();
    rebuildExtraGuideAvailability();
    updateGuideShirtVisibility();
    notifyResize();
  }

  function rebuildExtraGuideAvailability() {
    const section   = document.getElementById('extraGuideSection');
    const container = document.getElementById('extraGuideAvailabilityContainer');
    if (!section || section.hidden || !container) return;

    // Sla huidige vinkjesstatus op
    const saved = {};
    container.querySelectorAll('.extra-avail-card').forEach(card => {
      const idx = card.dataset.childIndex;
      saved[idx] = {
        meeloper:        card.querySelector('.extra-beschikbaar-meeloper')?.checked ?? false,
        hoofdbegeleider: card.querySelector('.extra-beschikbaar-hoofdbegeleider')?.checked ?? false,
      };
    });

    container.innerHTML = '';
    const participants = getParticipants();

    participants.forEach((p, i) => {
      const voornaam = p.querySelector('.child-firstname').value.trim() || 'Kind\u00a0' + (i + 1);
      const groep    = p.querySelector('.child-group').value;
      const groepCfg = CONFIG.groups.find(g => g.value === groep);
      const groepLabel = groepCfg?.label ?? '';

      const card = document.createElement('div');
      card.className = 'extra-avail-card';
      card.dataset.childIndex = i;

      const meeloperLabel = document.createElement('label');
      meeloperLabel.className = 'checkbox-option';
      const meeloperCheck = document.createElement('input');
      meeloperCheck.type      = 'checkbox';
      meeloperCheck.className = 'extra-beschikbaar-meeloper';
      if (saved[i]?.meeloper) meeloperCheck.checked = true;
      meeloperCheck.addEventListener('change', () => { updateCostOverview(); checkGroup12Warning(); updateGuideShirtVisibility(); });
      meeloperLabel.appendChild(meeloperCheck);
      const meeloperSpan = document.createElement('span');
      const isGroup12Extra = GROUP12.includes(groep);
      meeloperSpan.innerHTML = isGroup12Extra
        ? 'Loopt mee met ' + voornaam + ' op dinsdag'
        : 'Beschikbaar als begeleider bij de klas van ' + voornaam;
      meeloperLabel.appendChild(meeloperSpan);
      card.appendChild(meeloperLabel);

      // Hoofdbegeleider checkbox (conditioneel: alleen zichtbaar als meeloper aangevinkt)
      if (groepLabel) {
        const hoofdWrapper = document.createElement('div');
        hoofdWrapper.style.cssText = 'margin-left:24px;display:' + (saved[i]?.meeloper ? '' : 'none') + ';';

        const hoofdLabel = document.createElement('label');
        hoofdLabel.className = 'checkbox-option';
        const hoofdCheck = document.createElement('input');
        hoofdCheck.type      = 'checkbox';
        hoofdCheck.className = 'extra-beschikbaar-hoofdbegeleider';
        hoofdCheck.addEventListener('change', () => { updateGuideShirtVisibility(); });
        if (saved[i]?.hoofdbegeleider && saved[i]?.meeloper) hoofdCheck.checked = true;
        hoofdLabel.appendChild(hoofdCheck);
        const hoofdSpan = document.createElement('span');
        hoofdSpan.className = 'label-with-info';
        hoofdSpan.style.cssText = 'display:inline-flex;align-items:center;gap:5px;';
        hoofdSpan.appendChild(document.createTextNode('Beschikbaar als hoofdbegeleider'));
        const hoofdInfoBtn = document.createElement('button');
        hoofdInfoBtn.type = 'button';
        hoofdInfoBtn.className = 'info-btn';
        hoofdInfoBtn.setAttribute('aria-label', 'Toelichting hoofdbegeleider');
        hoofdInfoBtn.dataset.tooltip = 'De hoofdbegeleider:\n\u2022 Is eerste aanspreekpunt voor de organisatie\n\u2022 Houdt de presentielijst bij\n\u2022 Deelt de medailles uit';
        hoofdInfoBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
        hoofdSpan.appendChild(hoofdInfoBtn);
        hoofdLabel.appendChild(hoofdSpan);
        hoofdWrapper.appendChild(hoofdLabel);
        card.appendChild(hoofdWrapper);

        meeloperCheck.addEventListener('change', () => {
          hoofdWrapper.style.display = meeloperCheck.checked ? '' : 'none';
          if (!meeloperCheck.checked) hoofdCheck.checked = false;
        });
      }

      container.appendChild(card);
    });

    updateCostOverview();
    checkGroup12Warning();
    updateGuideShirtVisibility();
    notifyResize();
  }

  // Extra begeleider toggle
  document.getElementById('addExtraGuideBtn')?.addEventListener('click', () => {
    const section = document.getElementById('extraGuideSection');
    const btn     = document.getElementById('addExtraGuideBtn');
    if (!section) return;
    section.hidden = false;
    btn.hidden     = true;
    rebuildExtraGuideAvailability();
    document.getElementById('extra-guide-name')?.focus();
  });

  document.getElementById('removeExtraGuideBtn')?.addEventListener('click', () => {
    const section = document.getElementById('extraGuideSection');
    const btn     = document.getElementById('addExtraGuideBtn');
    if (!section) return;
    section.hidden = true;
    btn.hidden     = false;
    // Reset alle velden
    const nameInput = document.getElementById('extra-guide-name');
    if (nameInput) nameInput.value = '';
    const gbInput = document.getElementById('extra-guide-geboortedatum');
    if (gbInput) gbInput.value = '';
    const deelnameInput = document.getElementById('extra-guide-deelname-nr');
    if (deelnameInput) deelnameInput.value = '';
    const kledingSelect = document.getElementById('extra-guide-kledingmaat');
    if (kledingSelect) { kledingSelect.value = ''; refreshCustomSelect(kledingSelect); }
    section.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    updateCostOverview();
    checkGroup12Warning();
    notifyResize();
  });

  function checkGroup12Warning() {
    if (!guide12Line) return;
    const hasG12 = hasGroup12();
    guide12Line.hidden = !hasG12;
    const meeloop12Line = document.getElementById('meeloop12KostenLine');
    if (meeloop12Line) meeloop12Line.hidden = !hasG12;
  }

  /* ===================== KOSTENOVERZICHT ===================== */
  function updateCostOverview() {
    const participants = getParticipants();
    let total = 0;
    const rows = [];

    participants.forEach(p => {
      const name  = getChildFullName(p) || '(naamloos)';
      const group = p.querySelector('.child-group').value;
      const price = PRICES[group] ?? (group ? 5.00 : 0);
      total += price;
      rows.push({ name, sub: group ? 'Groep\u00a0' + group : '', price });
    });

    // Meeloper kosten: groep 1/2 telt direct mee; groep 3-8 pas bij inplanning
    const avContainer    = document.getElementById('guideAvailabilityContainer');
    const extraContainer = document.getElementById('extraGuideAvailabilityContainer');
    const extraSection   = document.getElementById('extraGuideSection');
    let heeftNietBetalendeMeeloper = false;

    if (avContainer) {
      avContainer.querySelectorAll('.guide-avail-card').forEach((card, i) => {
        if (!card.querySelector('.beschikbaar-meeloper')?.checked) return;
        const p = participants[i];
        const groep = p?.querySelector('.child-group').value ?? '';
        const isG12 = GROUP12.includes(groep);
        if (isG12) {
          total += CONFIG.guides.meeloopPriceGroup12;
          rows.push({ name: 'Begeleider meelopen', sub: 'Dinsdag (groep 1/2)', price: CONFIG.guides.meeloopPriceGroup12 });
        } else {
          heeftNietBetalendeMeeloper = true;
        }
      });
    }
    if (extraContainer && extraSection && !extraSection.hidden) {
      extraContainer.querySelectorAll('.extra-avail-card').forEach((card, i) => {
        if (!card.querySelector('.extra-beschikbaar-meeloper')?.checked) return;
        const p = participants[i];
        const groep = p?.querySelector('.child-group').value ?? '';
        const isG12 = GROUP12.includes(groep);
        if (isG12) {
          total += CONFIG.guides.meeloopPriceGroup12;
          rows.push({ name: 'Extra begeleider meelopen', sub: 'Dinsdag (groep 1/2)', price: CONFIG.guides.meeloopPriceGroup12 });
        } else {
          heeftNietBetalendeMeeloper = true;
        }
      });
    }

    document.getElementById('totalAmount').textContent = formatEuro(total);
    const naAanmeldingNote = document.getElementById('naAanmeldingBegeleidersNote');
    if (naAanmeldingNote) naAanmeldingNote.hidden = !heeftNietBetalendeMeeloper;

    /* BUGFIX-002: "ingepland als begeleider" note alleen tonen bij groep 3-8 meeloper OF hoofdbegeleider,
       NIET bij verplichte groep 1/2 meeloper */
    const heeftHoofdbegeleider = !!(
      document.querySelector('.beschikbaar-hoofdbegeleider:checked') ||
      document.querySelector('.extra-beschikbaar-hoofdbegeleider:checked')
    );
    const naInplanNote = document.getElementById('naAanmeldingInplanNote');
    if (naInplanNote) naInplanNote.hidden = !(heeftNietBetalendeMeeloper || heeftHoofdbegeleider);

    const overview  = document.getElementById('costOverview');
    const totalRow  = document.getElementById('costTotalRow');

    if (rows.length === 0 && !heeftNietBetalendeMeeloper) {
      overview.innerHTML    = '';
      totalRow.style.display = 'none';
      return;
    }

    totalRow.style.display = rows.length > 0 ? 'flex' : 'none';
    let html = '<div class="cost-summary">';
    rows.forEach(r => {
      html += `<div class="cost-row">
        <div>
          <div class="child-name">${r.name}</div>
          <div class="child-group-label">${r.sub}</div>
        </div>
        <div class="price">${formatEuro(r.price)}</div>
      </div>`;
    });
    if (heeftNietBetalendeMeeloper) {
      html += `<div class="cost-row">
        <div style="font-size:12.5px;color:var(--muted);font-style:italic;">
          &#x2139;&#xFE0F; Begeleider(s) voor groep 3&ndash;8 ontvangen na definitieve inplanning een aanvullend betaalverzoek van &euro;&nbsp;${CONFIG.guides.meeloopPriceOther.toFixed(2).replace('.',',')} per begeleider.
        </div>
      </div>`;
    }
    html += '</div>';
    overview.innerHTML = html;
  }

  /* ===================== VALIDATIE HELPERS ===================== */
  function showFieldError(el, msg) {
    el.classList.add('is-invalid');
    let errEl = el.parentElement.querySelector('.field-error');
    if (!errEl) {
      errEl = document.createElement('div');
      errEl.className = 'field-error';
      el.parentElement.appendChild(errEl);
    }
    errEl.textContent = msg;
    errEl.classList.add('visible');
  }

  function clearStepErrors(stepEl) {
    stepEl.querySelectorAll('.is-invalid').forEach(e => e.classList.remove('is-invalid'));
    stepEl.querySelectorAll('.field-error').forEach(e => e.classList.remove('visible'));
    const banner = stepEl.querySelector('.step-error-banner');
    if (banner) banner.classList.remove('visible');
  }

  function showStepBanner(stepN, msg) {
    const banner = document.getElementById('error-stap-' + stepN);
    if (!banner) return;
    banner.textContent = msg;
    banner.classList.add('visible');
    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ===================== STAP VALIDATIE ===================== */
  function validateStep(n) {
    const panel = document.getElementById('step-panel-' + n);
    clearStepErrors(panel);
    let firstInvalid = null;

    if (n === 1) {
      const voornaamEl  = document.getElementById('parent-voornaam');
      const achternaamEl = document.getElementById('parent-achternaam');
      const emailEl     = document.getElementById('parent-email');
      let ok = true;
      if (!voornaamEl.value.trim()) {
        showFieldError(voornaamEl, 'Vul je voornaam in.');
        if (!firstInvalid) firstInvalid = voornaamEl;
        ok = false;
      }
      if (!achternaamEl.value.trim()) {
        showFieldError(achternaamEl, 'Vul je achternaam in.');
        if (!firstInvalid) firstInvalid = achternaamEl;
        ok = false;
      }
      if (!emailEl.value.trim()) {
        showFieldError(emailEl, 'Vul je e-mailadres in.');
        if (!firstInvalid) firstInvalid = emailEl;
        ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
        showFieldError(emailEl, 'Vul een geldig e-mailadres in.');
        if (!firstInvalid) firstInvalid = emailEl;
        ok = false;
      }
      if (CONFIG.contact.phone) {
        const phoneEl = document.getElementById('parent-phone');
        const phone   = phoneEl.value.trim().replace(/[\s\-]/g, '');
        if (!phone) {
          showFieldError(phoneEl, 'Vul je telefoonnummer in.');
          if (!firstInvalid) firstInvalid = phoneEl;
          ok = false;
        } else if (!/^06\d{8}$/.test(phone)) {
          showFieldError(phoneEl, 'Vul een geldig 06-nummer in (bijv. 06 12345678).');
          if (!firstInvalid) firstInvalid = phoneEl;
          ok = false;
        }
      }
      if (!ok) { if (firstInvalid) firstInvalid.focus(); return false; }
    }

    if (n === 2) {
      const participants = getParticipants();
      if (participants.length === 0) {
        showStepBanner(2, 'Voeg minimaal één deelnemer toe.');
        return false;
      }
      let ok = true;
      for (const p of participants) {
        const fn = p.querySelector('.child-firstname');
        const ln = p.querySelector('.child-lastname');
        const gb = p.querySelector('.child-geboortedatum');
        const gr = p.querySelector('.child-group');
        const km = p.querySelector('.child-kledingmaat');
        if (!fn.value.trim()) { showFieldError(fn, 'Voornaam is verplicht.'); if (!firstInvalid) firstInvalid = fn; ok = false; }
        if (!ln.value.trim()) { showFieldError(ln, 'Achternaam is verplicht.'); if (!firstInvalid) firstInvalid = ln; ok = false; }
        if (!gb.value)        { showFieldError(gb, 'Geboortedatum is verplicht.'); if (!firstInvalid) firstInvalid = gb; ok = false; }
        if (!gr.value)        { showFieldError(gr, 'Kies een groep.'); if (!firstInvalid) firstInvalid = gr; ok = false; }
        if (!km.value)        { showFieldError(km, 'Kies een shirtmaat.'); if (!firstInvalid) firstInvalid = km; ok = false; }
      }
      if (!ok) { if (firstInvalid) firstInvalid.focus(); return false; }
    }

    if (n === 3) {
      /* BUGFIX-001: alleen verplicht als meeloper */
      if (hasGroup12() || guideHasAnyMeeloper()) {
        const guideGbEl = document.getElementById('guide-geboortedatum');
        if (!guideGbEl.value) {
          showFieldError(guideGbEl, 'Vul uw geboortedatum in.');
          guideGbEl.focus();
          return false;
        }
        const guideKlEl = document.getElementById('guide-kledingmaat');
        const guideKlWrap = document.getElementById('guide-kledingmaat-wrap');
        if (!guideKlWrap?.classList.contains('av4d-hidden') && !guideKlEl.value) {
          showFieldError(guideKlEl, 'Selecteer een maat shirt.');
          guideKlEl.focus();
          return false;
        }
      }
      const extraSection = document.getElementById('extraGuideSection');
      if (extraSection && !extraSection.hidden) {
        const extraVoornaamEl = document.getElementById('extra-guide-voornaam');
        if (!extraVoornaamEl.value.trim()) {
          showFieldError(extraVoornaamEl, 'Vul de voornaam van de extra begeleider in.');
          extraVoornaamEl.focus();
          return false;
        }
        const extraAchternaamEl = document.getElementById('extra-guide-achternaam');
        if (!extraAchternaamEl.value.trim()) {
          showFieldError(extraAchternaamEl, 'Vul de achternaam van de extra begeleider in.');
          extraAchternaamEl.focus();
          return false;
        }
        /* BUGFIX-001: alleen verplicht als meeloper */
        if (hasGroup12() || extraGuideHasAnyMeeloper()) {
          const extraGbEl = document.getElementById('extra-guide-geboortedatum');
          if (!extraGbEl.value) {
            showFieldError(extraGbEl, 'Vul de geboortedatum van de extra begeleider in.');
            extraGbEl.focus();
            return false;
          }
          const extraKlEl = document.getElementById('extra-guide-kledingmaat');
          const extraKlWrap = document.getElementById('extra-guide-kledingmaat-wrap');
          if (!extraKlWrap?.classList.contains('av4d-hidden') && !extraKlEl.value) {
            showFieldError(extraKlEl, 'Selecteer een maat shirt voor de extra begeleider.');
            extraKlEl.focus();
            return false;
          }
        }
      }
      if (hasGroup12()) {
        const container  = document.getElementById('guideAvailabilityContainer');
        const cards      = container ? Array.from(container.querySelectorAll('.guide-avail-card')) : [];
        const participants = getParticipants();
        const extraContainer = document.getElementById('extraGuideAvailabilityContainer');
        const extraCards = extraContainer ? Array.from(extraContainer.querySelectorAll('.extra-avail-card')) : [];
        for (let i = 0; i < participants.length; i++) {
          const p = participants[i];
          if (!p) continue;
          const groep = p.querySelector('.child-group').value;
          if (!GROUP12.includes(groep)) continue;
          const voornaam     = p.querySelector('.child-firstname').value.trim() || 'Kind\u00a0' + (i + 1);
          const mainChecked  = cards[i]?.querySelector('.beschikbaar-meeloper')?.checked  ?? false;
          const extraChecked = extraCards[i]?.querySelector('.extra-beschikbaar-meeloper')?.checked ?? false;
          const count = (mainChecked ? 1 : 0) + (extraChecked ? 1 : 0);
          if (count === 0) {
            showStepBanner(3, voornaam + ' is in groep 1/2 en mag niet zonder begeleiding lopen. Vink aan wie meegaat op dinsdag.');
            return false;
          }
          if (count > 1) {
            showStepBanner(3, 'Er zijn twee begeleiders aangevinkt voor ' + voornaam + '. Er kan maar een begeleider meelopen met groep 1/2.');
            return false;
          }
        }
      }
    }

    return true;
  }

  /* ===================== NAVIGATIE-EVENTS ===================== */
  nextBtn.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    if (currentStep === 3) updateCostOverview();   // ververs overzicht vóór stap 4 (betaling)
    showStep(currentStep + 1);
  });

  prevBtn.addEventListener('click', () => {
    showStep(currentStep - 1);
  });

  // TODO BACKEND: Voeg bij elke foutmelding een "Probleem melden?"-link toe:
  // <a href="https://wa.me/310624450119">Probleem melden?</a>
  // Zorg voor specifieke foutafhandeling per veld/stap zodat gebruikers exact
  // weten wat er mis is en contact kunnen opnemen via WhatsApp indien nodig.

  /* ===================== SUBMIT ===================== */
  document.getElementById('avondvierdaagseForm').addEventListener('submit', async e => {
    e.preventDefault();

    // Enter op een tussenstap → gewoon naar de volgende stap
    if (currentStep !== TOTAL_STEPS) {
      nextStep();
      return;
    }

    // Honeypot: bot heeft het veld ingevuld → stil negeren
    if (document.getElementById('website').value) return;

    const parentVoornaam  = document.getElementById('parent-voornaam').value.trim();
    const parentAchternaam = document.getElementById('parent-achternaam').value.trim();
    const parentEmail     = document.getElementById('parent-email').value.trim();
    const parentPhone     = CONFIG.contact.phone ? document.getElementById('parent-phone').value.trim() : '';
    const betaalMethode   = document.querySelector('[name="payment"]:checked')?.value ?? '';

    // Betaalmethode validatie (fallback voor geval radio niet auto-geselecteerd is in iframe)
    if (!betaalMethode) {
      const errorBox = document.getElementById('submit-error');
      errorBox.textContent = 'Kies een betaalmethode om door te gaan.';
      errorBox.hidden = false;
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    const kinderen = getParticipants().map(p => ({
      voornaam:      p.querySelector('.child-firstname').value.trim(),
      achternaam:    p.querySelector('.child-lastname').value.trim(),
      geboortedatum: p.querySelector('.child-geboortedatum')?.value ?? '',
      groep:         p.querySelector('.child-group').value,
      afstand:       p.querySelector('.distance-fixed')?.hidden === false
                       ? p.querySelector('.distance-fixed').value
                       : p.querySelector('.distance-select').value,
      kledingmaat:   p.querySelector('.child-kledingmaat')?.value ?? '',
      deelname_nr:   parseInt(p.querySelector('.child-deelname-nr')?.value) || null,
    }));

    // Beschikbaarheid per kind
    const beschikbaarheid = [];
    const avContainer = document.getElementById('guideAvailabilityContainer');
    if (avContainer) {
      avContainer.querySelectorAll('.guide-avail-card').forEach((card, i) => {
        const meeloper        = card.querySelector('.beschikbaar-meeloper')?.checked        ?? false;
        const hoofdbegeleider = card.querySelector('.beschikbaar-hoofdbegeleider')?.checked ?? false;
        const p = getParticipants()[i];
        beschikbaarheid.push({
          kind:            p ? getChildFullName(p) : '',
          meeloper,
          hoofdbegeleider,
        });
      });
    }

    const extraSection = document.getElementById('extraGuideSection');
    const extraActive  = extraSection && !extraSection.hidden;
    const extraBeschikbaarheid = [];
    if (extraActive) {
      const extraContainer = document.getElementById('extraGuideAvailabilityContainer');
      if (extraContainer) {
        extraContainer.querySelectorAll('.extra-avail-card').forEach((card, i) => {
          const p = getParticipants()[i];
          extraBeschikbaarheid.push({
            kind:            p ? getChildFullName(p) : '',
            meeloper:        card.querySelector('.extra-beschikbaar-meeloper')?.checked ?? false,
            hoofdbegeleider: card.querySelector('.extra-beschikbaar-hoofdbegeleider')?.checked ?? false,
          });
        });
      }
    }

    const payload = {
      contactpersoon: { voornaam: parentVoornaam, achternaam: parentAchternaam, email: parentEmail, telefoon: parentPhone },
      begeleider: {
        geboortedatum: document.getElementById('guide-geboortedatum')?.value ?? '',
        deelname_nr:   parseInt(document.getElementById('guide-deelname-nr')?.value) || null,
        kledingmaat:   document.getElementById('guide-kledingmaat')?.value ?? '',
      },
      kinderen,
      beschikbaarheid,
      beschikbaar_pauzepost: document.getElementById('beschikbaar_pauzepost')?.checked ?? false,
      extra_begeleider: extraActive ? {
        voornaam:              document.getElementById('extra-guide-voornaam')?.value.trim() || '',
        achternaam:            document.getElementById('extra-guide-achternaam')?.value.trim() || '',
        geboortedatum:         document.getElementById('extra-guide-geboortedatum')?.value ?? '',
        deelname_nr:           parseInt(document.getElementById('extra-guide-deelname-nr')?.value) || null,
        kledingmaat:           document.getElementById('extra-guide-kledingmaat')?.value ?? '',
        beschikbaarheid:       extraBeschikbaarheid,
        beschikbaar_pauzepost: document.getElementById('extra_beschikbaar_pauzepost')?.checked ?? false,
      } : null,
      betaalmethode: betaalMethode,
      redirectUrl: CONFIG.thankYou,
    };

    // --- Submit naar n8n ---
    const submitBtn = document.getElementById('submitBtn');
    const errorBox  = document.getElementById('submit-error');

    // Loading state
    submitBtn.disabled    = true;
    submitBtn.textContent = 'Bezig met verwerken…';
    errorBox.hidden       = true;

    let data;
    try {
      const res = await fetch(CONFIG.webhook.submit, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });

      data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        throw { type: data?.type ?? 'server', message: data?.message ?? null };
      }

    } catch (err) {
      // Herstel knop
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Verstuur aanmelding';

      // Toon foutmelding
      let tekst;
      if (!navigator.onLine || err?.name === 'TypeError') {
        tekst = 'Geen internetverbinding. Controleer je verbinding en probeer opnieuw.';
      } else if (err?.type === 'validatie') {
        tekst = 'Sommige gegevens kloppen niet. Controleer het formulier en probeer opnieuw.';
      } else if (err?.type === 'betaling') {
        tekst = 'De betaalverbinding kon niet worden opgezet. Probeer het opnieuw of kies overboeking.';
      } else {
        tekst = err?.message ?? 'Er is een fout opgetreden. Probeer het opnieuw of neem contact op via or_bargerpaske@sopow.nl.';
      }
      errorBox.textContent = tekst;
      errorBox.hidden      = false;
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Succes: doorsturen
    if (data.betaalmethode === 'ideal' && data.checkout_url) {
      window.location.href = data.checkout_url;
    } else {
      window.location.href = CONFIG.webhook.thankYou + '?order=' + data.order_id + '&methode=overboeking';
    }
  });

  /* ===================== TOOLTIP ===================== */
  document.addEventListener('click', e => {
    document.querySelectorAll('.info-tooltip').forEach(t => t.remove());
    const btn = e.target.closest('.info-btn');
    if (!btn) return;
    e.stopPropagation();
    const tip = document.createElement('div');
    tip.className   = 'info-tooltip';
    let tooltipText = btn.dataset.tooltip;
    const participantItem = btn.closest('.participant-item');
    if (participantItem) {
      const naam = participantItem.querySelector('.child-firstname')?.value.trim() || 'uw kind';
      tooltipText = tooltipText.replace('{naam}', naam);
    }
    tip.textContent = tooltipText;
    document.querySelector('.av4d-form.wrap').appendChild(tip);
    const r = btn.getBoundingClientRect();
    tip.style.left = Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2) + 'px';
    tip.style.top  = (r.bottom + 6) + 'px';
    // Zorg dat tooltip binnen viewport blijft
    const tipR = tip.getBoundingClientRect();
    if (tipR.right > window.innerWidth - 8) {
      tip.style.left = (window.innerWidth - tipR.width - 8) + 'px';
    }
  });
  document.addEventListener('scroll', () => {
    document.querySelectorAll('.info-tooltip').forEach(t => t.remove());
  }, { passive: true });

  /* ===================== INIT ===================== */
  buildStepIndicator();
  rebuildGuideAvailability();
  updateCostOverview();
  checkGroup12Warning();

  // max-datum voor begeleider geboortedatum velden
  const guideGbEl      = document.getElementById('guide-geboortedatum');
  const extraGuideGbEl = document.getElementById('extra-guide-geboortedatum');
  if (guideGbEl)      guideGbEl.max      = TODAY;
  if (extraGuideGbEl) extraGuideGbEl.max = TODAY;

  // Custom selects voor betaalmethode en hoofdbegeleider shirt
  document.querySelectorAll('#step-panel-3 select').forEach(wrapSelect);

  // startfinish event listeners zijn verwijderd (optie bestaat niet meer)

});
