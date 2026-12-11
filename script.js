document.addEventListener("DOMContentLoaded", () => {
  /* ========================================================================
     1. NAVEGACIÓN ENTRE LAS 3 VISTAS (TABS CON ACCESIBILIDAD ARIA)
     ======================================================================== */
  const navButtons = document.querySelectorAll(".nav-btn");
  const viewSections = document.querySelectorAll(".view-section");

  function switchView(targetId) {
    navButtons.forEach((btn) => {
      const isTarget = btn.dataset.target === targetId;
      btn.classList.toggle("active", isTarget);
      btn.setAttribute("aria-selected", String(isTarget));
    });

    viewSections.forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== targetId);
      sec.classList.toggle("active", sec.id === targetId);
    });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.target));
  });

  /* Utilidad de retroalimentación visual (Toast HCI) */
  const toastEl = document.getElementById("system-toast");
  let toastTimer = null;

  function showToast(message) {
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 4500);
  }

  /* ========================================================================
     2. SEGMENTO 1: REALIZAR RESERVA BAJO CONDICIONES + DELEGACIÓN INTELIGENTE
     ======================================================================== */
  const workshopsData = [
    {
      id: "t1",
      name: "CicloTaller El Pedal Distrital",
      category: "bicicletas",
      categoryLabel: "Bicicletas y movilidad",
      district: "Centro",
      address: "Av. Central 412, Sector Centro",
      rating: "4.9 ★",
      modality: ["standard", "express", "pickup"],
      slots: ["14:30", "15:30", "16:30"],
      specialty: "Transmisión Shimano, frenos hidráulicos y centrado de aros"
    },
    {
      id: "t2",
      name: "ElectroFix Hogar & Cocina",
      category: "electrodomesticos",
      categoryLabel: "Pequeños electrodomésticos",
      district: "Norte",
      address: "Jr. Los Pinos 189, Sector Norte",
      rating: "4.8 ★",
      modality: ["standard", "express"],
      slots: ["09:00", "14:00", "16:00"],
      specialty: "Cafeteras, licuadoras, planchas a vapor y microondas"
    },
    {
      id: "t3",
      name: "Sastrería & Puntada Técnica",
      category: "prendas",
      categoryLabel: "Prendas y textil",
      district: "Sur",
      address: "Calle Las Begonias 74, Sector Sur",
      rating: "4.9 ★",
      modality: ["standard", "pickup"],
      slots: ["10:30", "15:00", "18:00"],
      specialty: "Cierres termosellados, parches invisibles y ajuste estructural"
    },
    {
      id: "t4",
      name: "MultiRepara Express 360",
      category: "electrodomesticos",
      categoryLabel: "Pequeños electrodomésticos",
      district: "Centro",
      address: "Av. República 920, Sector Centro",
      rating: "4.7 ★",
      modality: ["standard", "express", "pickup"],
      slots: ["11:30", "14:15", "17:30"],
      specialty: "Motores universales, resistencias térmicas y tarjetas"
    },
    {
      id: "t5",
      name: "BiciLab & Suspensión Pro",
      category: "bicicletas",
      categoryLabel: "Bicicletas y movilidad",
      district: "Sur",
      address: "Malecón Sur 305, Sector Sur",
      rating: "4.8 ★",
      modality: ["standard", "pickup"],
      slots: ["08:30", "14:00", "16:45"],
      specialty: "Mantenimiento integral MTB/Ruta y purgado de frenos"
    },
    {
      id: "t6",
      name: "Taller Textil Renueva",
      category: "prendas",
      categoryLabel: "Prendas y textil",
      district: "Norte",
      address: "Av. Norte 550, Sector Norte",
      rating: "4.6 ★",
      modality: ["standard", "express"],
      slots: ["12:00", "15:30", "17:00"],
      specialty: "Cambio de botones metálicos, bastas y recuperación de cuero"
    }
  ];

  // Configurar fecha por defecto a mañana
  const dateInput = document.getElementById("filter-date");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  dateInput.value = tomorrow.toISOString().split("T")[0];

  // Reconocimiento simulado por foto IA en Vista 1
  const v1PhotoInput = document.getElementById("v1-photo-input");
  const filterModelInput = document.getElementById("filter-model");
  const filterCategorySelect = document.getElementById("filter-category");
  const v1AiFeedback = document.getElementById("v1-ai-feedback");

  v1PhotoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    v1AiFeedback.textContent = "Analizando imagen con visión artificial...";
    v1AiFeedback.classList.remove("hidden");

    setTimeout(() => {
      const nameLower = file.name.toLowerCase();
      let detectedModel = "Bicicleta MTB Trek Marlin 5 (Aro 29)";
      let detectedCat = "bicicletas";

      if (nameLower.includes("cafe") || nameLower.includes("licua") || nameLower.includes("electro")) {
        detectedModel = "Cafetera Espresso Oster PrimaLatte";
        detectedCat = "electrodomesticos";
      } else if (nameLower.includes("ropa") || nameLower.includes("casaca") || nameLower.includes("jean")) {
        detectedModel = "Casaca Impermeable Cortaviento Doble Cierre";
        detectedCat = "prendas";
      }

      filterModelInput.value = detectedModel;
      filterCategorySelect.value = detectedCat;
      v1AiFeedback.textContent = `✓ Modelo detectado por IA: ${detectedModel}`;
      renderWorkshops();
    }, 650);
  });

  // Estado de persona delegada
  let delegatedPerson = null;

  const workshopsContainer = document.getElementById("workshops-results");
  const resultsCount = document.getElementById("results-count");

  function renderWorkshops() {
    const category = filterCategorySelect.value;
    const district = document.getElementById("filter-district").value;
    const urgency = document.getElementById("filter-urgency").value;
    const selectedDate = dateInput.value;
    const timeRange = document.getElementById("filter-time-range").value;

    const filtered = workshopsData.filter((w) => {
      const matchCat = category === "all" || w.category === category;
      const matchDist = district === "all" || w.district === district;
      const matchMod = urgency === "standard" || w.modality.includes(urgency);
      return matchCat && matchDist && matchMod;
    });

    resultsCount.textContent = filtered.length;
    workshopsContainer.innerHTML = "";

    if (filtered.length === 0) {
      workshopsContainer.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; text-align: center;">
          <p>No encontramos talleres que cumplan exactamente con todos los filtros seleccionados. Intenta ampliar la zona distrital o cambiar la condición de atención.</p>
        </div>`;
      return;
    }

    filtered.forEach((w) => {
      const card = document.createElement("article");
      card.className = "workshop-card";

      const slotsHtml = w.slots
        .map(
          (slot) =>
            `<button type="button" class="slot-btn" data-workshop="${w.name}" data-slot="${slot}">${slot}</button>`
        )
        .join("");

      card.innerHTML = `
        <div>
          <div class="workshop-top">
            <h3 class="workshop-title">${w.name}</h3>
            <span class="workshop-rating">${w.rating}</span>
          </div>
          <ul class="workshop-meta" style="margin-top: 0.65rem;">
            <li><strong>Rubro:</strong> ${w.categoryLabel}</li>
            <li><strong>Ubicación:</strong> ${w.address}</li>
            <li><strong>Fecha:</strong> ${selectedDate} (${timeRange})</li>
            <li><strong>Especialidad:</strong> ${w.specialty}</li>
          </ul>
        </div>
        <div>
          <span style="font-size: 0.82rem; font-weight: 700; color: var(--navy-deep);">Horarios disponibles:</span>
          <div class="slots-row">${slotsHtml}</div>
        </div>
      `;

      workshopsContainer.appendChild(card);
    });

    // Eventos de reserva rápida al hacer clic en un horario
    document.querySelectorAll(".slot-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");

        const delegateNote = delegatedPerson
          ? ` Se notificó por SMS/correo a ${delegatedPerson.name} (${delegatedPerson.phone}) con su pase QR.`
          : "";

        showToast(
          `Reserva confirmada en ${btn.dataset.workshop} el ${selectedDate} a las ${btn.dataset.slot}.${delegateNote}`
        );
      });
    });
  }

  document.getElementById("booking-filter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    renderWorkshops();
    showToast("Búsqueda actualizada según tus condiciones.");
  });

  // Modal de asignación inteligente de recojo / responsable
  const delegateModal = document.getElementById("delegate-modal");
  const delegateBanner = document.getElementById("delegate-banner");
  const delegateSummaryText = document.getElementById("delegate-summary-text");

  function openDelegateModal() {
    delegateModal.classList.remove("hidden");
    document.getElementById("del-name").focus();
  }

  function closeDelegateModal() {
    delegateModal.classList.add("hidden");
  }

  document.getElementById("btn-open-delegate").addEventListener("click", openDelegateModal);
  document.getElementById("btn-edit-delegate").addEventListener("click", openDelegateModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeDelegateModal);
  document.getElementById("btn-cancel-modal").addEventListener("click", closeDelegateModal);

  document.getElementById("delegate-form").addEventListener("submit", (e) => {
    e.preventDefault();
    delegatedPerson = {
      name: document.getElementById("del-name").value.trim(),
      relation: document.getElementById("del-relation").value,
      phone: document.getElementById("del-phone").value.trim(),
      email: document.getElementById("del-email").value.trim(),
      scope: document.getElementById("del-scope").value
    };

    delegateSummaryText.textContent = `${delegatedPerson.name} (${delegatedPerson.relation}) • Tel: ${delegatedPerson.phone} • Permiso: ${delegatedPerson.scope}. Alertas automáticas activadas.`;
    delegateBanner.classList.remove("hidden");
    closeDelegateModal();
    showToast(`Responsable ${delegatedPerson.name} vinculado. Recibirá alertas de cambio.`);
  });

  // Carga inicial de talleres
  renderWorkshops();

  /* ========================================================================
     3. SEGMENTO 2: PRESUPUESTO DE REPARACIÓN + CONTROL DE TAMAÑO DE TEXTO
     ======================================================================== */
  let currentScale = 1;
  const minScale = 0.85;
  const maxScale = 1.35;

  function applyTextScale() {
    document.documentElement.style.setProperty("--budget-scale", currentScale.toFixed(2));
  }

  document.getElementById("btn-font-increase").addEventListener("click", () => {
    if (currentScale < maxScale) {
      currentScale += 0.1;
      applyTextScale();
    }
  });

  document.getElementById("btn-font-decrease").addEventListener("click", () => {
    if (currentScale > minScale) {
      currentScale -= 0.1;
      applyTextScale();
    }
  });

  // Foto en Vista 2
  const v2PhotoInput = document.getElementById("v2-photo-input");
  const v2PhotoPreview = document.getElementById("v2-photo-preview");
  const v2ModelInput = document.getElementById("v2-model-input");

  v2PhotoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    v2PhotoPreview.textContent = `📷 Imagen adjunta: "${file.name}" — Características visuales extraídas por IA.`;
    v2PhotoPreview.classList.remove("hidden");
    if (!v2ModelInput.value.trim()) {
      v2ModelInput.value = "Pequeño electrodoméstico / Equipo detectado por visión IA";
    }
  });

  // Lógica de análisis IA y cotización distrital
  document.getElementById("budget-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const modelText = v2ModelInput.value.trim();
    const issueText = document.getElementById("v2-issue-input").value.toLowerCase();

    let diagnosis = {
      title: "Mantenimiento Correctivo General y Calibración",
      explanation: `Análisis sobre "${modelText}": Se requiere desmontaje preventivo, limpieza interna de componentes críticos y ajuste mecánico/eléctrico.`,
      total: "S/ 55.00",
      items: [
        { label: "Diagnóstico técnico instrumentado", price: "S/ 10.00" },
        { label: "Insumos de limpieza y lubricación dieléctrica", price: "S/ 15.00" },
        { label: "Mano de obra especializada certificada", price: "S/ 30.00" }
      ],
      suggestions: [
        { workshop: "MultiRepara Express 360", day: "Mañana • 15:00 hrs", dist: "Sector Centro" },
        { workshop: "ElectroFix Hogar & Cocina", day: "Pasado mañana • 10:30 hrs", dist: "Sector Norte" }
      ]
    };

    if (issueText.includes("cadena") || issueText.includes("freno") || issueText.includes("llanta") || modelText.toLowerCase().includes("bici")) {
      diagnosis = {
        title: "Sincronización de Transmisión y Ajuste de Frenos",
        explanation: `Análisis sobre "${modelText}": La IA detecta desalineación en el descarrilador trasero y desgaste en pastillas/zapatas de freno.`,
        total: "S/ 48.00",
        items: [
          { label: "Calibración de cambios y tensión de cableado", price: "S/ 18.00" },
          { label: "Alineación de disco / zapatas y purgado básico", price: "S/ 15.00" },
          { label: "Desengrase y lubricación de cadena", price: "S/ 15.00" }
        ],
        suggestions: [
          { workshop: "CicloTaller El Pedal Distrital", day: "Mañana • 14:30 hrs", dist: "Sector Centro" },
          { workshop: "BiciLab & Suspensión Pro", day: "Jueves • 16:45 hrs", dist: "Sector Sur" }
        ]
      };
    } else if (issueText.includes("cierre") || issueText.includes("rasg") || issueText.includes("costura") || modelText.toLowerCase().includes("casaca")) {
      diagnosis = {
        title: "Reemplazo de Cremallera Técnica y Refuerzo Textil",
        explanation: `Análisis sobre "${modelText}": Se requiere extracción de dientes dañados, instalación de cierre reforzado y sellado de costura.`,
        total: "S/ 32.00",
        items: [
          { label: "Cierre reforzado de doble carro (según medida)", price: "S/ 12.00" },
          { label: "Confección y refuerzo de costura oculta", price: "S/ 20.00" }
        ],
        suggestions: [
          { workshop: "Sastrería & Puntada Técnica", day: "Mañana • 15:00 hrs", dist: "Sector Sur" },
          { workshop: "Taller Textil Renueva", day: "Viernes • 12:00 hrs", dist: "Sector Norte" }
        ]
      };
    } else if (issueText.includes("motor") || issueText.includes("quema") || issueText.includes("calienta") || issueText.includes("gira")) {
      diagnosis = {
        title: "Rebobinado / Cambio de Carbones y Acople de Motor",
        explanation: `Análisis sobre "${modelText}": Síntoma compatible con desgaste de escobillas de carbón o acople de arrastre trabado por sobrecalentamiento.`,
        total: "S/ 68.00",
        items: [
          { label: "Juego de carbones y acople de transmisión", price: "S/ 28.00" },
          { label: "Mantenimiento de colector y prueba de aislamiento", price: "S/ 15.00" },
          { label: "Mano de obra electromecánica", price: "S/ 25.00" }
        ],
        suggestions: [
          { workshop: "ElectroFix Hogar & Cocina", day: "Mañana • 14:00 hrs", dist: "Sector Norte" },
          { workshop: "MultiRepara Express 360", day: "Jueves • 11:30 hrs", dist: "Sector Centro" }
        ]
      };
    }

    document.getElementById("budget-empty").classList.add("hidden");
    document.getElementById("budget-populated").classList.remove("hidden");

    document.getElementById("diag-title").textContent = diagnosis.title;
    document.getElementById("diag-explanation").textContent = diagnosis.explanation;
    document.getElementById("diag-total-price").textContent = diagnosis.total;

    const breakdownEl = document.getElementById("diag-breakdown");
    breakdownEl.innerHTML = diagnosis.items
      .map((item) => `<li><span>${item.label}</span><strong>${item.price}</strong></li>`)
      .join("");

    const suggestionsEl = document.getElementById("diag-suggestions");
    suggestionsEl.innerHTML = diagnosis.suggestions
      .map(
        (sug) => `
        <div class="suggestion-item">
          <div>
            <strong>${sug.workshop}</strong> <span class="hint-text">(${sug.dist})</span>
            <div style="font-size: 0.88em; color: var(--emerald-dark); font-weight: 700;">Turno sugerido: ${sug.day}</div>
          </div>
          <button type="button" class="btn-outline-navy btn-go-book">Reservar turno</button>
        </div>`
      )
      .join("");

    document.querySelectorAll(".btn-go-book").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchView("vista-1");
        showToast("Redirigido a Realizar Reserva con los datos del taller sugerido.");
      });
    });

    showToast("Presupuesto calculado por IA con tarifas distritales vigentes.");
  });

  /* ========================================================================
     4. SEGMENTO 3: ESCÁNER MORFOLÓGICO Y FICHA TÉCNICA DEL OBJETO
     ======================================================================== */
  const objectPresets = {
    bicicleta: {
      title: "Esquema morfológico: Bicicleta MTB / Urbana Aro 29",
      confidence: "Precisión IA: 98.4%",
      svg: `
        <svg viewBox="0 0 500 280" xmlns="http://www.w3.org/2000/svg">
          <!-- Cuadrícula técnica de fondo -->
          <g stroke="rgba(248,247,244,0.08)" stroke-width="1">
            <line x1="0" y1="70" x2="500" y2="70"/><line x1="0" y1="140" x2="500" y2="140"/><line x1="0" y1="210" x2="500" y2="210"/>
            <line x1="125" y1="0" x2="125" y2="280"/><line x1="250" y1="0" x2="250" y2="280"/><line x1="375" y1="0" x2="375" y2="280"/>
          </g>
          <!-- Ruedas -->
          <circle id="svg-part-1" cx="120" cy="195" r="58" fill="none" stroke="#F8F7F4" stroke-width="5"/>
          <circle cx="120" cy="195" r="46" fill="none" stroke="#10B981" stroke-width="1.5" stroke-dasharray="4 4"/>
          <circle cx="380" cy="195" r="58" fill="none" stroke="#F8F7F4" stroke-width="5"/>
          <!-- Cuadro -->
          <polygon id="svg-part-2" points="120,195 215,195 275,115 175,115" fill="none" stroke="#10B981" stroke-width="4"/>
          <line x1="275" y1="115" x2="380" y2="195" stroke="#F8F7F4" stroke-width="4"/>
          <!-- Sillín y Manubrio -->
          <line x1="175" y1="115" x2="162" y2="82" stroke="#F8F7F4" stroke-width="4"/>
          <rect id="svg-part-3" x="142" y="74" width="42" height="10" rx="4" fill="#10B981"/>
          <line x1="275" y1="115" x2="265" y2="78" stroke="#F8F7F4" stroke-width="4"/>
          <line x1="250" y1="78" x2="288" y2="78" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>
          <!-- Transmisión / Catalina -->
          <circle id="svg-part-4" cx="215" cy="195" r="18" fill="none" stroke="#10B981" stroke-width="4"/>
          <line x1="120" y1="195" x2="215" y2="195" stroke="#F8F7F4" stroke-width="2" stroke-dasharray="3 3"/>
          <!-- Pines indicadores numerados -->
          <g font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">
            <circle cx="85" cy="145" r="13" fill="#10B981"/><text x="85" y="149" fill="#0F2537">1</text>
            <circle cx="225" cy="100" r="13" fill="#10B981"/><text x="225" y="104" fill="#0F2537">2</text>
            <circle cx="162" cy="52" r="13" fill="#10B981"/><text x="162" y="56" fill="#0F2537">3</text>
            <circle cx="225" cy="235" r="13" fill="#10B981"/><text x="225" y="239" fill="#0F2537">4</text>
          </g>
        </svg>`,
      parts: [
        { num: 1, name: "Rueda trasera y disco de freno (160 mm)", desc: "Rin de aluminio doble pared 32 radios con rotor mecánico/hidráulico." },
        { num: 2, name: "Cuadro principal de aleación", desc: "Geometría rígida talla M con cableado interno." },
        { num: 3, name: "Sillín ergonómico y tija ajustable", desc: "Abrazadera de liberación rápida de 31.6 mm." },
        { num: 4, name: "Sistema de transmisión y eje pedalier", desc: "Catalina triple/monoplato con cadena de 9 velocidades." }
      ],
      specs: [
        { key: "Marca / Modelo Estimado", val: "Trek Marlin 5 Gen 2" },
        { key: "Número de Serie (Ubicación)", val: "WTU-2948104-K (Bajo caja pedalier)" },
        { key: "Año de Fabricación", val: "2023 - 2024" },
        { key: "Material Principal", val: "Aluminio Alpha Silver" },
        { key: "Medida de Neumático", val: "29 x 2.20 pulgadas" },
        { key: "Repuestos Compatibles", val: "Estándar Shimano Tourney / Altus" }
      ]
    },
    cafetera: {
      title: "Esquema morfológico: Cafetera Espresso Compacta",
      confidence: "Precisión IA: 97.1%",
      svg: `
        <svg viewBox="0 0 500 280" xmlns="http://www.w3.org/2000/svg">
          <rect x="145" y="35" width="210" height="210" rx="14" fill="none" stroke="#F8F7F4" stroke-width="4"/>
          <rect x="145" y="35" width="210" height="45" rx="10" fill="rgba(16,185,129,0.18)" stroke="#10B981" stroke-width="2.5"/>
          <circle cx="250" cy="58" r="12" fill="none" stroke="#F8F7F4" stroke-width="2.5"/>
          <rect x="210" y="95" width="80" height="26" rx="4" fill="none" stroke="#10B981" stroke-width="3"/>
          <line x1="290" y1="108" x2="345" y2="108" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>
          <line x1="355" y1="105" x2="385" y2="175" stroke="#F8F7F4" stroke-width="4" stroke-linecap="round"/>
          <rect x="160" y="218" width="180" height="18" rx="4" fill="rgba(16,185,129,0.25)" stroke="#10B981" stroke-width="2"/>
          <g font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">
            <circle cx="120" cy="58" r="13" fill="#10B981"/><text x="120" y="62" fill="#0F2537">1</text>
            <circle cx="380" cy="95" r="13" fill="#10B981"/><text x="380" y="99" fill="#0F2537">2</text>
            <circle cx="408" cy="165" r="13" fill="#10B981"/><text x="408" y="169" fill="#0F2537">3</text>
            <circle cx="120" cy="226" r="13" fill="#10B981"/><text x="120" y="230" fill="#0F2537">4</text>
          </g>
        </svg>`,
      parts: [
        { num: 1, name: "Panel superior y manómetro térmico", desc: "Indicador analógico de temperatura y botones de extracción." },
        { num: 2, name: "Portafiltro presurizado (51 mm)", desc: "Cabezal de aluminio fundido con mango aislante." },
        { num: 3, name: "Lanceta vaporizadora de leche", desc: "Tubo articulado de acero inoxidable con boquilla desmontable." },
        { num: 4, name: "Bandeja de goteo extraíble", desc: "Rejilla metálica con flotador indicador de llenado." }
      ],
      specs: [
        { key: "Marca / Modelo Estimado", val: "Oster PrimaLatte / BVSTEM6603" },
        { key: "Número de Serie (Ubicación)", val: "SN-88412-OST (Base inferior)" },
        { key: "Potencia / Voltaje", val: "1050 W / 220V - 60Hz" },
        { key: "Presión de Bomba", val: "15 Bares (Bomba italiana)" },
        { key: "Capacidad de Depósito", val: "1.5 Litros removible" },
        { key: "Falla Frecuente Asociada", val: "Sello de silicona de grupo o bomba obstruida" }
      ]
    },
    casaca: {
      title: "Esquema morfológico: Casaca Técnica Impermeable",
      confidence: "Precisión IA: 96.8%",
      svg: `
        <svg viewBox="0 0 500 280" xmlns="http://www.w3.org/2000/svg">
          <path d="M190,45 L310,45 L375,115 L345,140 L310,105 L310,240 L190,240 L190,105 L155,140 L125,115 Z" fill="none" stroke="#F8F7F4" stroke-width="4" stroke-linejoin="round"/>
          <path d="M215,45 Q250,20 285,45" fill="none" stroke="#10B981" stroke-width="3.5"/>
          <line x1="250" y1="45" x2="250" y2="240" stroke="#10B981" stroke-width="3.5" stroke-dasharray="6 4"/>
          <line x1="205" y1="165" x2="232" y2="195" stroke="#10B981" stroke-width="3"/>
          <line x1="295" y1="165" x2="268" y2="195" stroke="#10B981" stroke-width="3"/>
          <g font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">
            <circle cx="250" cy="18" r="13" fill="#10B981"/><text x="250" y="22" fill="#0F2537">1</text>
            <circle cx="275" cy="130" r="13" fill="#10B981"/><text x="275" y="134" fill="#0F2537">2</text>
            <circle cx="132" cy="158" r="13" fill="#10B981"/><text x="132" y="162" fill="#0F2537">3</text>
            <circle cx="345" cy="205" r="13" fill="#10B981"/><text x="345" y="209" fill="#0F2537">4</text>
          </g>
        </svg>`,
      parts: [
        { num: 1, name: "Cuello alto y capucha ergonómica", desc: "Costura sellada con cordón elástico de ajuste." },
        { num: 2, name: "Cremallera central termosellada", desc: "Cierre de nylon #5 resistente al agua con solapa interna." },
        { num: 3, name: "Puño articulado con ajuste velcro", desc: "Refuerzo de alta abrasión en borde de manga." },
        { num: 4, name: "Bolsillo lateral con cierre oculto", desc: "Forro interior de malla transpirable." }
      ],
      specs: [
        { key: "Prenda / Categoría", val: "Chaqueta Outdoor Shell 2.5 Capas" },
        { key: "Código de Lote / Etiqueta", val: "LOT-TX-9042 (Costura interna izquierda)" },
        { key: "Composición Textil", val: "100% Poliéster Ripstop con membrana PU" },
        { key: "Tipo de Costura", val: "Termosellada + puntada recta 3 mm" },
        { key: "Cierre Compatible", val: "YKK AquaGuard #5 (65 cm)" },
        { key: "Recomendación de Taller", val: "No perforar con aguja gruesa; usar cinta térmica" }
      ]
    }
  };

  function loadObjectBlueprint(presetKey) {
    const data = objectPresets[presetKey] || objectPresets.bicicleta;

    document.getElementById("v3-object-title").textContent = data.title;
    document.getElementById("v3-confidence").textContent = data.confidence;
    document.getElementById("v3-svg-container").innerHTML = data.svg;

    const partsListEl = document.getElementById("v3-parts-list");
    partsListEl.innerHTML = data.parts
      .map(
        (p) => `
        <li class="part-item" data-part="${p.num}">
          <div class="part-item-header">
            <span class="part-number">${p.num}</span>
            <span>${p.name}</span>
          </div>
          <p>${p.desc}</p>
        </li>`
      )
      .join("");

    const specsGridEl = document.getElementById("v3-specs-grid");
    specsGridEl.innerHTML = data.specs
      .map(
        (s) => `
        <div class="spec-box">
          <div class="spec-key">${s.key}</div>
          <div class="spec-val">${s.val}</div>
        </div>`
      )
      .join("");

    // Interactividad entre lista de partes y gráfico SVG
    document.querySelectorAll(".part-item").forEach((item) => {
      item.addEventListener("mouseenter", () => {
        document.querySelectorAll(".part-item").forEach((el) => el.classList.remove("highlighted"));
        item.classList.add("highlighted");
      });
    });
  }

  // Botones de ejemplo rápido
  const presetButtons = document.querySelectorAll(".btn-chip");
  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadObjectBlueprint(btn.dataset.preset);
    });
  });

  // Subida de fotografía real en Vista 3
  document.getElementById("v3-photo-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const name = file.name.toLowerCase();
    let chosen = "bicicleta";
    if (name.includes("cafe") || name.includes("electro") || name.includes("licua")) {
      chosen = "cafetera";
    } else if (name.includes("ropa") || name.includes("casaca") || name.includes("prenda")) {
      chosen = "casaca";
    }

    presetButtons.forEach((b) => b.classList.toggle("active", b.dataset.preset === chosen));
    loadObjectBlueprint(chosen);
    showToast(`Fotografía "${file.name}" procesada: esquema morfológico y serie extraídos.`);
  });

  // Inicializar Vista 3 con bicicleta por defecto
  loadObjectBlueprint("bicicleta");
});