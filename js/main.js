// Formato: código país + 9 + área + número, sin + ni espacios
const WHATSAPP_NUMBER = '5491157001501';

// Todo elemento con data-wa-msg se convierte automáticamente en un link a WhatsApp.
// Cambiar el número de arriba actualiza TODOS los botones/tarjetas del sitio.
document.querySelectorAll('[data-wa-msg]').forEach(el => {
  const text = encodeURIComponent(el.getAttribute('data-wa-msg'));
  el.setAttribute('href', `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`);
  el.setAttribute('target', '_blank');
  el.setAttribute('rel', 'noopener');
});

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ===================================================================
// BOTÓN FLOTANTE DE WHATSAPP
// ===================================================================
const fabWhatsapp = document.getElementById('fabWhatsapp');

function setFabHidden(hidden) {
  fabWhatsapp?.classList.toggle('is-hidden', hidden);
}

// ===================================================================
// COOKIE BANNER
// ===================================================================
const cookieBanner = document.getElementById('cookieBanner');

if (cookieBanner) {
  const consent = localStorage.getItem('cookieConsent');
  if (!consent) {
    cookieBanner.hidden = false;
    setFabHidden(true); // evita que el FAB tape el banner mientras está visible
  }

  document.getElementById('cookieAccept')?.addEventListener('click', () => {
    localStorage.setItem('cookieConsent', 'accepted');
    cookieBanner.hidden = true;
    setFabHidden(false);
    // Acá se podría inicializar Google Analytics u otra herramienta de medición
    // una vez que el usuario acepta, para no cargar cookies sin consentimiento.
  });

  document.getElementById('cookieReject')?.addEventListener('click', () => {
    localStorage.setItem('cookieConsent', 'rejected');
    cookieBanner.hidden = true;
    setFabHidden(false);
  });
}

// ===================================================================
// EFECTOS AL BAJAR — cada elemento con data-fx="left|right|up" entra
// desde ese lado cuando aparece en pantalla.
// ===================================================================
const fxItems = document.querySelectorAll('[data-fx]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function countUp(el) {
  const target = Number(el.dataset.count);
  const start = performance.now();
  const tick = (now) => {
    const t = Math.max(0, Math.min((now - start) / 1400, 1));
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (fxItems.length && !reduceMotion && 'IntersectionObserver' in window) {
  // Las tarjetas de una misma grilla entran escalonadas
  document.querySelectorAll('.logo-grid, .product-grid').forEach(grid => {
    const step = grid.matches('.logo-grid') ? 0.12 : 0.05;
    Array.from(grid.children).forEach((el, i) => el.style.setProperty('--fx-delay', `${i * step}s`));
  });
  document.documentElement.classList.add('fx-ready');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.classList.add('in');
      target.querySelectorAll('[data-count]').forEach(countUp);
      // Al terminar se saca el atributo para que no frene los efectos de hover
      setTimeout(() => target.removeAttribute('data-fx'), 1500);
    });
  }, { threshold: 0.1 });

  fxItems.forEach(el => observer.observe(el));
}

// ===================================================================
// COTIZADOR — wizard de Auto / Moto / Hogar / Incendio / Cascos
// (3 pasos, termina en WhatsApp)
// ===================================================================

// Listas de marcas separadas por tipo de vehículo (no se mezclan autos y motos).
// Si la marca no está en la lista, "Otra (no está en la lista)" habilita un
// campo de texto para escribirla a mano. Lo mismo pasa con el modelo.
const BRANDS = {
  auto: [
    'Alfa Romeo', 'Audi', 'BMW', 'BYD', 'Changan', 'Chery', 'Chevrolet',
    'Chrysler', 'Citroën', 'Dodge', 'DS', 'Fiat', 'Ford', 'Geely', 'GWM',
    'Haval', 'Honda', 'Hyundai', 'Isuzu', 'JAC', 'Jeep', 'JMC', 'Kia',
    'Land Rover', 'Lifan', 'Mercedes-Benz', 'MINI', 'Mitsubishi', 'Nissan',
    'Peugeot', 'RAM', 'Renault', 'SsangYong', 'Subaru', 'Suzuki', 'Toyota',
    'Volkswagen', 'Volvo'
  ],
  moto: [
    'Bajaj', 'Benelli', 'Beta', 'BMW Motorrad', 'Corven', 'Ducati', 'Gilera',
    'Guerrero', 'Harley-Davidson', 'Honda', 'Husqvarna', 'Kawasaki', 'Keeway',
    'KTM', 'Mondial', 'Motomel', 'Royal Enfield', 'Suzuki', 'TVS', 'Yamaha',
    'Zanella'
  ]
};

// Modelos y versiones frecuentes por marca (dataset propio, no oficial ni
// conectado a una base de datos real de vehículos). Las marcas más comunes
// tienen versiones/equipamientos específicos (LS, LT, LTZ, Premier, etc.);
// el resto tiene modelos base. Si algo no está listado, el usuario lo escribe
// directamente en el campo — no está limitado a la lista.
const MODELS = {
  auto: {
    'Chevrolet': [
      'Onix LS 1.2', 'Onix LT 1.2', 'Onix LTZ 1.0 Turbo', 'Onix Premier 1.0 Turbo',
      'Onix Plus LT', 'Onix Plus LTZ', 'Onix Plus Premier',
      'Cruze LT', 'Cruze Premier',
      'Tracker LS', 'Tracker LT', 'Tracker LTZ', 'Tracker Premier',
      'S10 LS', 'S10 LT', 'S10 LTZ', 'S10 High Country',
      'Spin LT', 'Spin Premier', 'Prisma LT', 'Prisma LTZ'
    ],
    'Volkswagen': [
      'Gol Trend Trendline', 'Gol Trend Comfortline',
      'Polo Trendline', 'Polo Comfortline', 'Polo Highline',
      'Virtus Trendline', 'Virtus Comfortline', 'Virtus Highline',
      'Vento Trendline', 'Vento Highline',
      'T-Cross Trendline', 'T-Cross Comfortline', 'T-Cross Highline',
      'Taos Trendline', 'Taos Highline',
      'Amarok Trendline', 'Amarok Comfortline', 'Amarok Highline', 'Amarok V6 Extreme',
      'Nivus Comfortline', 'Nivus Highline'
    ],
    'Ford': [
      'Ka S', 'Ka SE', 'Ka SEL',
      'Fiesta S', 'Fiesta SE',
      'EcoSport S', 'EcoSport SE', 'EcoSport Titanium', 'EcoSport Storm',
      'Ranger XL', 'Ranger XLS', 'Ranger XLT', 'Ranger Limited', 'Ranger Raptor',
      'Territory SE', 'Territory Titanium'
    ],
    'Fiat': [
      'Cronos Like', 'Cronos Drive', 'Cronos Precision',
      'Argo Drive', 'Argo Trekking', 'Argo HGT',
      'Mobi Easy', 'Mobi Like', 'Mobi Trekking',
      'Pulse Drive', 'Pulse Audace', 'Pulse Abarth',
      'Toro Freedom', 'Toro Volcano', 'Toro Ranch', 'Toro Ultra',
      'Strada Endurance', 'Strada Freedom', 'Strada Volcano'
    ],
    'Toyota': [
      'Corolla XLI', 'Corolla XEI', 'Corolla SEG', 'Corolla Hybrid',
      'Corolla Cross XLI', 'Corolla Cross XEI', 'Corolla Cross SEG', 'Corolla Cross Hybrid',
      'Etios X', 'Etios XLS',
      'Hilux DX', 'Hilux SR', 'Hilux SRV', 'Hilux SRX', 'Hilux GR-Sport',
      'SW4 SR', 'SW4 SRV', 'SW4 Diamond', 'Yaris XS', 'Yaris XLS'
    ],
    'Renault': [
      'Sandero Life', 'Sandero Zen', 'Sandero Intens',
      'Logan Life', 'Logan Zen', 'Kwid Life', 'Kwid Zen', 'Kwid Iconic',
      'Duster Iconic', 'Duster Techroad', 'Duster Iconic Plus',
      'Alaskan Intens', 'Alaskan Iconic', 'Stepway Iconic', 'Oroch Iconic'
    ],
    'Peugeot': [
      '208 Active', '208 Allure', '208 GT',
      '2008 Active', '2008 Allure', '2008 GT',
      '3008 Allure', '3008 GT', 'Partner Confort', '408 Allure', '408 GT'
    ],
    'Honda': ['HR-V LX', 'HR-V EX', 'HR-V Touring', 'Civic EX', 'Civic Touring', 'City LX', 'City EX', 'CR-V EXL', 'Fit LX', 'WR-V LX', 'WR-V EX'],
    'Hyundai': ['HB20 Sense', 'HB20 Vision', 'HB20 Diamond', 'Creta Smart', 'Creta Style', 'Creta Prestige', 'Tucson', 'Santa Fe'],
    'Nissan': ['Versa Sense', 'Versa Advance', 'Versa Exclusive', 'Kicks Sense', 'Kicks Advance', 'Kicks Exclusive', 'Frontier S', 'Frontier LE'],
    'Jeep': ['Renegade Sport', 'Renegade Longitude', 'Renegade Trailhawk', 'Compass Longitude', 'Compass Limited', 'Compass Trailhawk', 'Commander Longitude', 'Commander Limited'],
    'Citroën': ['C3 Live', 'C3 Feel', 'C3 Shine', 'C3 Aircross', 'C4 Cactus Live', 'C4 Cactus Feel', 'Berlingo'],
    'Mercedes-Benz': ['Clase A 200', 'Clase A 250', 'Clase C 200', 'GLA 200', 'GLA 250', 'Sprinter', 'Vito'],
    'Mitsubishi': ['L200 GLS', 'L200 GLS-R', 'L200 Outdoor', 'ASX', 'Outlander', 'Eclipse Cross'],
    'Kia': ['Sportage LX', 'Sportage EX', 'Rio', 'Cerato', 'Seltos'],
    'Suzuki': ['Fronx', 'Swift', 'Vitara'],
    'Chery': ['Tiggo 2 Comfort', 'Tiggo 2 Luxury', 'Tiggo 4 Comfort', 'Tiggo 4 Luxury', 'Tiggo 7 Pro', 'Tiggo 8 Pro', 'Arrizo 5'],
    'Changan': ['CS35 Plus', 'CS55 Plus', 'Alsvin', 'Hunter'],
    'Haval': ['H6', 'Jolion', 'H2'],
    'GWM': ['Poer', 'Tank 300', 'Haval H6'],
    'Alfa Romeo': ['Giulia', 'Stelvio'],
    'Audi': ['A3', 'A4', 'Q3', 'Q5'],
    'BMW': ['Serie 1', 'Serie 3', 'X1', 'X3'],
    'BYD': ['Dolphin', 'Song Plus', 'Yuan Plus', 'Han'],
    'Chrysler': ['300C', 'Grand Caravan'],
    'Dodge': ['Journey'],
    'DS': ['DS3', 'DS4', 'DS7'],
    'Geely': ['Coolray', 'Emgrand', 'Azkarra'],
    'Isuzu': ['D-Max', 'MU-X'],
    'JAC': ['T40', 'T60', 'S2', 'e-JS4'],
    'JMC': ['Vigus Pro'],
    'Land Rover': ['Discovery Sport', 'Defender', 'Range Rover Evoque'],
    'Lifan': ['X60', 'Foison'],
    'MINI': ['Cooper', 'Countryman'],
    'RAM': ['1500', '2500', '700'],
    'SsangYong': ['Korando', 'Rexton', 'Musso'],
    'Subaru': ['Forester', 'XV', 'Outback'],
    'Volvo': ['XC40', 'XC60', 'XC90']
  },
  moto: {
    'Honda': ['Wave 110', 'CG 150 Titan', 'CB 190R', 'XR 150', 'Biz 125', 'CB 250 Twister', 'XRE 300'],
    'Yamaha': ['YBR 125', 'FZ 25', 'FZ-S', 'MT-03', 'Crypton', 'XTZ 150', 'XTZ 250 Ténéré'],
    'Zanella': ['ZB 110', 'RX 150', 'Styler 150', 'RX 200', 'ZR 250'],
    'Motomel': ['Blitz 110', 'Skua 200', 'Skua 250', 'S2 125', 'CG150'],
    'Bajaj': ['Rouser NS200', 'Rouser 180', 'Rouser 200', 'Dominar 400', 'Pulsar'],
    'Gilera': ['Smash 110', 'VC 150', 'SMX 200', 'YL 200'],
    'Guerrero': ['Trip 110', 'GXT 200', 'G110', 'TRIAX 150'],
    'Corven': ['Triax', 'Energy 110', 'Hunter 250'],
    'Kawasaki': ['Ninja 300', 'Ninja 400', 'Z400', 'Versys 650'],
    'Suzuki': ['Gixxer 150', 'Gixxer SF 250', 'V-Strom 250', 'Best 125'],
    'KTM': ['Duke 200', 'Duke 390', 'Adventure 390'],
    'Royal Enfield': ['Classic 350', 'Meteor 350', 'Hunter 350'],
    'TVS': ['Apache RTR 160', 'Apache RTR 200', 'Ntorq 125'],
    'Benelli': ['TRK 502', 'Leoncino 500', 'TNT 300'],
    'Beta': ['RR 300', 'Xtrainer'],
    'BMW Motorrad': ['G 310 R', 'F 850 GS'],
    'Ducati': ['Monster', 'Scrambler', 'Panigale'],
    'Harley-Davidson': ['Iron 883', 'Sportster S'],
    'Husqvarna': ['Svartpilen 401', 'Vitpilen 401'],
    'Keeway': ['TX 300', 'K-Light 200'],
    'Mondial': ['HG 200', 'RD 200']
  }
};

const modal = document.getElementById('quoteModal');

if (modal) {
  const modalVehicleType = document.getElementById('modalVehicleType');
  const wizardForm = document.getElementById('quoteWizardForm');
  const steps = Array.from(wizardForm.querySelectorAll('.wizard-step'));
  const stepCurrentEl = document.getElementById('stepCurrent');
  const progressFill = document.getElementById('progressFill');
  const backBtn = document.getElementById('wizardBack');
  const nextBtn = document.getElementById('wizardNext');
  const summaryEl = document.getElementById('wizardSummary');
  const TOTAL_STEPS = steps.length;

  const OTRA = '__otra__';

  const marcaSelect = document.getElementById('w-marca');
  const marcaOtraWrap = document.getElementById('w-marca-otra-wrap');
  const marcaOtraInput = document.getElementById('w-marca-otra');
  const modeloWrap = document.getElementById('w-modelo-wrap');
  const modeloSelect = document.getElementById('w-modelo');
  const modeloOtraWrap = document.getElementById('w-modelo-otra-wrap');
  const modeloOtraInput = document.getElementById('w-modelo-otra');

  const typeBlocks = Array.from(wizardForm.querySelectorAll('.type-fields'));
  const gncWrap = document.getElementById('w-gnc-wrap');
  const incTipo = document.getElementById('i-tipo');
  const incActividadWrap = document.getElementById('i-actividad-wrap');

  // Nombre que aparece en el título y en el mensaje de WhatsApp
  const TYPE_NAMES = {
    auto: ['auto', 'AUTO'],
    moto: ['moto', 'MOTO'],
    hogar: ['hogar', 'HOGAR'],
    incendio: ['incendio', 'INCENDIO'],
    cascos: ['embarcación', 'CASCOS / EMBARCACIONES']
  };

  let currentStep = 1;
  let vehicleType = 'auto';

  incTipo.addEventListener('change', () => {
    incActividadWrap.hidden = incTipo.value !== 'Actividad comercial';
  });

  function fillOptions(select, values, placeholder) {
    select.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.disabled = true;
    ph.selected = true;
    ph.textContent = placeholder;
    select.appendChild(ph);
    values.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
    const otraOpt = document.createElement('option');
    otraOpt.value = OTRA;
    otraOpt.textContent = 'Otra (no está en la lista)';
    select.appendChild(otraOpt);
  }

  function resetVehicleFields() {
    fillOptions(marcaSelect, BRANDS[vehicleType], 'Seleccione la marca');
    marcaOtraWrap.hidden = true;
    marcaOtraInput.value = '';
    modeloWrap.hidden = true;
    modeloOtraWrap.hidden = true;
    modeloOtraInput.value = '';
  }

  marcaSelect.addEventListener('change', () => {
    const marca = marcaSelect.value;
    marcaOtraWrap.hidden = marca !== OTRA;
    if (marca !== OTRA) marcaOtraInput.value = '';

    const models = MODELS[vehicleType][marca];
    if (marca === OTRA) {
      modeloWrap.hidden = true;
      modeloOtraWrap.hidden = false;
    } else if (models && models.length) {
      fillOptions(modeloSelect, models, 'Seleccione un modelo');
      modeloWrap.hidden = false;
      modeloOtraWrap.hidden = true;
      modeloOtraInput.value = '';
    } else {
      modeloWrap.hidden = true;
      modeloOtraWrap.hidden = false;
    }
  });

  modeloSelect.addEventListener('change', () => {
    modeloOtraWrap.hidden = modeloSelect.value !== OTRA;
    if (modeloSelect.value !== OTRA) modeloOtraInput.value = '';
  });

  function getMarca() {
    return marcaSelect.value === OTRA ? (marcaOtraInput.value || 'A confirmar') : marcaSelect.value;
  }

  function getModelo() {
    if (!modeloWrap.hidden && modeloSelect.value && modeloSelect.value !== OTRA) return modeloSelect.value;
    return modeloOtraInput.value || '-';
  }

  function updateStepUI() {
    steps.forEach(s => { s.hidden = Number(s.dataset.step) !== currentStep; });
    stepCurrentEl.textContent = currentStep;
    progressFill.style.width = `${(currentStep / TOTAL_STEPS) * 100}%`;
    backBtn.hidden = currentStep === 1;
    nextBtn.textContent = currentStep === TOTAL_STEPS ? 'Enviar cotización por WhatsApp' : 'Siguiente →';
    const panel = modal.querySelector('.quote-modal-panel');
    if (panel) panel.scrollTop = 0;
    if (currentStep === TOTAL_STEPS) buildSummary();
  }

  // Datos cargados según el seguro elegido: [etiqueta, valor]. Se usan para
  // el resumen del paso 3 y para el mensaje de WhatsApp. Sin valor = se omite.
  function getRows() {
    const d = new FormData(wizardForm);
    const v = (name) => (d.get(name) || '').toString().trim();
    const siNo = (name) => (d.get(name) ? 'Sí' : 'No');
    let rows;
    if (vehicleType === 'auto' || vehicleType === 'moto') {
      rows = [
        ['Marca', getMarca()],
        ['Modelo', getModelo()],
        ['Año', `${v('anio')}${d.get('es0km') ? ' (0km)' : ''}`],
        ['Uso', v('uso')],
        ['Garage', siNo('garage')],
        vehicleType === 'auto' ? ['GNC', siNo('gnc')] : null,
        ['Rastreador satelital', siNo('rastreador')],
        ['Lugar de guarda', v('localidad')],
      ];
    } else if (vehicleType === 'hogar') {
      rows = [
        ['Localidad', v('hLocalidad')],
        ['Metros cuadrados', v('hM2') && `${v('hM2')} m²`],
        ['Plantas', v('hPlantas')],
        ['Pileta', v('hPileta')],
      ];
    } else if (vehicleType === 'incendio') {
      const comercial = v('iTipo') === 'Actividad comercial';
      rows = [
        ['Tipo', v('iTipo')],
        comercial ? ['Actividad', v('iActividad')] : null,
        ['Ubicación', v('iUbicacion')],
        ['Metros cuadrados cubiertos', v('iM2') && `${v('iM2')} m²`],
      ];
    } else {
      rows = [
        ['Tipo de embarcación', v('cTipo')],
        ['Marca y modelo', v('cModelo')],
        ['Año', v('cAnio')],
        ['Motor', v('cMotor')],
        ['Lugar de guarda o amarra', v('cGuarda')],
      ];
    }
    rows.push(['Nombre', v('nombre')], ['Teléfono', v('telefono')], ['Email', v('email')]);
    return rows.filter(r => r && r[1]);
  }

  const escapeHtml = (s) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  function buildSummary() {
    summaryEl.innerHTML = [['Seguro', TYPE_NAMES[vehicleType][0]], ...getRows()]
      .map(([k, v]) => `<div class="summary-row"><span>${k}</span><strong>${escapeHtml(v)}</strong></div>`)
      .join('');
  }

  function openWizard(type) {
    if (!TYPE_NAMES[type]) return;
    vehicleType = type;
    modalVehicleType.textContent = TYPE_NAMES[type][0];
    currentStep = 1;
    wizardForm.reset();
    typeBlocks.forEach(b => { b.hidden = !b.dataset.types.split(' ').includes(type); });
    gncWrap.hidden = type !== 'auto';
    incActividadWrap.hidden = true;
    if (type === 'auto' || type === 'moto') resetVehicleFields();
    updateStepUI();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setFabHidden(true);
    // Así el botón o gesto "atrás" del celular cierra el cotizador y no sale del sitio
    history.pushState({ cotizador: true }, '');
  }

  function hideWizard() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setFabHidden(false);
  }

  function closeWizard() {
    if (!modal.classList.contains('open')) return;
    hideWizard();
    if (history.state?.cotizador) history.back();
  }

  window.addEventListener('popstate', () => {
    if (modal.classList.contains('open')) hideWizard();
  });

  document.querySelectorAll('[data-open-wizard]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openWizard(el.getAttribute('data-open-wizard'));
    });
  });

  modal.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', closeWizard);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeWizard();
  });

  backBtn.addEventListener('click', () => {
    currentStep = Math.max(1, currentStep - 1);
    updateStepUI();
  });

  nextBtn.addEventListener('click', () => {
    const activeStep = steps.find(s => Number(s.dataset.step) === currentStep);
    if (!activeStep) return;

    // Solo se valida lo que está realmente visible (se ignoran los campos
    // dentro de un contenedor con [hidden], como "Otra marca" cuando no aplica).
    const inputs = Array.from(activeStep.querySelectorAll('input, select'))
      .filter(el => !el.closest('[hidden]'));

    for (const input of inputs) {
      if (!input.checkValidity()) {
        input.reportValidity();
        return;
      }
    }

    if (currentStep < TOTAL_STEPS) {
      currentStep++;
      updateStepUI();
      return;
    }

    // Último paso: arma el mensaje y abre WhatsApp
    const lines = [
      `Hola! Quiero cotizar un seguro de ${TYPE_NAMES[vehicleType][1]}.`,
      ...getRows().map(([k, v]) => `${k}: ${v}`),
    ];

    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener');
    closeWizard();
  });
}
