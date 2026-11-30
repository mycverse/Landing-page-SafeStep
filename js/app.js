"use strict";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const ICONS = {
  shield:
    '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  route:
    '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h9a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/>',
  pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  locate:
    '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 18-6-6 6-6M9 12h12"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m7 21 4-7 2-5 3 4 4 1M13 9l-5 2-3 3M11 14l5 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  alert: '<path d="M12 3 2 21h20L12 3ZM12 9v5M12 17h.01"/>',
  cone: '<path d="m9 3-6 17h18L15 3zM7 9h10M5 15h14"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  bench: '<path d="M4 7h16v7H4zM2 14h20M6 14v5M18 14v5M4 10h16"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  save: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4M9 13l6 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  camera:
    '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="m8 6 2-3h4l2 3"/><circle cx="12" cy="13" r="4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20H4zM13 7l4 4"/>',
  access:
    '<circle cx="12" cy="4" r="2"/><path d="M4 9h16M12 9v6M12 15l-5 6M12 15l5 6"/>',
  layers: '<path d="m12 3 10 6-10 6L2 9zM2 13l10 6 10-6M2 17l10 6 10-6"/>',
  play: '<path d="m8 5 12 7-12 7z"/>',
  flag: '<path d="M4 22V3l8 3 8-3v12l-8 3-8-3"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  car: '<path d="m5 7 2-4h10l2 4 2 4v7H3v-7zM3 12h18M7 15h.01M17 15h.01"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};
function icon(n) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.info}</svg>`;
}
function hydrate(root = document) {
  root
    .querySelectorAll("[data-icon]")
    .forEach((e) => (e.innerHTML = icon(e.dataset.icon)));
}
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const get = (k, f) => {
  try {
    return JSON.parse(localStorage.getItem("safestep:" + k)) ?? f;
  } catch {
    return f;
  }
};
const put = (k, v) => {
  try {
    localStorage.setItem("safestep:" + k, JSON.stringify(v));
    return true;
  } catch {
    toast("No se pudo guardar. Revisa el espacio disponible.");
    return false;
  }
};
let risks = get("risks", INITIAL_RISKS),
  saved = get("saved", []),
  history = get("history", []),
  profile = get("profile", {
    mobility: "regular",
    stairs: false,
    slope: false,
    pace: 4,
  }),
  view = "mapa",
  destination = null,
  route = null,
  catFilter = "all",
  lightFilter = "all",
  mapLayer = "risks",
  routeFilter = "all",
  query = "",
  selectedRisk = null,
  form = null,
  picking = null,
  nearPoint = null,
  nearList = [],
  navigation = null,
  toastTimer;
let mapScale = 1,
  panX = 0,
  panY = 0,
  baseScale = 1;
const severity = (r) =>
  r.severity === "high"
    ? "Alto"
    : r.severity === "low"
      ? "Menor riesgo"
      : "Precaución";
const formatDate = (d) =>
  new Date(d).toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
const currentRisks = () => risks.filter((r) => r.status === "Activo");
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function segDistance(p, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = Math.max(
      0,
      Math.min(
        1,
        ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy || 1),
      ),
    );
  return Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy);
}
function onRoute(p, r = route) {
  return (
    !!r &&
    r.points
      .slice(1)
      .some(
        (b, i) => segDistance(p, r.points[i], b) < (32 / 1000) * UNITS_PER_KM,
      )
  );
}
function routesFor(id) {
  return (ROUTE_POINTS[id] || []).map((points, i) => {
    const t = ROUTE_TYPES[i],
      km =
        points
          .slice(1)
          .reduce(
            (s, b, j) =>
              s + Math.hypot(b[0] - points[j][0], b[1] - points[j][1]),
            0,
          ) / UNITS_PER_KM;
    return {
      ...t,
      points,
      km,
      minutes: Math.max(
        1,
        Math.round((km / Number(profile.pace || 4)) * 60) +
          Number(profile.restMargin || 0),
      ),
      key: id + ":" + t.id,
      via: typeof ROUTE_VIA === "undefined" ? "" : ROUTE_VIA[id]?.[i] || "",
      dest: id,
    };
  });
}
function compatible(r) {
  return (
    ((!profile.stairs &&
      !["senior", "wheelchair"].includes(profile.mobility)) ||
      !r.stairs) &&
    ((!profile.slope && !["senior", "wheelchair"].includes(profile.mobility)) ||
      r.slope <= 8) &&
    (profile.mobility !== "wheelchair" ||
      (r.ramp === "Disponibles" && r.sidewalk.includes("amplia")))
  );
}
function availableRoutes() {
  return destination
    ? routesFor(destination.id).filter(
        (r) =>
          compatible(r) &&
          (routeFilter === "all" ||
            (routeFilter === "accessible" &&
              r.ramp === "Disponibles" &&
              !r.stairs &&
              r.slope <= 8) ||
            (routeFilter === "flat" && r.slope <= 3) ||
            (routeFilter === "stairs" && r.stairs)) &&
          (!extras.preferLight || r.light === "Buena") &&
          (!extras.preferTraffic || r.traffic === "Baja") &&
          (!extras.preferLowRisk || r.difficulty === "Baja"),
      )
    : [];
}
function toast(msg) {
  const e = $("#toast");
  e.textContent = msg;
  e.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.classList.remove("show"), 3200);
}
function modal(title, body) {
  $("#modal").setAttribute("aria-label", title);
  $("#modalContent").innerHTML =
    `<div class="modal-head"><h2>${esc(title)}</h2><button data-act="close-modal" aria-label="Cerrar" class="icon-btn">${icon("close")}</button></div>${body}`;
  if (!$("#modal").open) $("#modal").showModal();
}
function header(k, title, desc) {
  return `<p class="eyebrow">${esc(k)}</p><h1>${esc(title)}</h1><p class="sub">${esc(desc)}</p>`;
}
function notice(t, kind = "") {
  return `<div class="notice ${kind}">${icon(kind === "warning" ? "alert" : kind === "ok" ? "check" : "info")}<span>${esc(t)}</span></div>`;
}
function btn(t, a, cls = "outline", ic = "", extra = "") {
  return `<button class="${cls}" data-act="${a}" ${extra}>${ic ? icon(ic) : ""}${esc(t)}</button>`;
}
function back(t = "Volver al mapa", a = "mapa") {
  return btn(t, a, "back", "back");
}
function empty(t) {
  return `<div class="empty">${icon("info")}<p>${esc(t)}</p></div>`;
}
function statusRow(k, v) {
  return `<div class="status-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`;
}
function riskLine(r) {
  return `<button class="risk-line" data-act="risk" data-id="${esc(r.id)}"><span class="risk-symbol ${r.severity === "high" ? "high" : r.severity === "low" ? "low" : ""}">${icon(CATEGORIES[r.cat]?.icon)}</span><span class="txt"><strong>${esc(CATEGORIES[r.cat]?.label || "Riesgo")}</strong><small>${esc(r.street)}</small></span>${icon("chevron")}</button>`;
}
function riskBadge(r) {
  return `<span class="badge ${r.severity === "high" ? "bad" : r.severity === "low" ? "good" : "warn"}">${severity(r)}</span>`;
}
function searchResults() {
  const normalized = (s) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase(),
    q = normalized(query.trim()),
    list = PLACES.filter(
      (p) => !q || normalized(p.name + " " + p.area).includes(q),
    );
  return list.length
    ? list
        .map(
          (p) =>
            `<button class="choice ${destination?.id === p.id ? "active" : ""}" data-act="choose-place" data-id="${p.id}" aria-pressed="${destination?.id === p.id}"><span class="choice-icon">${icon("pin")}</span><span class="txt"><strong>${esc(p.name)}</strong><small>${esc(p.area)}</small></span>${icon(destination?.id === p.id ? "check" : "chevron")}</button>`,
        )
        .join("")
    : empty("No se encontró el destino. Prueba otro nombre del catálogo.");
}
function mapPanel() {
  return (
    header(
      "Mapa y riesgos",
      "Buscar una ruta peatonal",
      "Planifica tu recorrido y conoce las condiciones del entorno antes de salir.",
    ) +
    `<div class="field"><label for="origin">Punto de origen</label><div class="input-wrap"><span>${icon("locate")}</span><input id="origin" value="${esc(ORIGIN.name)}" readonly></div></div><div class="field"><label for="destination">Buscar destino</label><div class="input-wrap"><span>${icon("search")}</span><input id="destination" placeholder="Ej. UPC San Miguel" value="${esc(query)}" autocomplete="off"></div></div><div class="section-head"><h2>${query ? "Coincidencias" : "Destinos de ejemplo"}</h2><span class="muted">San Miguel</span></div><div id="suggestions" class="choices">${searchResults()}</div><div style="margin-top:13px">${btn("Generar ruta", "generate", "primary full", "route", destination ? "" : "disabled")}</div><div class="section"><div class="section-head"><h2>Riesgos cercanos</h2>${btn("Ver filtros", "filters", "link-btn", "filter")}</div>${currentRisks().slice(0, 3).map(riskLine).join("")}</div><div class="section">${notice("Cartografía real de OpenStreetMap. Tu ubicación, los riesgos y las condiciones son de demostración.")}</div>`
  );
}
function routeCard(r) {
  return `<button class="route-card ${route?.key === r.key ? "active" : ""}" data-act="select-route" data-id="${r.key}" aria-pressed="${route?.key === r.key}"><div class="row between"><h3><span style="color:${r.color}">●</span> ${esc(r.name)}</h3><span class="badge ${r.difficulty === "Baja" ? "good" : r.difficulty === "Alta" ? "bad" : "warn"}">${r.difficulty}</span></div><strong>${r.minutes} min</strong> · <small>${r.km.toFixed(2)} km · ${currentRisks().filter((x) => onRoute(x, r)).length} riesgos registrados</small>${r.via ? `<span class="route-via">Por ${esc(r.via)}</span>` : ""}</button>`;
}
function routePanel() {
  if (!destination)
    return (
      header(
        "Rutas",
        "Mis rutas",
        "Consulta y compara alternativas de desplazamiento peatonal.",
      ) +
      btn("Buscar una ruta", "mapa", "primary full", "search") +
      routeLibrary()
    );
  let list = availableRoutes();
  return (
    header(
      "Planificación",
      "Ruta peatonal generada",
      `Desde tu ubicación simulada hasta ${destination.name}.`,
    ) +
    `<div class="row between"><h2>Alternativas de recorrido</h2><span class="badge">${list.length} disponibles</span></div><div class="field"><label for="routeFilter">Filtrar rutas por accesibilidad</label><select id="routeFilter"><option value="all">Todas las condiciones</option><option value="accessible">Sin escaleras · con rampas</option><option value="flat">Pendiente máxima 3%</option><option value="stairs">Con escaleras</option></select></div>${list.length ? list.map(routeCard).join("") : empty("No hay rutas que cumplan las condiciones seleccionadas. Cambia los filtros o preferencias.")}<div class="section"><h2>Preferencias del recorrido</h2><label class="check"><input id="routeAvoidStairs" type="checkbox" ${profile.stairs ? "checked" : ""}> Evitar escaleras</label><label class="check"><input id="routeAvoidSlope" type="checkbox" ${profile.slope ? "checked" : ""}> Evitar pendientes fuertes (&gt; 8%)</label><label class="check"><input id="preferLight" type="checkbox" ${extras.preferLight ? "checked" : ""}> Buena iluminación</label><label class="check"><input id="preferTraffic" type="checkbox" ${extras.preferTraffic ? "checked" : ""}> Baja congestión</label><label class="check"><input id="preferLowRisk" type="checkbox" ${extras.preferLowRisk ? "checked" : ""}> Baja dificultad</label>${btn("Aplicar preferencias", "apply-route-prefs", "primary full", "check")}</div>${route ? routeInfo() : ""}${routeLibrary()}<div class="section">${btn("Buscar otro destino", "mapa", "outline full", "search")}</div>`
  );
}
function routeInfo() {
  let r = route,
    rr = currentRisks().filter((x) => onRoute(x, r)),
    rest = REST.filter((x) => onRoute(x, r));
  return `<div class="section"><div class="section-head"><h2>Información del recorrido</h2><span class="badge good">Datos demo</span></div><div class="stats"><div class="stat">${icon("clock")}<strong>${r.minutes} min</strong><small>Tiempo estimado</small></div><div class="stat">${icon("route")}<strong>${r.km.toFixed(2)} km</strong><small>Distancia</small></div></div><div class="box">${statusRow("Dificultad", r.difficulty)}${statusRow("Iluminación", r.light)}${statusRow("Congestión", r.traffic)}${statusRow("Rampas", r.ramp)}${statusRow("Escaleras", r.stairs ? "Presentes" : "No registradas")}${statusRow("Veredas", r.sidewalk)}${statusRow("Pendiente máxima", r.slope + "%")}</div>${r.slope > 8 ? notice("Esta alternativa tiene una pendiente superior al 8%.", "warning") : (profile.slope || profile.mobility !== "regular" || profile.stairs) && r.slope > 0 ? notice("Atención: el recorrido de ejemplo incluye una pendiente moderada de " + r.slope + "%.", "warning") : ""}<div class="route-actions">${btn("Accesibilidad", "access-details", "outline", "access")}${btn("Características", "route-details", "outline", "list")}${btn("Iluminación", "light-details", "outline", "sun")}${btn("Congestión", "traffic-details", "outline", "car")}</div></div><div class="section"><h2>Riesgos en el recorrido (${rr.length})</h2>${rr.length ? rr.map(riskLine).join("") : empty("No hay riesgos registrados en esta ruta de ejemplo.")}<div class="route-actions">${btn("Obstáculos", "route-risk", "outline", "cone", 'data-type="obra"')}${btn("Veredas", "route-risk", "outline", "walk", 'data-type="vereda"')}${btn("Cruces", "route-risk", "outline", "alert", 'data-type="cruce"')}${btn("Obras y cierres", "route-risk", "outline", "ban", 'data-type="works"')}</div></div><div class="section"><h2>Puntos de descanso (${rest.length})</h2>${rest.length ? rest.map((b) => `<button class="risk-line" data-act="rest" data-id="${b.id}"><span class="risk-symbol low">${icon("bench")}</span><span class="txt"><strong>${esc(b.name)}</strong><small>${esc(b.street)}</small></span>${icon("chevron")}</button>`).join("") : empty("No hay puntos de descanso registrados en este recorrido.")}</div><div class="section stack">${btn(saved.some((x) => x.key === r.key) ? "Quitar de rutas frecuentes" : "Guardar ruta", "save-route", "outline full", "save")}${btn("Compartir ruta", "share-route", "outline full", "share")}<label class="check"><input type="checkbox" id="arrivalToggle" ${extras.arrival ? "checked" : ""}> Avisar llegada a contactos (demo)</label>${btn("Iniciar recorrido simulado", "start-nav", "primary full", "play")}</div>`;
}
function savedPanel() {
  return `<div class="section"><h2>Rutas frecuentes (${saved.length})</h2>${saved.length ? saved.map((s) => `<div class="box row"><button class="choice" data-act="open-saved" data-id="${s.key}"><span class="txt"><strong>${esc(PLACES.find((p) => p.id === s.dest)?.name)}</strong><small>${esc(s.name)}</small></span>${icon("chevron")}</button><button data-act="remove-saved" data-id="${s.key}" aria-label="Quitar ruta guardada">${icon("trash")}</button></div>`).join("") : empty("Aún no has guardado rutas frecuentes.")}</div>`;
}
function historyPanel() {
  return `<div class="section"><h2>Historial de recorridos (${history.length})</h2>${history.length ? history.map((h) => `<button class="choice" data-act="open-saved" data-id="${h.key}"><span class="choice-icon">${icon("clock")}</span><span class="txt"><strong>${esc(PLACES.find((p) => p.id === h.dest)?.name)}</strong><small>${esc(formatDate(h.date))} · ${esc(h.name)}</small></span>${icon("chevron")}</button>`).join("") : empty("Los recorridos completados aparecerán aquí.")}</div>`;
}
function filtersPanel() {
  return (
    back() +
    header(
      "Mapa y riesgos",
      "Filtrar riesgos",
      "Selecciona las condiciones que deseas visualizar en el mapa.",
    ) +
    `<div class="section"><h2>Categoría de riesgo</h2><div class="choices">${[["all", "Todas las categorías", "layers"], ...Object.entries(CATEGORIES).map(([k, v]) => [k, v.label, v.icon])].map(([k, t, i]) => `<button class="choice ${catFilter === k ? "active" : ""}" data-act="filter-cat" data-id="${k}" aria-pressed="${catFilter === k}"><span class="choice-icon">${icon(i)}</span><span class="txt">${esc(t)}</span>${catFilter === k ? icon("check") : ""}</button>`).join("")}</div></div><div class="section"><div class="field"><label for="trustFilter">Nivel de veracidad</label><select id="trustFilter"><option value="all">Todos</option><option value="verified">Verificados</option><option value="high">Alta confianza</option></select></div><div class="field"><label for="lightFilter">Iluminación de la zona</label><select id="lightFilter"><option value="all">Todas las condiciones</option>${["Buena", "Regular", "Baja", "Sin datos"].map((x) => `<option>${x}</option>`).join("")}</select></div><div class="field"><label for="mapLayer">Información visible</label><select id="mapLayer"><option value="risks">Riesgos urbanos</option><option value="zones">Iluminación y congestión</option><option value="rest">Puntos de descanso</option><option value="all">Todos los datos</option></select></div></div><div class="stack">${btn("Aplicar filtros", "apply-filters", "primary full", "check")}${btn("Restablecer filtros", "reset-filters", "outline full")}</div><div class="section">${notice("Los filtros modifican los marcadores visibles. Los datos son ilustrativos.")}</div>`
  );
}
function riskPanel() {
  let r = risks.find((x) => x.id === selectedRisk);
  if (!r) return mapPanel();
  return (
    back() +
    header(
      "Detalle de riesgo",
      CATEGORIES[r.cat]?.label || "Riesgo",
      "Información registrada en este punto del mapa.",
    ) +
    `<div class="row between">${riskBadge(r)}<span class="badge">${esc(r.own && Date.now() - new Date(r.date).getTime() < 86400000 ? "Reporte reciente" : r.status)}</span></div><div class="box">${statusRow("Ubicación", r.street)}${statusRow("Fecha del reporte", formatDate(r.date))}${statusRow("Estado", r.status)}${statusRow("Confirmaciones de ejemplo", r.votes || 0)}</div><h2>Descripción</h2><p>${esc(r.description || "Sin descripción registrada.")}</p>${r.photo ? `<button data-act="photo" data-id="${r.id}" class="full" aria-label="Ampliar evidencia"><img class="photo" src="${esc(r.photo)}" alt="Evidencia adjunta del reporte"></button>` : ""}<div class="section">${notice(r.own ? "Reporte creado en este navegador. No se comparte con otros usuarios." : "Reporte de ejemplo, no verificado en el mundo real.", "warning")}</div><div class="section">${btn("Ver en el mapa", "center-risk", "primary full", "pin")}</div>`
  );
}
function zonePanel(z) {
  return (
    back() +
    header(
      "Condiciones de la zona",
      z.name,
      "Consulta la información disponible de esta ubicación antes de caminar.",
    ) +
    `<div class="box">${statusRow("Ubicación", z.street)}${statusRow("Iluminación", z.light)}${statusRow("Congestión", z.traffic)}</div>${z.light === "Sin datos" || z.traffic === "Sin datos" ? notice("No existen datos registrados para una o más condiciones de esta zona.", "warning") : notice("Condiciones predefinidas de demostración.")}`
  );
}
function restPanel(b) {
  return (
    back() +
    header(
      "Puntos de descanso",
      b.name,
      "Ubicación de un punto de descanso registrado.",
    ) +
    `<div class="box">${statusRow("Ubicación", b.street)}${statusRow("Tipo", "Área de descanso")}</div>${notice("Ubicación ilustrativa.")}`
  );
}
function newForm(r = null) {
  return r
    ? {
        id: r.id,
        cat: r.cat,
        desc: r.description,
        x: r.x,
        y: r.y,
        street: r.street,
        photo: r.photo || "",
        audio: r.audio || "",
        error: "",
      }
    : {
        id: null,
        cat: "",
        desc: "",
        x: ORIGIN.x,
        y: ORIGIN.y,
        street: streetAt(ORIGIN.x, ORIGIN.y)?.name || "Parque 200 Millas",
        photo: "",
        audio: "",
        error: "",
      };
}
function reportPanel() {
  if (!form) form = newForm();
  return (
    header(
      "Comunidad",
      form.id ? "Editar reporte" : "Reportar un riesgo",
      "Ayuda a otros peatones registrando una condición del entorno.",
    ) +
    `<div class="section-head"><h2>1. Categoría de riesgo</h2><span class="muted">Obligatorio</span></div><div class="category-grid ${form.error === "cat" ? "invalid" : ""}">${Object.entries(
      CATEGORIES,
    )
      .map(
        ([k, v]) =>
          `<button class="${form.cat === k ? "active" : ""}" data-act="report-cat" data-id="${k}" aria-pressed="${form.cat === k}">${icon(v.icon)}${esc(v.label)}</button>`,
      )
      .join(
        "",
      )}</div>${form.error === "cat" ? '<p class="error" role="alert">Por favor seleccione un tipo de riesgo.</p>' : ""}<div class="section"><h2>2. Ubicación del riesgo</h2><div class="box row">${icon("pin")}<span class="txt" style="flex:1"><strong>${esc(form.street)}</strong><br><small class="muted">Ubicación simulada</small></span></div>${btn(picking === "report" ? "Toca un punto del mapa" : "Elegir ubicación en el mapa", "pick-report", "outline full", "locate")}${picking === "report" ? notice("Selecciona un punto en el mapa.") : ""}</div><div class="section"><h2>3. Detalles (opcional)</h2><div class="field"><label for="reportDesc">Descripción breve</label><textarea id="reportDesc" maxlength="140" placeholder="Describe qué ocurre en este lugar...">${esc(form.desc)}</textarea><span class="hint" id="charCount">${form.desc.length}/140 caracteres</span></div><div class="field"><label for="photoInput">Fotografía (opcional)</label><input id="photoInput" type="file" accept="image/*"><label for="cameraInput">Tomar foto</label><input id="cameraInput" type="file" accept="image/*" capture="environment"></div>${form.photo ? `<img class="photo" src="${esc(form.photo)}" alt="Vista previa de la evidencia">${btn("Quitar imagen", "remove-photo", "outline full", "trash")}` : ""}${audioControls()}</div><div class="section stack">${btn(form.id ? "Guardar cambios" : "Publicar reporte", "publish", "primary full", "check")}${btn("Cancelar", "cancel-report", "outline full")}</div><div class="section">${notice("Los reportes se guardan únicamente en este navegador. No se publican en una red real.")}</div>`
  );
}
function reportsPanel() {
  const own = risks
    .filter((r) => r.own)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    header(
      "Comunidad",
      "Reportes",
      "Consulta los riesgos del mapa y administra tus contribuciones.",
    ) +
    btn("Nuevo reporte", "new-report", "primary full", "plus") +
    `<div class="section"><h2>Mis reportes (${own.length})</h2>${statusRow(
      "Valoraciones útiles recibidas",
      own.reduce((n, r) => n + (r.helpful || 0), 0),
    )}${own.length ? own.map((r) => `<div class="box"><div class="row between">${riskBadge(r)}<span class="badge">${esc(r.status)}</span></div>${riskLine(r)}<div class="row">${r.photo ? `<img class="thumb" src="${esc(r.photo)}" alt="Evidencia">` : ""}<span class="muted">${esc(formatDate(r.date))}</span></div><div class="route-actions">${btn("Editar", "edit-report", "outline", "edit", `data-id="${esc(r.id)}"`)}${btn("Eliminar", "delete-report", "danger outline", "trash", `data-id="${esc(r.id)}"`)}</div></div>`).join("") : empty("Todavía no has creado reportes.")}</div><div class="section"><h2>Reportes de ejemplo</h2>${currentRisks()
      .filter((r) => !r.own)
      .map(riskLine)
      .join("")}</div>`
  );
}
function profilePanel() {
  return (
    header(
      "Mi cuenta",
      "Mi perfil",
      "Configura tus necesidades de movilidad y consulta tu actividad.",
    ) +
    `<div class="box row"><span class="avatar" style="display:grid;place-items:center;flex:none">U</span><div><strong>Usuario de demostración</strong><p class="muted" style="margin:4px 0 0">Perfil local · Sin inicio de sesión</p></div></div><div class="section"><h2>Accesibilidad de movilidad</h2><div class="field"><label for="mobility">Perfil de movilidad</label><select id="mobility"><option value="regular">Movilidad Regular</option><option value="senior">Adulto Mayor</option><option value="wheelchair">Silla de Ruedas / Movilidad Reducida</option></select></div><label class="check"><input id="avoidStairs" type="checkbox" ${profile.stairs ? "checked" : ""}>Evitar escaleras</label><label class="check"><input id="avoidSlope" type="checkbox" ${profile.slope ? "checked" : ""}>Evitar pendientes fuertes (&gt; 8%)</label><div class="field"><label for="pace">Ritmo de caminata</label><select id="pace"><option value="2">Lento (2 km/h)</option><option value="4">Moderado (4 km/h)</option><option value="5">Rápido (5 km/h)</option></select></div><div class="field"><label for="restMargin">Tiempo adicional de descanso (min)</label><input id="restMargin" type="number" min="0" max="120" value="${Number(profile.restMargin || 0)}"></div>${btn("Guardar preferencias", "save-profile", "primary full", "check")}</div><div class="section stack">${btn("Mis reportes", "reportes", "outline full", "list")}${btn("Historial de recorridos", "show-history", "outline full", "clock")}${btn("Rutas frecuentes", "show-saved", "outline full", "save")}${privacyControls()}${rewardPanel()}${btn("Acerca de SafeStep", "help", "outline full", "info")}${btn("Restablecer datos de la demo", "reset-demo", "danger outline full", "trash")}</div><div class="section">${notice("Las preferencias se conservan localmente y se aplican a las rutas de ejemplo.")}</div>`
  );
}
function nearPanel() {
  return (
    back("Volver a rutas", "rutas") +
    header(
      "Explorar",
      "Rutas cercanas a una ubicación",
      "Selecciona un punto del mapa para encontrar rutas registradas alrededor de él.",
    ) +
    `<div class="box">${statusRow("Ubicación de referencia", nearPoint ? nearPoint.name : "Sin seleccionar")}</div><div class="stack">${btn(picking === "near" ? "Selecciona un punto en el mapa" : "Elegir punto de referencia", "pick-near", "outline full", "pin")}${btn("Buscar rutas cercanas", "find-near", "primary full", "search", nearPoint ? "" : "disabled")}</div><div class="section"><h2>Resultados</h2>${nearList === null ? empty("No existen rutas registradas alrededor del punto seleccionado.") : nearList.length ? nearList.map((r) => `<button class="choice" data-act="open-saved" data-id="${r.key}"><span class="choice-icon">${icon("route")}</span><span class="txt"><strong>${esc(PLACES.find((p) => p.id === r.dest)?.name)}</strong><small>${esc(r.name)} · ${r.minutes} min</small></span>${icon("chevron")}</button>`).join("") : empty("Selecciona una ubicación y realiza la búsqueda.")}</div>`
  );
}
function navPanel() {
  if (!navigation || !route) return routePanel();
  const pts = route.points,
    idx = navigation.index,
    done = idx >= pts.length - 1;
  let next = pts[idx + 1],
    cur = pts[idx];
  let instruction = done
    ? "Has llegado al destino"
    : `Continúa hacia el ${next[0] > cur[0] ? "este" : next[0] < cur[0] ? "oeste" : next[1] > cur[1] ? "sur" : "norte"} por el tramo marcado`;
  return (
    header(
      "Navegación simulada",
      done ? "Llegaste a tu destino" : "Recorrido en curso",
      destination.name,
    ) +
    `<div class="box"><span class="badge ${done ? "good" : ""}">${done ? "Completado" : `Tramo ${idx + 1} de ${pts.length - 1}`}</span><h2 style="margin-top:12px">${esc(instruction)}</h2><progress value="${idx}" max="${pts.length - 1}" style="width:100%;accent-color:#2563eb"></progress></div>${done ? notice("El recorrido se guardó en el historial.", "ok") : notice("Avanza manualmente para demostrar la experiencia de navegación.")}${!done && currentRisks().filter((r) => onRoute(r) && distance(r, { x: pts[idx][0], y: pts[idx][1] }) < 180).length ? notice("Hay un riesgo de ejemplo cerca de este tramo. Consulta el mapa.", "warning") : ""}<div class="section stack">${done ? btn("Volver a rutas", "finish-nav", "primary full", "check") : btn("Avanzar al siguiente tramo", "advance", "primary full", "arrow")}${!done ? btn("Finalizar simulación", "cancel-nav", "outline full") : ""}</div>`
  );
}
let zoneSelected = null,
  restSelected = null;
function render() {
  const panel = $("#panel");
  let html = (
    {
      mapa: mapPanel,
      rutas: routePanel,
      filtros: filtersPanel,
      riesgo: riskPanel,
      reportar: reportPanel,
      reportes: reportsPanel,
      perfil: profilePanel,
      cercanas: nearPanel,
      navegacion: navPanel,
      zona: () => zonePanel(zoneSelected),
      descanso: () => restPanel(restSelected),
    }[view] || mapPanel
  )();
  panel.innerHTML = html;
  const navView = ["filtros", "riesgo", "zona", "descanso"].includes(view)
    ? "mapa"
    : ["cercanas", "navegacion"].includes(view)
      ? "rutas"
      : view;
  $$(".nav button").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === navView);
    b.setAttribute(
      "aria-current",
      b.dataset.view === navView ? "page" : "false",
    );
  });
  for (const [id, v] of [
    ["routeFilter", routeFilter],
    ["lightFilter", lightFilter],
    ["mapLayer", mapLayer],
    ["mobility", profile.mobility],
    ["pace", profile.pace],
  ])
    if ($("#" + id)) $("#" + id).value = v;
  $(".map-wrap").classList.toggle("picking", !!picking);
  renderMap();
}
function go(v, scroll = true) {
  if (v === "rutas" && navigation && route) v = "navegacion";
  if (v !== "reportar" && v !== "cercanas") picking = null;
  view = v;
  if (v === "reportar" && !form) form = newForm();
  render();
  if (scroll) {
    $("#panel").scrollTop = 0;
    if (innerWidth <= 760 && !["mapa", "rutas"].includes(v))
      $("#panel").scrollIntoView({ block: "start" });
    else if (innerWidth <= 760) window.scrollTo({ top: 0 });
  }
}
function marker(p, cls, action, title, ic, label = "") {
  return `<button class="marker ${cls}" style="left:${p.x / 10}%;top:${p.y / 8}%" data-act="${action}" data-id="${esc(p.id || "")}" aria-label="${esc(title)}" title="${esc(title)}">${icon(ic)}</button>${label ? `<span class="map-label" style="left:${p.x / 10}%;top:${p.y / 8}%">${esc(label)}</span>` : ""}`;
}
function renderMap() {
  let html = "",
    lines = "";
  if (route) {
    let list = availableRoutes();
    for (const r of list.filter((x) => x.key !== route.key))
      lines += `<polyline class="route-alternative-casing" points="${r.points.map((x) => x.join(",")).join(" ")}" stroke="#fff" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/><polyline class="route-alternative" points="${r.points.map((x) => x.join(",")).join(" ")}" stroke="#94a3b8" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="9 6" opacity=".85"/>`;
    const p = route.points.map((x) => x.join(",")).join(" ");
    lines += `<polyline class="route-selected-casing" points="${p}" stroke="#fff" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/><polyline class="route-selected" points="${p}" stroke="${route.color}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  $("#routeLayer").innerHTML = lines;
  let op = ORIGIN;
  if (navigation && route) {
    const p = route.points[Math.min(navigation.index, route.points.length - 1)];
    op = { x: p[0], y: p[1] };
  }
  html += marker(op, "start", "origin", "Ubicación simulada", "locate", "Tú");
  if (destination)
    html += marker(
      destination,
      "end",
      "dest",
      "Destino: " + destination.name,
      "flag",
      destination.name,
    );
  if (mapLayer === "risks" || mapLayer === "all")
    for (const r of currentRisks().filter(
      (x) => (catFilter === "all" || x.cat === catFilter) && trustMatches(x),
    ))
      html += marker(
        r,
        (r.severity === "high" ? "high" : r.severity === "low" ? "low" : "") +
          (selectedRisk === r.id ? " selected" : ""),
        "risk",
        CATEGORIES[r.cat].label + " · " + r.street,
        CATEGORIES[r.cat].icon,
      );
  if (mapLayer === "zones" || mapLayer === "all" || lightFilter !== "all")
    for (const z of ZONES.filter(
      (z) => lightFilter === "all" || z.light === lightFilter,
    ))
      html += marker(
        mapLayer === "all" ? { ...z, x: z.x + 25, y: z.y - 25 } : z,
        z.light === "Buena" ? "low" : z.light === "Baja" ? "high" : "zone",
        "zone",
        z.name + " · iluminación " + z.light,
        "sun",
      );
  if (mapLayer === "rest" || mapLayer === "all" || route)
    for (const b of REST.filter(
      (b) => mapLayer === "rest" || mapLayer === "all" || onRoute(b),
    ))
      html += marker(b, "low", "rest", b.name, "bench");
  if (form && view === "reportar")
    html += marker(
      { id: "draft", x: form.x, y: form.y },
      "start selected",
      "draft",
      "Ubicación del reporte",
      "pin",
    );
  if (nearPoint && view === "cercanas")
    html += marker(
      nearPoint,
      "start selected",
      "origin",
      "Referencia seleccionada",
      "pin",
    );
  $("#markers").innerHTML = html;
  applyTransform();
}
function applyTransform() {
  const rect = $("#mapViewport").getBoundingClientRect();
  baseScale = Math.max(rect.width / 1000, rect.height / 800);
  const bx = Math.max(0, (1000 * baseScale * mapScale - rect.width) / 2),
    by = Math.max(0, (800 * baseScale * mapScale - rect.height) / 2);
  panX = Math.max(-bx, Math.min(bx, panX));
  panY = Math.max(-by, Math.min(by, panY));
  $("#mapWorld").style.setProperty(
    "--marker-scale",
    Math.max(1, 1 / (baseScale * mapScale)),
  );
  $("#mapWorld").style.transform =
    `translate(-50%,-50%) translate(${panX}px,${panY}px) scale(${baseScale * mapScale})`;
}
function center(p = ORIGIN) {
  mapScale = 1;
  panX = (500 - p.x) * baseScale;
  panY = (400 - p.y) * baseScale;
  applyTransform();
}
function zoom(f) {
  mapScale = Math.max(1, Math.min(3, mapScale * f));
  applyTransform();
}
function pickAt(e) {
  const box = $("#mapWorld").getBoundingClientRect(),
    x = Math.round(
      Math.max(
        -250,
        Math.min(1250, ((e.clientX - box.left) * 1000) / box.width),
      ),
    ),
    y = Math.round(
      Math.max(-150, Math.min(950, ((e.clientY - box.top) * 800) / box.height)),
    );
  const location = mapLocation(x, y);
  const street = location.street;
  if (picking === "report" && form) {
    Object.assign(form, location);
    picking = null;
    render();
    if (innerWidth <= 760) $("#panel").scrollIntoView({ block: "start" });
    toast("Ubicación seleccionada");
  } else if (picking === "near") {
    nearPoint = { id: "ref", ...location, name: street };
    nearList = [];
    picking = null;
    render();
    toast("Referencia seleccionada");
  }
}
function chooseRoute(key) {
  if (navigation) clearTrip();
  const [id] = key.split(":");
  destination = PLACES.find((p) => p.id === id);
  if (!destination) return;
  query = destination.name;
  routeFilter = "all";
  route = routesFor(id).find((r) => r.key === key);
  if (!compatible(route)) {
    route = availableRoutes()[0] || null;
    toast("Se aplicaron las preferencias de movilidad.");
  }
  mapLayer = "risks";
  catFilter = "all";
  lightFilter = "all";
  mapScale = 1;
  panX = panY = 0;
  go("rutas");
}
function routeDetails(type) {
  if (!route) return;
  let r = route;
  const titles = {
    access: "Accesibilidad de la ruta",
    general: "Características del recorrido",
    light: "Iluminación de la zona",
    traffic: "Congestión del recorrido",
  };
  let body =
    type === "access"
      ? statusRow("Rampas", r.ramp) +
        statusRow("Escaleras", r.stairs ? "Presentes" : "No registradas") +
        statusRow("Veredas", r.sidewalk) +
        statusRow("Desniveles", r.slope + "%")
      : type === "light" || type === "traffic"
        ? ZONES.filter((z) => onRoute(z, r))
            .map(
              (z) =>
                `<div class="box">${statusRow(z.name, type === "light" ? z.light : z.traffic)}${statusRow("Ubicación", z.street)}${btn("Consultar zona", "zone", "outline full", "pin", `data-id="${z.id}"`)}</div>`,
            )
            .join("") ||
          empty("No hay datos de zonas registrados para esta ruta.")
        : statusRow("Ruta", r.name) +
          statusRow("Distancia", r.km.toFixed(2) + " km") +
          statusRow("Tiempo estimado", r.minutes + " min") +
          statusRow("Dificultad", r.difficulty) +
          statusRow("Iluminación", r.light) +
          statusRow("Congestión", r.traffic);
  modal(
    titles[type],
    `<p class="sub">${esc(r.name)} · Datos de ejemplo</p>${body}${notice("Información simulada; no representa condiciones reales.")}`,
  );
}
function publish() {
  if (!form.cat) {
    form.error = "cat";
    render();
    $("#panel").scrollTop = 0;
    toast("Selecciona una categoría de riesgo.");
    return;
  }
  const old = risks.find((r) => r.id === form.id),
    r = {
      id: form.id || "local-" + Date.now(),
      cat: form.cat,
      x: form.x,
      y: form.y,
      street: form.street,
      description: form.desc.trim(),
      photo: form.photo,
      audio: form.audio || "",
      anonymous: old?.anonymous ?? extras.anonymous,
      severity: ["cruce", "cierre", "inseguridad"].includes(form.cat)
        ? "high"
        : "medium",
      date: old?.date || new Date().toISOString(),
      status: old?.status || "Activo",
      own: true,
      votes: old?.votes || 0,
      helpful: old?.helpful || 0,
      helpfulVoters: old?.helpfulVoters || [],
      resolvedVoters: old?.resolvedVoters || [],
      flaggers: old?.flaggers || [],
      validUntil: old?.validUntil || null,
    };
  let next = [...risks.filter((x) => x.id !== r.id), r];
  if (!put("risks", next)) return;
  risks = next;
  if (
    navigation &&
    route &&
    r.status === "Activo" &&
    onRoute(r, { ...route, points: route.points.slice(navigation.index) })
  ) {
    navRisk = r;
    signal();
    speak("Se ha identificado un nuevo riesgo en la ruta actual.");
  }
  if (!old) award(10);
  form = null;
  picking = null;
  selectedRisk = r.id;
  catFilter = "all";
  lightFilter = "all";
  mapLayer = "risks";
  go("riesgo");
  center(r);
  toast(
    old
      ? "Reporte actualizado."
      : "Reporte reciente publicado en el mapa local.",
  );
}
function help() {
  modal(
    "Acerca de SafeStep",
    `<p>SafeStep es una demostración académica de HCI for UX Design (UPC). Permite explorar riesgos, comparar rutas y registrar reportes locales.</p>${notice("Las calles, edificios y costa proceden de OpenStreetMap y se guardan con la aplicación. Las rutas siguen esa red de calles. La ubicación, los riesgos y las condiciones son simulados. No hay GPS ni sincronización. No utilices la demo para tomar decisiones reales de seguridad.", "warning")}`,
  );
}
function act(a, e) {
  const id = e?.dataset.id;
  switch (a) {
    case "mapa":
    case "rutas":
    case "reportes":
    case "perfil":
      go(a);
      break;
    case "filters":
      go("filtros");
      break;
    case "choose-place":
      if (navigation) clearTrip();
      destination = PLACES.find((p) => p.id === id);
      query = destination.name;
      route = null;
      routeFilter = "all";
      render();
      break;
    case "generate":
      if (!destination) {
        toast("Selecciona un destino.");
        break;
      }
      if (navigation) clearTrip();
      routeFilter = "all";
      route = availableRoutes()[0] || null;
      catFilter = "all";
      lightFilter = "all";
      mapLayer = "risks";
      mapScale = 1;
      panX = panY = 0;
      go("rutas");
      break;
    case "select-route":
      route = availableRoutes().find((r) => r.key === id) || null;
      render();
      toast("Alternativa seleccionada.");
      break;
    case "risk":
      $("#modal").close();
      selectedRisk = id;
      go("riesgo");
      break;
    case "center-risk": {
      const r = risks.find((x) => x.id === selectedRisk);
      if (r) center(r);
      break;
    }
    case "filter-cat":
      catFilter = id;
      mapLayer = mapLayer === "zones" || mapLayer === "rest" ? "all" : mapLayer;
      render();
      break;
    case "apply-filters":
      go("mapa");
      toast("Filtros aplicados.");
      break;
    case "reset-filters":
      catFilter = lightFilter = "all";
      mapLayer = "risks";
      render();
      toast("Filtros restablecidos.");
      break;
    case "zone":
      $("#modal").close();
      zoneSelected = ZONES.find((x) => x.id === id);
      if (zoneSelected) {
        go("zona");
        center(zoneSelected);
      }
      break;
    case "rest":
      restSelected = REST.find((x) => x.id === id);
      if (restSelected) {
        go("descanso");
        center(restSelected);
      }
      break;
    case "origin":
      toast("Ubicación simulada en San Miguel.");
      break;
    case "dest":
      if (destination) toast(destination.name + " · Destino de ejemplo");
      break;
    case "draft":
      toast("Punto seleccionado para el reporte.");
      break;
    case "access-details":
      routeDetails("access");
      break;
    case "route-details":
      routeDetails("general");
      break;
    case "light-details":
      routeDetails("light");
      break;
    case "traffic-details":
      routeDetails("traffic");
      break;
    case "route-risk": {
      const t = e.dataset.type,
        rr = currentRisks().filter(
          (r) =>
            onRoute(r) &&
            (t === "works" ? ["obra", "cierre"].includes(r.cat) : r.cat === t),
        );
      modal(
        t === "works" ? "Obras y calles cerradas" : CATEGORIES[t].label,
        rr.length
          ? rr.map(riskLine).join("")
          : empty("No hay registros de esta categoría en el recorrido."),
      );
      break;
    }
    case "new-report":
      form = newForm();
      go("reportar");
      break;
    case "report-cat":
      form.cat = id;
      form.error = "";
      render();
      break;
    case "pick-report":
      picking = "report";
      render();
      if (innerWidth <= 760) window.scrollTo({ top: 0, behavior: "smooth" });
      toast("Toca el mapa para elegir la ubicación.");
      break;
    case "publish":
      publish();
      break;
    case "cancel-report":
      form = null;
      go("reportes");
      break;
    case "edit-report": {
      const r = risks.find((x) => x.id === id && x.own);
      if (r) {
        form = newForm(r);
        go("reportar");
      }
      break;
    }
    case "delete-report":
      modal(
        "Eliminar reporte",
        '<p>El reporte y su marcador se eliminarán de este navegador.</p><div class="row">' +
          btn("Cancelar", "close-modal", "outline") +
          btn(
            "Eliminar",
            "confirm-delete",
            "danger outline",
            "trash",
            `data-id="${esc(id)}"`,
          ) +
          "</div>",
      );
      break;
    case "confirm-delete": {
      let next = risks.filter((x) => x.id !== id || !x.own);
      if (put("risks", next)) {
        risks = next;
        selectedRisk = null;
        $("#modal").close();
        go("reportes");
        toast("Reporte eliminado.");
      }
      break;
    }
    case "photo": {
      let r = risks.find((x) => x.id === id);
      if (r?.photo)
        modal(
          "Evidencia fotográfica",
          `<img src="${esc(r.photo)}" alt="Evidencia ampliada" style="width:100%;height:auto">`,
        );
      break;
    }
    case "remove-photo":
      form.photo = "";
      render();
      break;
    case "save-profile": {
      const previousKey = route?.key;
      profile = {
        mobility: $("#mobility").value,
        stairs: $("#avoidStairs").checked,
        slope: $("#avoidSlope").checked,
        pace: Number($("#pace").value),
        restMargin: Math.max(
          0,
          Math.min(120, Number($("#restMargin").value) || 0),
        ),
      };
      const stored = put("profile", profile);
      if (destination) {
        route =
          availableRoutes().find((r) => r.key === route?.key) ||
          availableRoutes()[0] ||
          null;
      }
      if (navigation && !route) clearTrip();
      else if (navigation && route.key !== previousKey) {
        navigation = { index: 0 };
        restStop = null;
        navRisk = null;
        offRoute = false;
        lastNotice =
          "Ruta reajustada desde el origen simulado según tu movilidad.";
      }
      render();
      toast(
        stored
          ? "Preferencias guardadas."
          : "Preferencias aplicadas temporalmente.",
      );
      break;
    }
    case "save-route":
      if (route) {
        let exists = saved.some((s) => s.key === route.key);
        saved = exists
          ? saved.filter((s) => s.key !== route.key)
          : [{ key: route.key, dest: route.dest, name: route.name }, ...saved];
        put("saved", saved);
        render();
        toast(exists ? "Ruta retirada de favoritos." : "Ruta guardada.");
      }
      break;
    case "remove-saved":
      saved = saved.filter((s) => s.key !== id);
      put("saved", saved);
      render();
      toast("Ruta retirada de favoritos.");
      break;
    case "open-saved":
      chooseRoute(id);
      break;
    case "share-route": {
      if (!route) break;
      let u = new URL(location.href);
      u.hash = "ruta=" + route.key;
      modal(
        "Compartir ruta",
        `<p>Comparte esta alternativa de demostración. El enlace abre la misma ruta en la demo publicada.</p><div class="field"><label for="shareLink">Enlace</label><input id="shareLink" readonly value="${esc(u.href)}"></div>${btn("Copiar enlace", "copy-link", "primary full", "share")}${location.protocol === "file:" ? notice("Un enlace local no funcionará en otro dispositivo. Publica la demo primero.", "warning") : ""}`,
      );
      break;
    }
    case "copy-link": {
      const input = $("#shareLink");
      input.select();
      if (navigator.clipboard && isSecureContext)
        navigator.clipboard
          .writeText(input.value)
          .then(() => toast("Enlace copiado."))
          .catch(() => toast("Selecciona y copia el enlace."));
      else {
        try {
          if (document.execCommand("copy")) toast("Enlace copiado.");
          else toast("Selecciona y copia el enlace.");
        } catch {
          toast("Selecciona y copia el enlace.");
        }
      }
      break;
    }
    case "near":
      nearPoint = null;
      nearList = [];
      go("cercanas");
      break;
    case "pick-near":
      picking = "near";
      render();
      if (innerWidth <= 760) window.scrollTo({ top: 0, behavior: "smooth" });
      toast("Selecciona un punto de referencia.");
      break;
    case "find-near":
      if (nearPoint) {
        const found = PLACES.flatMap((p) => routesFor(p.id)).filter(
          (r) => compatible(r) && onRoute(nearPoint, r),
        );
        nearList = found.length ? found : null;
        render();
      }
      break;
    case "start-nav":
      if (route) {
        navigation = { index: 0 };
        go("navegacion");
      }
      break;
    case "advance":
      if (navigation && route) {
        navigation.index = Math.min(
          navigation.index + 1,
          route.points.length - 1,
        );
        if (
          navigation.index === route.points.length - 1 &&
          !navigation.logged
        ) {
          navigation.logged = true;
          history = [
            {
              key: route.key,
              dest: route.dest,
              name: route.name,
              date: new Date().toISOString(),
            },
            ...history,
          ];
          put("history", history);
          toast("Recorrido completado.");
        }
        render();
      }
      break;
    case "finish-nav":
    case "cancel-nav":
      navigation = null;
      go("rutas");
      break;
    case "help":
      help();
      break;
    case "close-modal":
      $("#modal").close();
      break;
    case "reset-demo":
      modal(
        "Restablecer datos",
        "<p>Se borrarán tus reportes, rutas guardadas, historial y preferencias locales.</p>" +
          btn("Restablecer", "confirm-reset", "danger outline full"),
      );
      break;
    case "confirm-reset":
      [
        "risks",
        "saved",
        "history",
        "profile",
        "mapVersion",
        "beforeOsmMigration",
      ].forEach((k) => localStorage.removeItem("safestep:" + k));
      location.reload();
      break;
  }
}
document.addEventListener("click", (e) => {
  const v = e.target.closest("button[data-view]"),
    a = e.target.closest("[data-act]");
  if (v) {
    if (v.dataset.view === "reportar" && !form) form = newForm();
    go(v.dataset.view);
    return;
  }
  if (a) {
    if (picking && a.closest("#markers")) {
      const w = $("#mapWorld").getBoundingClientRect();
      pickAt({
        clientX: w.left + (parseFloat(a.style.left) / 100) * w.width,
        clientY: w.top + (parseFloat(a.style.top) / 100) * w.height,
      });
      return;
    }
    act(a.dataset.act, a);
  }
});
$("#filters").addEventListener("click", () => go("filtros"));
$("#help").addEventListener("click", help);
$("#zoomIn").addEventListener("click", () => zoom(1.25));
$("#zoomOut").addEventListener("click", () => zoom(0.8));
$("#locate").addEventListener("click", () => {
  panX = panY = 0;
  mapScale = 1;
  applyTransform();
  toast("Mapa centrado.");
});
$(".brand").addEventListener("click", (e) => {
  e.preventDefault();
  go("mapa");
});
$("#panel").addEventListener("input", (e) => {
  if (e.target.id === "destination") {
    query = e.target.value;
    destination = null;
    route = null;
    $("#suggestions").innerHTML = searchResults();
    $('[data-act="generate"]').disabled = true;
    renderMap();
  }
  if (e.target.id === "reportDesc" && form) {
    form.desc = e.target.value;
    $("#charCount").textContent = form.desc.length + "/140 caracteres";
  }
});
$("#panel").addEventListener("change", (e) => {
  let t = e.target;
  if (t.id === "routeFilter") {
    routeFilter = t.value;
    let list = availableRoutes();
    route = list.find((r) => r.key === route?.key) || list[0] || null;
    render();
  }
  if (t.id === "lightFilter") {
    lightFilter = t.value;
    mapLayer = t.value === "all" ? "all" : "zones";
    render();
  }
  if (t.id === "mapLayer") {
    mapLayer = t.value;
    render();
  }
  if (["photoInput", "cameraInput"].includes(t.id) && t.files[0] && form) {
    const f = t.files[0],
      target = form;
    if (!f.type.startsWith("image/")) {
      toast("Selecciona una imagen válida.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => toast("No se pudo leer la fotografía.");
    reader.onload = () => {
      let im = new Image();
      im.onerror = () => toast("No se pudo abrir la imagen.");
      im.onload = () => {
        if (form !== target) return;
        let s = Math.min(1, 1000 / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.width * s));
        c.height = Math.max(1, Math.round(im.height * s));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        form.photo = c.toDataURL("image/jpeg", 0.72);
        render();
        toast("Fotografía adjuntada.");
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(f);
  }
});
const viewport = $("#mapViewport");
let drag = null;
viewport.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".marker")) return;
  drag = { x: e.clientX, y: e.clientY, px: panX, py: panY, moved: false };
  viewport.setPointerCapture(e.pointerId);
  viewport.classList.add("grab");
});
viewport.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.hypot(dx, dy) > 5) drag.moved = true;
  if (drag.moved) {
    panX = drag.px + dx;
    panY = drag.py + dy;
    applyTransform();
  }
});
viewport.addEventListener("pointerup", (e) => {
  if (drag && !drag.moved && picking) pickAt(e);
  drag = null;
  viewport.classList.remove("grab");
});
viewport.addEventListener("pointercancel", () => {
  drag = null;
  viewport.classList.remove("grab");
});
viewport.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.13 : 0.88);
  },
  { passive: false },
);
viewport.addEventListener("keydown", (e) => {
  if (e.target !== viewport) return;
  const moves = {
    ArrowLeft: [45, 0],
    ArrowRight: [-45, 0],
    ArrowUp: [0, 45],
    ArrowDown: [0, -45],
  };
  if (moves[e.key]) {
    e.preventDefault();
    panX += moves[e.key][0];
    panY += moves[e.key][1];
    applyTransform();
  }
  if (e.key === "+" || e.key === "=") zoom(1.25);
  if (e.key === "-") zoom(0.8);
  if (picking && e.key === "Enter") {
    const b = viewport.getBoundingClientRect();
    pickAt({ clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 });
  }
});
window.addEventListener("resize", () => {
  panX = panY = 0;
  mapScale = 1;
  applyTransform();
});
window.addEventListener("hashchange", () => {
  const m = location.hash.match(/^#ruta=([a-z]+:(?:safe|fast|balanced))$/);
  if (m && PLACES.some((p) => p.id === m[1].split(":")[0])) chooseRoute(m[1]);
}); // TB2: orden fijo del Product Backlog, demo exclusivamente local.
const coreOrder = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "08",
  "09",
  "12",
  "13",
  "15",
  "16",
  "25",
  "27",
  "31",
  "34",
  "36",
  "38",
  "39",
  "42",
  "44",
  "46",
  "49",
  "50",
  "07",
  "10",
  "11",
  "14",
  "17",
  "18",
];
let accessPrefs = get("accessPrefs", {
    voice: false,
    contrast: false,
    size: "normal",
    alert: "both",
  }),
  contacts = get("contacts", []),
  sharing = null,
  navRisk = null,
  offRoute = false,
  lastNotice = "",
  sosTimer = null,
  sosStart = 0,
  sosInterval = null,
  alertContext = null;
function clearTrip() {
  cancelSOS();
  navigation = null;
  restStop = null;
  navRisk = null;
  offRoute = false;
  lastNotice = "";
  if (sharing) {
    sharing.active = false;
    put("lastSharing", sharing);
    sharing = null;
  }
  SafeStepVoice.stop();
}
const demoPos = () =>
  navigation && route
    ? {
        x: route.points[navigation.index][0],
        y: route.points[navigation.index][1],
      }
    : ORIGIN;
const meters = (a, b) => Math.round((distance(a, b) / UNITS_PER_KM) * 1000);
function speak(t, manual = false) {
  return manual || accessPrefs.voice ? SafeStepVoice.play(t) : false;
}
function voiceStatus(id = "voiceStatus") {
  return `<p class="hint voice-status" id="${id}" role="status" aria-live="polite">${esc(SafeStepVoice.state.message)}</p>`;
}
window.addEventListener("safestep:voice", ({ detail }) => {
  $$(".voice-status").forEach((el) => {
    el.textContent = detail.message;
  });
});
function signal() {
  if (["vibration", "both"].includes(accessPrefs.alert) && navigator.vibrate)
    try {
      navigator.vibrate([180, 120, 180]);
    } catch {}
  if (["sound", "both"].includes(accessPrefs.alert))
    try {
      let A = window.AudioContext || window.webkitAudioContext;
      let c = new A(),
        o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = 740;
      g.gain.value = 0.12;
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.22);
      o.onended = () => c.close();
    } catch {}
}
function applyAccess() {
  document.documentElement.classList.toggle(
    "high-contrast",
    accessPrefs.contrast,
  );
  document.documentElement.dataset.textsize = accessPrefs.size;
}
const oldProfile = profilePanel;
profilePanel = function () {
  return (
    oldProfile() +
    `<div class="section"><h2>Accesibilidad visual y auditiva</h2><label class="check"><input type="checkbox" id="voiceMode" ${accessPrefs.voice ? "checked" : ""}> Guía de navegación por voz</label><label class="check"><input type="checkbox" id="contrastMode" ${accessPrefs.contrast ? "checked" : ""}> Modo Alto Contraste</label><div class="field"><label for="textSize">Tamaño de letra</label><select id="textSize"><option value="normal">Normal</option><option value="large">Grande</option><option value="extra">Extra Grande</option></select></div><div class="field"><label for="alertMode">Avisos de proximidad</label><select id="alertMode"><option value="vibration">Vibración</option><option value="sound">Sonido</option><option value="both">Ambos</option></select></div>${btn("Probar lectura y alerta", "preview-alert", "outline full", "alert")}${voiceStatus()}${notice("Lectura y vibración dependen del navegador. No se ejecuta con la pantalla bloqueada.")}</div><div class="section"><h2>Contactos de emergencia (${contacts.length}/3)</h2>${contacts.map((c, i) => `<div class="box row between"><span>${esc(c.name)}<br><small>${esc(c.phone)}</small></span>${btn("Quitar", "remove-contact", "outline", "trash", `data-id="${i}"`)}</div>`).join("")}${contacts.length < 3 ? `<div class="field"><label for="contactName">Nombre del contacto (demo)</label><input id="contactName" maxlength="50" placeholder="Ej. Contacto de confianza"></div><div class="field"><label for="contactPhone">Teléfono de ejemplo</label><input id="contactPhone" type="tel" placeholder="999 000 000" maxlength="18"></div>${btn("Agregar contacto", "add-contact", "primary full", "plus")}` : ""}${notice("Usa contactos ficticios. No se enviarán mensajes ni llamadas reales.")}</div>`
  );
};
const oldRisk = riskPanel;
riskPanel = function () {
  const r = risks.find((x) => x.id === selectedRisk);
  if (!r) return oldRisk();
  const near = meters(demoPos(), r) <= 30 || r.demoNear;
  return (
    oldRisk() +
    `<div class="section"><h2>¿El peligro sigue aquí?</h2>${statusRow("Vigencia", r.validUntil ? formatDate(r.validUntil) : "Sin extensión")}${statusRow("Distancia simulada", near ? "25 m" : meters(demoPos(), r) + " m")}${near ? `<div class="route-actions">${btn("Sí, continúa", "vote-yes", "primary", "check")}${btn("No, ya no está", "vote-no", "outline", "close")}</div>` : btn("Simular acercamiento a 25 m", "approach-risk", "outline full", "walk")}<p class="hint">Confirmaciones locales de demostración.</p></div><div class="section"><details><summary>Más opciones</summary>${btn("Denunciar reporte", "flag-risk", "outline full", "flag")}</details>${statusRow("Denuncias (demo)", r.flags || 0)}</div>`
  );
};
function instruction() {
  const pts = route.points,
    i = navigation.index;
  if (i >= pts.length - 1) return "Has llegado a tu destino";
  let a = pts[i],
    b = pts[i + 1],
    dx = b[0] - a[0],
    dy = b[1] - a[1];
  if (i > 0) {
    let prev = pts[i - 1],
      cross = (a[0] - prev[0]) * dy - (a[1] - prev[1]) * dx;
    if (cross !== 0)
      return (
        (cross > 0 ? "Gira a la derecha" : "Gira a la izquierda") +
        " y continúa " +
        Math.round((Math.hypot(dx, dy) / UNITS_PER_KM) * 1000) +
        " m"
      );
  }
  return (
    "Continúa " +
    Math.round((Math.hypot(dx, dy) / UNITS_PER_KM) * 1000) +
    " m hacia el " +
    (Math.abs(dx) > Math.abs(dy)
      ? dx > 0
        ? "este"
        : "oeste"
      : dy > 0
        ? "sur"
        : "norte")
  );
}
function nextAlternative() {
  return (
    navRisk &&
    availableRoutes().filter(
      (r) => r.key !== route.key && !onRoute(navRisk, r),
    )[0]
  );
}
navPanel = function () {
  if (!navigation || !route) return routePanel();
  const i = navigation.index,
    done = i >= route.points.length - 1,
    near = currentRisks().filter((r) => meters(demoPos(), r) <= 30);
  return (
    header(
      "Navegación simulada",
      done ? "Llegaste a tu destino" : "Recorrido en curso",
      destination.name,
    ) +
    `<div class="box"><span class="badge ${done ? "good" : ""}">${done ? "Completado" : `Tramo ${i + 1} de ${route.points.length - 1}`}</span><h2 style="margin-top:12px" aria-live="polite">${esc(instruction())}</h2>${btn("Escuchar indicación", "repeat-instruction", "outline full", "")} ${voiceStatus("navVoiceStatus")}<progress value="${i}" max="${route.points.length - 1}" style="width:100%;accent-color:#2563eb"></progress></div>${offRoute ? notice("Te encuentras fuera del recorrido previsto.", "warning") : ""}${lastNotice ? notice(lastNotice, "warning") : ""}${near.map(riskLine).join("")}${navRisk && !done ? notice("Se ha identificado un nuevo riesgo en la ruta actual.", "warning") + (nextAlternative() ? btn("Recalcular ruta", "recalculate", "primary full", "route") : notice("No se encontró una alternativa disponible. Se mantiene la ruta actual.", "warning")) : ""}<div class="section stack">${done ? btn("Llegué a mi destino", "finish-nav", "primary full", "check") : btn("Avanzar al siguiente tramo", "advance", "primary full", "arrow")}${!done ? btn("Simular desvío", "deviation", "outline full", "route") + btn("Simular nuevo riesgo", "inject-risk", "outline full", "alert") + btn("Simular proximidad de riesgo alto", "near-alert", "outline full", "alert") + btn("Compartir mi viaje", "share-trip", "outline full", "share") + btn("Finalizar simulación", "cancel-nav", "outline full") : ""}</div>${sharing ? `<div class="section"><h2>Seguimiento simulado</h2>${statusRow("Contacto", sharing.name)}${statusRow("Estado", sharing.active ? "En curso" : "El usuario ha llegado seguro")}${statusRow("Ubicación simulada", demoPos().x + ", " + demoPos().y)}${btn("Ver enlace de demostración", "tracking", "outline full", "share")}</div>` : ""}`
  );
};
function tracking() {
  if (!sharing) return;
  const q = new URL(location.href);
  q.hash = "seguimiento-demo";
  modal(
    "Seguimiento del viaje (demo)",
    `<p>${sharing.active ? "Ubicación ilustrativa que se actualiza durante el recorrido." : "El usuario ha llegado seguro. Enlace inactivo."}</p>${statusRow("Contacto", sharing.name)}${statusRow("Posición local", demoPos().x + ", " + demoPos().y)}<div class="field"><label for="shareLink">Enlace ilustrativo</label><input id="shareLink" readonly value="${esc(q.href)}"></div>${notice("No existe seguimiento remoto ni envío de SMS. El estado se muestra solo en este navegador.")} `,
  );
}
const oldRender = render;
render = function () {
  oldRender();
  applyAccess();
  if ($("#textSize")) $("#textSize").value = accessPrefs.size;
  if ($("#alertMode")) $("#alertMode").value = accessPrefs.alert;
  let sos = $("#sosButton");
  if (!sos) {
    sos = document.createElement("button");
    sos.id = "sosButton";
    sos.className = "sos-button";
    sos.textContent = "SOS";
    sos.setAttribute(
      "aria-label",
      "SOS: mantener presionado tres segundos, simulación",
    );
    $(".map-controls").prepend(sos);
    sos.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      sos.setPointerCapture(e.pointerId);
      beginSOS();
    });
    sos.addEventListener("pointerup", cancelSOS);
    sos.addEventListener("pointercancel", cancelSOS);
    sos.addEventListener("keydown", (e) => {
      if ([" ", "Enter"].includes(e.key) && !e.repeat) {
        e.preventDefault();
        beginSOS();
      }
    });
    sos.addEventListener("keyup", cancelSOS);
  }
  sos.hidden = !(
    navigation &&
    route &&
    navigation.index < route.points.length - 1
  );
};
function beginSOS() {
  if (sosTimer) return;
  sosStart = Date.now();
  $("#sosButton").textContent = "3 s";
  sosInterval = setInterval(() => {
    $("#sosButton").textContent =
      Math.max(1, Math.ceil((3000 - Date.now() + sosStart) / 1000)) + " s";
  }, 100);
  sosTimer = setTimeout(() => {
    clearInterval(sosInterval);
    sosTimer = null;
    $("#sosButton").textContent = "SOS";
    modal(
      "Emergencia simulada",
      notice(
        "Simulación: llamada al 105 y SMS de auxilio con ubicación de ejemplo. No se realizó ninguna llamada ni envío.",
        "warning",
      ) +
        statusRow("Ubicación", demoPos().x + ", " + demoPos().y) +
        statusRow(
          "Contactos",
          contacts.length
            ? contacts.map((c) => c.name).join(", ")
            : "Ninguno registrado",
        ) +
        btn("Entendido", "close-modal", "primary full"),
    );
  }, 3000);
}
function cancelSOS() {
  if (!sosTimer) return;
  clearTimeout(sosTimer);
  clearInterval(sosInterval);
  sosTimer = null;
  $("#sosButton").textContent = "SOS";
  toast("Emergencia cancelada. No se realizó ninguna acción.");
}
const oldAct = act;
act = function (a, e) {
  let r = risks.find((x) => x.id === selectedRisk);
  switch (a) {
    case "approach-risk":
      if (r) {
        r.demoNear = true;
        render();
        toast("Ubicación de demostración a 25 m.");
      }
      return;
    case "vote-yes":
    case "vote-no":
      if (r) {
        if (r.votedLocal) {
          toast("Ya registraste tu voto de vigencia en este reporte.");
          return;
        }
        r.votedLocal = true;
        if (a === "vote-yes") award(5);
        r.votes = (r.votes || 0) + (a === "vote-yes" ? 1 : -1);
        if (a === "vote-yes")
          r.validUntil = new Date(
            Math.max(Date.now(), Date.parse(r.validUntil) || 0) + 86400000,
          ).toISOString();
        put("risks", risks);
        render();
        toast(
          a === "vote-yes"
            ? "Confirmación registrada. Vigencia ampliada 24 h."
            : "Voto registrado. Se descontó un punto de vigencia.",
        );
      }
      return;
    case "flag-risk":
      modal(
        "Denunciar reporte",
        '<div class="field"><label for="flagReason">Motivo</label><select id="flagReason"><option>Información Falsa</option><option>Lenguaje Inapropiado</option><option>Ubicación Incorrecta</option><option>Spam</option></select></div><div class="field"><label for="demoVoter">Usuario de demostración</label><select id="demoVoter"><option>Participante A</option><option>Participante B</option><option>Participante C</option></select></div>' +
          btn("Enviar denuncia", "send-flag", "primary full"),
      );
      return;
    case "send-flag":
      if (r) {
        r.flaggers = r.flaggers || [];
        let v = $("#demoVoter").value;
        if (r.flaggers.includes(v)) {
          toast("Este participante ya denunció el reporte.");
          return;
        }
        r.flaggers.push(v);
        r.flags = r.flaggers.length;
        r.lastFlag = $("#flagReason").value;
        if (r.flags >= 3) r.status = "Moderación suspendida";
        put("risks", risks);
        $("#modal").close();
        render();
        toast(
          r.flags >= 3
            ? "Reporte suspendido y oculto del mapa."
            : "Gracias, revisaremos este reporte.",
        );
      }
      return;
    case "preview-alert":
      signal();
      speak("Peligro de ejemplo a 25 metros.", true);
      toast("Prueba de lectura y alerta activada.");
      return;
    case "repeat-instruction":
      if (navigation && route) speak(instruction(), true);
      return;
    case "add-contact": {
      let name = $("#contactName").value.trim(),
        phone = $("#contactPhone").value.trim();
      if (!name || !/^\+?[0-9\s-]{7,18}$/.test(phone)) {
        toast("Ingresa nombre y teléfono de ejemplo válido.");
        return;
      }
      if (contacts.length < 3) {
        contacts.push({ name, phone });
        put("contacts", contacts);
        render();
        toast("Contacto guardado.");
      }
      return;
    }
    case "remove-contact":
      contacts.splice(Number(e.dataset.id), 1);
      put("contacts", contacts);
      render();
      return;
    case "share-trip":
      modal(
        "Compartir mi viaje",
        contacts.length
          ? `<div class="field"><label for="shareContact">Contacto de confianza</label><select id="shareContact">${contacts.map((c, i) => `<option value="${i}">${esc(c.name)}</option>`).join("")}</select></div>${btn("Enviar enlace simulado", "confirm-share", "primary full", "share")}${notice("No se enviará un mensaje real.")}`
          : notice("Registra un contacto de emergencia en Perfil.") +
              btn("Ir al perfil", "contact-profile", "primary full"),
      );
      return;
    case "contact-profile":
      $("#modal").close();
      go("perfil");
      return;
    case "confirm-share":
      sharing = { ...contacts[Number($("#shareContact").value)], active: true };
      tracking();
      render();
      toast("Enlace de seguimiento simulado generado.");
      return;
    case "tracking":
      tracking();
      return;
    case "deviation":
      offRoute = true;
      render();
      toast("Fuera de la ruta prevista.");
      return;
    case "near-alert": {
      let pos = demoPos(),
        r = {
          id: "demo-near",
          x: pos.x + (20 / 1000) * UNITS_PER_KM,
          y: pos.y,
          cat: "cruce",
          severity: "high",
          status: "Activo",
          date: new Date().toISOString(),
          street: "Tramo de prueba",
          description: "Riesgo alto simulado",
          votes: 0,
        };
      risks = risks.filter((x) => x.id !== r.id).concat(r);
      lastNotice =
        "Peligro alto a menos de 30 m. Doble pulso / sonido según preferencias.";
      signal();
      speak("Peligro. Cruce peligroso a " + meters(pos, r) + " metros.");
      render();
      return;
    }
    case "inject-risk": {
      let i = Math.min(navigation.index, route.points.length - 2),
        a = route.points[i],
        b = route.points[i + 1];
      // Prefer a pending street with a real alternate itinerary for the demo.
      for (let j = i; j < route.points.length - 1; j++) {
        const u = route.points[j],
          v = route.points[j + 1];
        const point = { x: (u[0] + v[0]) / 2, y: (u[1] + v[1]) / 2 };
        if (
          availableRoutes().some(
            (r) => r.key !== route.key && !onRoute(point, r),
          )
        ) {
          a = u;
          b = v;
          break;
        }
      }
      navRisk = {
        id: "demo-new-risk",
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        cat: "cierre",
        severity: "high",
        status: "Activo",
        date: new Date().toISOString(),
        street: "Nuevo riesgo de ejemplo",
        description: "Cierre simulado en el recorrido actual.",
        votes: 0,
      };
      risks = risks.filter((x) => x.id !== navRisk.id).concat(navRisk);
      render();
      signal();
      speak("Nuevo riesgo en la ruta actual.");
      return;
    }
    case "recalculate": {
      let alt = nextAlternative();
      if (alt) {
        route = alt;
        navigation.index = 0;
        navRisk = null;
        offRoute = false;
        lastNotice = "Ruta alternativa seleccionada. Se conserva el destino.";
        render();
        speak(instruction());
        toast("Ruta recalculada.");
      }
      return;
    }
    case "start-nav":
      navRisk = null;
      offRoute = false;
      lastNotice = "";
      sharing = null;
      oldAct(a, e);
      if (navigation) speak(instruction());
      return;
    case "advance":
      offRoute = false;
      lastNotice = "";
      oldAct(a, e);
      if (navigation && route) {
        let near = currentRisks().find(
          (r) => r.severity === "high" && meters(demoPos(), r) <= 30,
        );
        if (near) {
          lastNotice = "Riesgo alto a " + meters(demoPos(), near) + " m.";
          signal();
          speak(lastNotice);
        } else speak(instruction());
        render();
      }
      return;
    case "finish-nav":
    case "cancel-nav":
      if (sharing) {
        sharing.active = false;
        put("lastSharing", sharing);
        if (a === "finish-nav")
          toast("Seguimiento finalizado. El usuario ha llegado seguro.");
      }
      navRisk = null;
      offRoute = false;
      lastNotice = "";
      SafeStepVoice.stop();
      oldAct(a, e);
      if (sharing && a === "finish-nav") tracking();
      return;
    case "confirm-reset":
      localStorage.removeItem("safestep:accessPrefs");
      localStorage.removeItem("safestep:contacts");
      localStorage.removeItem("safestep:lastSharing");
      break;
  }
  oldAct(a, e);
};
$("#panel").addEventListener("change", (e) => {
  let id = e.target.id;
  if (id === "voiceMode") accessPrefs.voice = e.target.checked;
  else if (id === "contrastMode") accessPrefs.contrast = e.target.checked;
  else if (id === "textSize") accessPrefs.size = e.target.value;
  else if (id === "alertMode") accessPrefs.alert = e.target.value;
  else return;
  put("accessPrefs", accessPrefs);
  applyAccess();
  applyTransform();
  toast("Preferencia aplicada.");
  if (id === "voiceMode") {
    if (accessPrefs.voice) speak("Guía de voz activada.");
    else SafeStepVoice.stop();
  }
});

/* Extensión de las 20 HU restantes. */
let extras = get("extras", {
  anonymous: false,
  geo: "use",
  arrival: false,
  preferLight: false,
  preferTraffic: false,
  preferLowRisk: false,
  xp: 0,
  reminders: {},
  notices: [],
});
extras = {
  anonymous: false,
  geo: "use",
  arrival: false,
  preferLight: false,
  preferTraffic: false,
  preferLowRisk: false,
  xp: 0,
  reminders: {},
  notices: [],
  ...extras,
};
let trustFilter = "all",
  restStop = null,
  recorder = null,
  recTimer = null,
  recStart = 0,
  recStream = null,
  recordingPending = false;
const saveExtras = () => put("extras", extras);
function award(n) {
  extras.xp += n;
  saveExtras();
}
function trustMatches(r) {
  return (
    trustFilter === "all" ||
    (trustFilter === "verified" && ((r.votes || 0) > 3 || !!r.photo)) ||
    (trustFilter === "high" &&
      ((r.votes || 0) >= 5 || ((r.votes || 0) > 3 && !!r.photo)))
  );
}
function routeLibrary() {
  return `<div class="section stack">${btn("Consultar rutas cercanas", "near", "outline full", "pin")}${btn("Rutas frecuentes", "show-saved", "outline full", "save")}${btn("Historial de recorridos", "show-history", "outline full", "clock")}</div>`;
}
function audioControls() {
  const recording = recorder?.state === "recording";
  const status = recording
    ? `Grabando… ${Math.min(15, Math.floor((Date.now() - recStart) / 1000))}/15 s`
    : recordingPending
      ? "Esperando permiso de micrófono…"
      : "Requiere permiso de micrófono.";
  return `<div class="field"><span class="label">Nota de voz (opcional · máximo 15 s)</span>${form.audio ? `<audio aria-label="Nota de voz adjunta" controls src="${esc(form.audio)}" style="width:100%"></audio>${btn("Quitar audio", "remove-audio", "outline full", "trash")}` : `<div class="row">${btn("Grabar audio", "record-audio", "outline full", "", recording || recordingPending ? "disabled" : "")}${btn("Detener", "stop-audio", "outline", "", `${recording ? "" : "disabled"} id="stopAudio"`)}</div><span id="recordStatus" class="hint" role="status">${status}</span>`}</div>`;
}
function privacyControls() {
  return `<div class="section"><h2>Privacidad</h2><label class="check"><input id="anonMode" type="checkbox" ${extras.anonymous ? "checked" : ""}> Publicar reportes en modo anónimo</label><div class="field"><label for="geoMode">Permiso de geolocalización (simulado)</label><select id="geoMode"><option value="use" ${extras.geo === "use" ? "selected" : ""}>Solo al usar la app</option><option value="always" ${extras.geo === "always" ? "selected" : ""}>Siempre activo</option></select></div>${notice("No se solicita ni utiliza ubicación GPS real.")}</div>`;
}
function rewardPanel() {
  let xp = extras.xp;
  return `<div class="section"><h2>Participación comunitaria</h2><div class="box">${statusRow("Puntos XP", xp)}${statusRow("Nivel", 1 + Math.floor(xp / 25))}<progress value="${xp % 25}" max="25" style="width:100%;accent-color:#2563eb"></progress><p><strong>Insignias</strong></p>${xp >= 15 ? '<span class="badge good">Vigía Urbano</span> ' : ""}${xp >= 40 ? '<span class="badge good">Guía Inclusivo</span> ' : ""}${xp < 15 ? '<p class="muted">Publica y confirma reportes para desbloquear insignias.</p>' : ""}</div></div>`;
}
function savedWithReminders() {
  return (
    savedPanel() +
    `<div class="section"><h2>Resumen matutino</h2>${saved.length ? saved.map((r) => `<div class="box"><strong>${esc(PLACES.find((p) => p.id === r.dest)?.name)} · ${esc(r.name)}</strong><div class="field"><label for="time-${r.key}">Horario del resumen</label><input id="time-${r.key}" type="time" value="${esc(extras.reminders[r.key] || "07:00")}"></div><div class="stack">${btn("Guardar horario", "save-reminder", "outline full", "clock", `data-id="${r.key}"`)}${btn("Simular aviso matutino", "preview-reminder", "primary full", "alert", `data-id="${r.key}"`)}${extras.reminders[r.key] ? btn("Desactivar horario", "remove-reminder", "outline full", "", `data-id="${r.key}"`) : ""}</div></div>`).join("") : empty("Guarda una ruta para programar su resumen.")}${notice("Aviso simulado; no se ejecuta con la aplicación cerrada.")}</div>`
  );
}
function reminder(key) {
  let [id] = key.split(":"),
    r = routesFor(id).find((x) => x.key === key);
  if (!r) return;
  let now = Date.now(),
    recent = currentRisks().filter(
      (x) =>
        onRoute(x, r) &&
        now - Date.parse(x.date) >= 0 &&
        now - Date.parse(x.date) <= 43200000,
    );
  modal(
    "Resumen de ruta frecuente",
    statusRow("Destino", PLACES.find((p) => p.id === id).name) +
      statusRow("Horario", extras.reminders[key] || "07:00") +
      statusRow("Riesgos nuevos (últimas 12 h)", recent.length) +
      recent.map(riskLine).join("") +
      (recent.length
        ? ""
        : empty("No hay reportes nuevos en las últimas 12 horas.")) +
      btn(
        "Abrir mapa y consultar alternativas",
        "open-reminder",
        "primary full",
        "route",
        `data-id="${key}"`,
      ) +
      notice("Notificación de demostración, basada en registros locales."),
  );
}
async function recordAudio() {
  if (recorder || recordingPending || !form) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    toast("Micrófono no disponible. Usa la nota de texto.");
    return;
  }
  const target = form;
  recordingPending = true;
  render();
  try {
    recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (form !== target || view !== "reportar") {
      recStream.getTracks().forEach((t) => t.stop());
      recStream = null;
      return;
    }
    recorder = new MediaRecorder(recStream);
    let parts = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    recorder.onstop = () => {
      clearInterval(recTimer);
      recStream?.getTracks().forEach((t) => t.stop());
      recStream = null;
      let blob = new Blob(parts, { type: recorder.mimeType || "audio/webm" });
      recorder = null;
      let reader = new FileReader();
      reader.onload = () => {
        if (form === target) {
          if (blob.size > 800000) {
            toast("Audio demasiado grande. Intenta una nota más breve.");
            render();
            return;
          }
          target.audio = reader.result;
          render();
          toast("Nota de voz adjuntada.");
        }
      };
      reader.readAsDataURL(blob);
    };
    recorder.start();
    recStart = Date.now();
    $("#stopAudio").disabled = false;
    $('[data-act="record-audio"]').disabled = true;
    $("#recordStatus").textContent = "Grabando… 0/15 s";
    recTimer = setInterval(() => {
      let n = Math.floor((Date.now() - recStart) / 1000);
      if ($("#recordStatus"))
        $("#recordStatus").textContent = "Grabando… " + n + "/15 s";
      if (n >= 15 || form !== target || view !== "reportar") stopAudio();
    }, 100);
  } catch {
    recorder = null;
    recStream?.getTracks().forEach((t) => t.stop());
    recStream = null;
    toast("No se pudo acceder al micrófono. Puedes usar texto.");
    render();
  } finally {
    recordingPending = false;
    if (view === "reportar" && !recorder) render();
  }
}
function stopAudio() {
  if (recorder?.state === "recording") recorder.stop();
}
const risk30 = riskPanel;
riskPanel = function () {
  let r = risks.find((x) => x.id === selectedRisk);
  if (!r) return risk30();
  return (
    risk30() +
    (r.locationAdapted
      ? notice(
          "Ubicación aproximada adaptada al nuevo mapa. Revísala desde Mis reportes → Editar.",
        )
      : "") +
    `<div class="section"><h2>Participación y evidencia</h2>${statusRow("Autor", r.anonymous ? "Anónimo" : r.own ? "Usuario de demostración" : "Comunidad de ejemplo")}${r.audio ? `<audio controls src="${esc(r.audio)}" style="width:100%"></audio>` : ""}${statusRow("Personas que consideran útil", r.helpful || 0)}${btn(r.helpfulVoters?.includes("local") ? "Ya marcado como útil" : "Útil", "helpful", "outline full", "check", r.helpfulVoters?.includes("local") ? "disabled" : "")}${statusRow("Votos de solución", r.resolvedVoters?.length || 0)}${r.status === "Activo" ? btn("Marcar como solucionado", "resolve-risk", "outline full", "check") : notice("Estado: " + r.status)}</div>`
  );
};
const nav30 = navPanel;
navPanel = function () {
  let base = nav30();
  if (!navigation || !route) return base;
  let done = navigation.index >= route.points.length - 1;
  return (
    base +
    (!done
      ? `<div class="section"><h2>Paradas de descanso</h2>${restStop ? notice("Parada: " + restStop.name + " · " + (restStop.arrived ? "En descanso" : "Desvío simulado hacia el punto")) + btn(restStop.arrived ? "Reanudar" : "Llegar al punto de descanso", restStop.arrived ? "resume-rest" : "arrive-rest", "primary full", "bench") : btn("Añadir parada de descanso", "add-rest", "outline full", "bench")}</div>`
      : "") +
    (done && extras.arrival
      ? `<div class="section"><h2>Aviso de llegada</h2>${notice(navigation.arrivalNotice || "No hay contactos de confianza configurados.", "ok")}</div>`
      : "")
  );
};
const map30 = renderMap;
renderMap = function () {
  map30();
  if (restStop && navigation && route) {
    let p = route.points[navigation.index];
    $("#routeLayer").insertAdjacentHTML(
      "beforeend",
      `<polyline points="${p.join(",")} ${restStop.x},${restStop.y}" stroke="#2563eb" stroke-width="5" stroke-dasharray="8 6" fill="none"/>`,
    );
    $("#markers").insertAdjacentHTML(
      "beforeend",
      marker(
        restStop,
        "low selected",
        "rest",
        "Parada: " + restStop.name,
        "bench",
      ),
    );
    if (restStop.arrived) {
      let origin = $('#markers [data-act="origin"]');
      if (origin) {
        origin.style.left = restStop.x / 10 + "%";
        origin.style.top = restStop.y / 8 + "%";
      }
    }
  }
};
const render30 = render;
render = function () {
  render30();
  if ($("#trustFilter")) $("#trustFilter").value = trustFilter;
  $$("#panel progress").forEach((p) =>
    p.setAttribute(
      "aria-label",
      view === "perfil"
        ? "Progreso hacia el siguiente nivel"
        : "Progreso del recorrido",
    ),
  );
};
const go30 = go;
go = function (v, scroll = true) {
  if (view === "reportar" && v !== "reportar") stopAudio();
  go30(v, scroll);
};
const act30 = act;
act = function (a, e) {
  let id = e?.dataset.id,
    r = risks.find((x) => x.id === selectedRisk);
  switch (a) {
    case "show-saved":
      modal("Rutas frecuentes", savedWithReminders());
      return;
    case "show-history":
      modal("Historial de recorridos", historyPanel());
      return;
    case "open-saved":
      if ($("#modal").open) $("#modal").close();
      act30(a, e);
      return;
    case "remove-saved":
      delete extras.reminders[id];
      saveExtras();
      act30(a, e);
      if ($("#modal").open) modal("Rutas frecuentes", savedWithReminders());
      return;
    case "save-reminder": {
      let t = document.getElementById("time-" + id).value;
      if (!t) {
        toast("Selecciona un horario.");
        return;
      }
      extras.reminders[id] = t;
      saveExtras();
      modal("Rutas frecuentes", savedWithReminders());
      toast("Horario guardado.");
      return;
    }
    case "remove-reminder":
      delete extras.reminders[id];
      saveExtras();
      modal("Rutas frecuentes", savedWithReminders());
      toast("Horario desactivado.");
      return;
    case "preview-reminder":
      reminder(id);
      return;
    case "open-reminder":
      $("#modal").close();
      chooseRoute(id);
      if (route) {
        let alt = availableRoutes().sort(
          (a, b) =>
            currentRisks().filter((x) => onRoute(x, a)).length -
            currentRisks().filter((x) => onRoute(x, b)).length,
        )[0];
        if (alt) route = alt;
        render();
        toast("Se muestra la alternativa con menos riesgos registrados.");
      }
      return;
    case "apply-route-prefs":
      profile.stairs = $("#routeAvoidStairs").checked;
      profile.slope = $("#routeAvoidSlope").checked;
      extras.preferLight = $("#preferLight").checked;
      extras.preferTraffic = $("#preferTraffic").checked;
      extras.preferLowRisk = $("#preferLowRisk").checked;
      put("profile", profile);
      saveExtras();
      route =
        availableRoutes().find((x) => x.key === route?.key) ||
        availableRoutes()[0] ||
        null;
      render();
      toast(
        route ? "Preferencias aplicadas." : "No hay coincidencias completas.",
      );
      return;
    case "helpful":
      if (r && !r.helpfulVoters?.includes("local")) {
        r.helpfulVoters = [...(r.helpfulVoters || []), "local"];
        r.helpful = (r.helpful || 0) + 1;
        put("risks", risks);
        render();
        toast("Valoración registrada.");
      }
      return;
    case "resolve-risk":
      if (r)
        modal(
          "Marcar como solucionado",
          `<p>Confirma que el riesgo ya no está presente. Se necesitan 3 votos diferentes en la demo.</p><div class="field"><label for="resolveVoter">Participante de demostración</label><select id="resolveVoter"><option>Participante A</option><option>Participante B</option><option>Participante C</option></select></div>${btn("Confirmar solución", "confirm-resolve", "primary full", "check")}`,
        );
      return;
    case "confirm-resolve":
      if (r) {
        let v = $("#resolveVoter").value;
        r.resolvedVoters = r.resolvedVoters || [];
        if (r.resolvedVoters.includes(v)) {
          toast("Este participante ya votó.");
          return;
        }
        r.resolvedVoters.push(v);
        if (r.resolvedVoters.length >= 3) r.status = "Resuelto";
        put("risks", risks);
        $("#modal").close();
        render();
        toast(
          r.status === "Resuelto"
            ? "Riesgo resuelto: se ocultó del mapa."
            : "Voto de solución registrado.",
        );
      }
      return;
    case "record-audio":
      recordAudio();
      return;
    case "stop-audio":
      stopAudio();
      return;
    case "remove-audio":
      if (form) {
        form.audio = "";
        render();
      }
      return;
    case "add-rest": {
      let pos = demoPos();
      restStop = {
        ...REST.slice().sort((a, b) => distance(a, pos) - distance(b, pos))[0],
        arrived: false,
      };
      render();
      toast("Parada añadida sin cambiar el destino.");
      return;
    }
    case "arrive-rest":
      if (restStop) {
        restStop.arrived = true;
        render();
        toast("Llegaste al punto de descanso.");
      }
      return;
    case "resume-rest":
      restStop = null;
      render();
      toast("Se reanuda la ruta al destino original.");
      return;
    case "advance":
      if (restStop) {
        toast("Reanuda el recorrido después del descanso.");
        return;
      }
      act30(a, e);
      if (
        navigation &&
        route &&
        navigation.index === route.points.length - 1 &&
        extras.arrival &&
        !navigation.arrivalNotice
      ) {
        navigation.arrivalNotice = contacts.length
          ? "Aviso simulado a " +
            contacts.map((x) => x.name).join(", ") +
            ": llegué a " +
            destination.name +
            "."
          : "Sin contactos configurados; no se generó aviso.";
        extras.notices.unshift({
          date: new Date().toISOString(),
          text: navigation.arrivalNotice,
        });
        saveExtras();
        render();
        toast(navigation.arrivalNotice);
      }
      return;
    case "start-nav":
    case "finish-nav":
    case "cancel-nav":
      restStop = null;
      break;
    case "reset-filters":
      trustFilter = "all";
      break;
    case "confirm-reset":
      localStorage.removeItem("safestep:extras");
      break;
    case "publish":
      if (recorder) {
        toast("Detén la grabación antes de publicar.");
        return;
      }
      break;
  }
  act30(a, e);
};
$("#panel").addEventListener("change", (e) => {
  const t = e.target;
  if (t.id === "trustFilter") {
    trustFilter = t.value;
    mapLayer = "risks";
    render();
  } else if (t.id === "anonMode") {
    extras.anonymous = t.checked;
    saveExtras();
    toast("Preferencia de privacidad guardada.");
  } else if (t.id === "geoMode") {
    extras.geo = t.value;
    saveExtras();
    toast("Permiso simulado guardado.");
  } else if (t.id === "arrivalToggle") {
    extras.arrival = t.checked;
    saveExtras();
  }
});

hydrate();
render();
const shared = location.hash.match(/^#ruta=([a-z]+:(?:safe|fast|balanced))$/);
if (shared && PLACES.some((p) => p.id === shared[1].split(":")[0]))
  chooseRoute(shared[1]);
