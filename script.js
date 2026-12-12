// Datos centralizados y vigentes del sistema municipal Conecta Parques
const ESPACIOS = [
    {
        id: 1,
        titulo: "Cancha Sintética Fútbol 7 — N° 2",
        parque: "Parque Zonal Huiracocha",
        estado: "Disponible ahora",
        disponibleInmediato: true,
        trasladoMin: 12,
        costo: 15,
        costoTexto: "S/ 15 por hora (split grupal)",
        condiciones: "Césped recién mantenido, iluminación LED activa y vestuarios abiertos.",
        restricciones: "Apto para todas las edades. Máximo 14 jugadores en cancha. Ingreso con zapatillas sin toperoles de metal.",
        maxPersonas: 14,
        horarios: ["Hoy 18:00 - 19:00", "Hoy 19:00 - 20:00", "Hoy 20:00 - 21:00"],
        intenciones: ["rapido", "grupo"],
        actualizadoHace: "Actualizado hace 4 min"
    },
    {
        id: 2,
        titulo: "Zona Familiar de Picnic y Parrillas",
        parque: "Parque Zonal Sinchi Roca",
        estado: "Disponible ahora",
        disponibleInmediato: true,
        trasladoMin: 20,
        costo: 0,
        costoTexto: "Ingreso gratuito (registro simple)",
        condiciones: "Mesas con sombra, baños accesibles a 30 m y estacionamiento vigilado.",
        restricciones: "Ingreso libre para niños, adultos mayores y mascotas con correa. Prohibido hacer fogatas fuera de los módulos.",
        maxPersonas: 20,
        horarios: ["Hoy 12:00 - 15:00", "Hoy 15:00 - 18:00", "Mañana 10:00 - 14:00"],
        intenciones: ["grupo", "gratis"],
        actualizadoHace: "Actualizado hace 2 min"
    },
    {
        id: 3,
        titulo: "Clase Guiada de Tai Chi y Movilidad",
        parque: "Alameda Central — Explanada Norte",
        estado: "Cupos abiertos",
        disponibleInmediato: true,
        trasladoMin: 8,
        costo: 0,
        costoTexto: "100% Gratuito",
        condiciones: "Suelo plano antideslizante, instructor municipal certificado.",
        restricciones: "Ideal si buscas algo distinto sin experiencia previa. Apto desde los 12 años sin límite de edad.",
        maxPersonas: 25,
        horarios: ["Hoy 17:30 - 18:30", "Mañana 08:00 - 09:00"],
        intenciones: ["rapido", "nuevo", "gratis"],
        actualizadoHace: "Actualizado hace 1 min"
    },
    {
        id: 4,
        titulo: "Circuito Guiado de Observación de Aves",
        parque: "Humedal Urbano El Bosque",
        estado: "Pocos cupos",
        disponibleInmediato: false,
        trasladoMin: 25,
        costo: 5,
        costoTexto: "S/ 5 (incluye préstamo de binoculares)",
        condiciones: "Sendero peatonal de madera en buen estado, recorrido tranquilo de 1.5 km.",
        restricciones: "Por conservación ambiental, ingreso solo desde 8 años en adelante y sin mascotas.",
        maxPersonas: 10,
        horarios: ["Mañana 07:30 - 09:00", "Sábado 07:30 - 09:00"],
        intenciones: ["nuevo", "grupo"],
        actualizadoHace: "Actualizado hace 7 min"
    },
    {
        id: 5,
        titulo: "Cancha Multi-deporte (Básquet / Vóley)",
        parque: "Complejo Deportivo Los Álamos",
        estado: "Disponible ahora",
        disponibleInmediato: true,
        trasladoMin: 10,
        costo: 8,
        costoTexto: "S/ 8 por hora",
        condiciones: "Tableros acrílicos nuevos, malla instalada y bebederos operativos.",
        restricciones: "Sin restricción de edad. Menores de 10 años deben estar acompañados por un adulto.",
        maxPersonas: 12,
        horarios: ["Hoy 18:30 - 19:30", "Hoy 19:30 - 20:30"],
        intenciones: ["rapido", "grupo"],
        actualizadoHace: "Actualizado hace 3 min"
    }
];

let currentIntent = "todos";
let selectedSpace = null;

const cardsGrid = document.getElementById("cardsGrid");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const pills = document.querySelectorAll(".pill");

// Elementos del modal
const modalOverlay = document.getElementById("modalOverlay");
const modalFormView = document.getElementById("modalFormView");
const modalSuccessView = document.getElementById("modalSuccessView");
const bookingForm = document.getElementById("bookingForm");
const submitBookingBtn = document.getElementById("submitBookingBtn");
const groupSizeInput = document.getElementById("groupSize");
const accessWarning = document.getElementById("accessWarning");

function renderCards() {
    const query = searchInput.value.trim().toLowerCase();
    const sortBy = sortSelect.value;

    let filtered = ESPACIOS.filter(item => {
        const matchesIntent = currentIntent === "todos" || item.intenciones.includes(currentIntent);
        const matchesText =
            item.titulo.toLowerCase().includes(query) ||
            item.parque.toLowerCase().includes(query) ||
            item.condiciones.toLowerCase().includes(query);
        return matchesIntent && matchesText;
    });

    filtered.sort((a, b) => {
        if (sortBy === "tiempo") return a.trasladoMin - b.trasladoMin;
        if (sortBy === "costo") return a.costo - b.costo;
        return Number(b.disponibleInmediato) - Number(a.disponibleInmediato);
    });

    const hasFilters = currentIntent !== "todos" || query.length > 0;
    resetFiltersBtn.hidden = !hasFilters;
    resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "espacio verificado" : "espacios verificados"}`;

    if (filtered.length === 0) {
        cardsGrid.innerHTML = `
            <div class="card" style="grid-column: 1 / -1; text-align: center;">
                <h3>No encontramos espacios con ese filtro</h3>
                <p>Prueba seleccionando "Todos los espacios" o borrando el texto de búsqueda.</p>
            </div>
        `;
        return;
    }

    cardsGrid.innerHTML = filtered.map(item => `
        <article class="card">
            <div>
                <div class="card-top">
                    <span class="status-tag ${item.disponibleInmediato ? "status-open" : "status-limited"}">
                        ${item.estado}
                    </span>
                    <small style="color: var(--muted);">${item.actualizadoHace}</small>
                </div>
                <h3>${item.titulo}</h3>
                <p class="park-name">📍 ${item.parque}</p>
            </div>

            <ul class="metrics-list">
                <li><strong>⏱️ Traslado estimado:</strong> ${item.trasladoMin} min desde tu zona</li>
                <li><strong>💰 Costo claro:</strong> ${item.costoTexto}</li>
                <li><strong>🏟️ Condiciones:</strong> ${item.condiciones}</li>
            </ul>

            <div class="access-note">
                <strong>ℹ️ Reglas de ingreso:</strong> ${item.restricciones}
            </div>

            <div class="card-actions">
                <button class="btn-primary" onclick="openBookingModal(${item.id})">
                    Reservar en 1 paso
                </button>
                <button class="btn-secondary" onclick="copyOfficialInfo(${item.id})" title="Copiar enlace oficial vigente">
                    Compartir
                </button>
            </div>
        </article>
    `).join("");
}

// Eventos de filtros por intención
pills.forEach(pill => {
    pill.addEventListener("click", () => {
        pills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        currentIntent = pill.dataset.intent;
        renderCards();
    });
});

searchInput.addEventListener("input", renderCards);
sortSelect.addEventListener("change", renderCards);

resetFiltersBtn.addEventListener("click", () => {
    currentIntent = "todos";
    searchInput.value = "";
    pills.forEach(p => p.classList.toggle("active", p.dataset.intent === "todos"));
    renderCards();
});

// Compartir información vigente (evita cadenas desactualizadas en chats)
window.copyOfficialInfo = function(id) {
    const item = ESPACIOS.find(e => e.id === id);
    if (!item) return;

    const mensaje = `🌿 *Conecta Parques (Info Oficial Vigente)*\n` +
        `• Espacio: ${item.titulo} (${item.parque})\n` +
        `• Estado: ${item.estado} (${item.actualizadoHace})\n` +
        `• Costo: ${item.costoTexto}\n` +
        `• Reglas de ingreso: ${item.restricciones}\n` +
        `• Horarios hoy: ${item.horarios.join(", ")}`;

    navigator.clipboard?.writeText(mensaje);
    alert("¡Información oficial vigente copiada! Ya puedes pegarla en tu chat grupal con datos actualizados.");
};

// Abrir modal de reserva simplificada (1 sola pantalla, pocos campos)
window.openBookingModal = function(id) {
    selectedSpace = ESPACIOS.find(e => e.id === id);
    if (!selectedSpace) return;

    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    submitBookingBtn.disabled = false;
    submitBookingBtn.textContent = "Confirmar reserva ahora";
    document.getElementById("copyFeedback").textContent = "";

    const badge = document.getElementById("modalBadge");
    badge.textContent = selectedSpace.estado;
    badge.className = `status-tag ${selectedSpace.disponibleInmediato ? "status-open" : "status-limited"}`;

    document.getElementById("modalTitle").textContent = selectedSpace.titulo;
    document.getElementById("modalSummary").textContent = `📍 ${selectedSpace.parque} • ${selectedSpace.actualizadoHace}`;

    document.getElementById("modalDetails").innerHTML = `
        <strong>Costo:</strong> ${selectedSpace.costoTexto}<br>
        <strong>Condiciones:</strong> ${selectedSpace.condiciones}<br>
        <strong>Acceso:</strong> ${selectedSpace.restricciones}
    `;

    const timeSlot = document.getElementById("timeSlot");
    timeSlot.innerHTML = selectedSpace.horarios.map(h => `<option value="${h}">${h}</option>`).join("");

    groupSizeInput.max = selectedSpace.maxPersonas;
    groupSizeInput.value = 2;
    validateGroupSize();

    modalOverlay.hidden = false;
};

function validateGroupSize() {
    if (!selectedSpace) return;
    const count = Number(groupSizeInput.value);
    if (count > selectedSpace.maxPersonas) {
        accessWarning.hidden = false;
        accessWarning.textContent = `⚠️ El aforo máximo para este espacio es de ${selectedSpace.maxPersonas} personas.`;
    } else {
        accessWarning.hidden = true;
    }
}

groupSizeInput.addEventListener("input", validateGroupSize);

// Confirmación inequívoca para evitar clics repetidos por duda
bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedSpace) return;

    // Bloqueo inmediato del botón con feedback visual claro
    submitBookingBtn.disabled = true;
    submitBookingBtn.textContent = "Registrando reserva...";

    const userName = document.getElementById("userName").value.trim();
    const slot = document.getElementById("timeSlot").value;
    const people = document.getElementById("groupSize").value;
    const code = "CP-" + Math.floor(1000 + Math.random() * 9000);

    setTimeout(() => {
        modalFormView.hidden = true;
        modalSuccessView.hidden = false;

        document.getElementById("ticketCode").textContent = code;
        document.getElementById("confirmationSummary").innerHTML = `
            <p style="margin:0 0 0.4rem;"><strong>Titular:</strong> ${userName}</p>
            <p style="margin:0 0 0.4rem;"><strong>Espacio:</strong> ${selectedSpace.titulo} (${selectedSpace.parque})</p>
            <p style="margin:0 0 0.4rem;"><strong>Horario asegurado:</strong> ${slot}</p>
            <p style="margin:0 0 0.4rem;"><strong>Grupo:</strong> ${people} persona(s)</p>
            <p style="margin:0; color:#1e428a;"><strong>Recuerda:</strong> ${selectedSpace.restricciones}</p>
        `;

        document.getElementById("shareWhatsAppBtn").onclick = () => {
            const shareText = `✅ *Reserva Confirmada — Conecta Parques*\n` +
                `Código: ${code}\n` +
                `Lugar: ${selectedSpace.titulo} (${selectedSpace.parque})\n` +
                `Horario: ${slot} (${people} personas)\n` +
                `Costo: ${selectedSpace.costoTexto}\n` +
                `Reglas de ingreso: ${selectedSpace.restricciones}`;
            navigator.clipboard?.writeText(shareText);
            document.getElementById("copyFeedback").textContent = "✓ Comprobante y reglas de ingreso copiados para compartir.";
        };
    }, 350);
});

function closeModal() {
    modalOverlay.hidden = true;
}

document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("doneBtn").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
});

// Inicializar vista
renderCards();
