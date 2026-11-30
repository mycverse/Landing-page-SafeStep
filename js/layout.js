"use strict";
// Ajuste de interfaz exclusivamente: conserva el estado y los datos de la demo.
(() => {
  const shell = document.querySelector(".shell"),
    menu = document.querySelector("#menuToggle"),
    focus = document.querySelector("#mapFocus"),
    backdrop = document.querySelector("#menuBackdrop"),
    nav = document.querySelector("#mainNav");
  const mobile = matchMedia("(max-width:760px)"),
    tablet = matchMedia("(min-width:761px) and (max-width:1199px)");
  const workspace = document.querySelector(".workspace"),
    panel = document.querySelector("#panel"),
    mapViewport = document.querySelector("#mapViewport"),
    mobileSearch = document.querySelector("#mobileSearch");
  let desktopCollapsed = false,
    expanded = false,
    drawer = false;
  const isDrawer = () => tablet.matches;
  const floatingSOS = matchMedia(
    "(max-width:760px), (min-width:761px) and (max-width:900px) and (min-height:700px)",
  );
  function placeSOS() {
    const sos = document.querySelector("#sosButton");
    if (!sos) return;
    const target = floatingSOS.matches
      ? document.body
      : document.querySelector(".map-controls");
    if (sos.parentElement !== target) {
      if (floatingSOS.matches) target.append(sos);
      else target.prepend(sos);
    }
  }
  const setLabel = (el, label) => {
    el.title = label;
    el.setAttribute("aria-label", label);
  };
  function sync() {
    const phone = mobile.matches,
      floating = isDrawer(),
      full = expanded && !phone;
    shell.classList.toggle("map-expanded", full);
    shell.classList.toggle(
      "menu-collapsed",
      !phone && !floating && desktopCollapsed,
    );
    shell.classList.toggle("drawer-open", floating && drawer);
    backdrop.hidden = !(floating && drawer);
    const visible = phone || (floating ? drawer : !desktopCollapsed && !full);
    menu.setAttribute("aria-expanded", String(visible));
    setLabel(menu, visible ? "Ocultar menú" : "Abrir menú");
    menu.innerHTML = icon(visible && floating ? "close" : "menu");
    focus.setAttribute("aria-pressed", String(full));
    const label = full ? "Mostrar panel" : "Ampliar mapa";
    setLabel(focus, label);
    focus.querySelector(".focus-label").textContent = label;
    focus
      .querySelector("path")
      .setAttribute(
        "d",
        full
          ? "M3 8h5V3M21 8h-5V3M16 21v-5h5M8 21v-5H3"
          : "M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5",
      );
    placeSOS();
    requestAnimationFrame(applyTransform);
  }
  function closeDrawer(returnFocus = false) {
    if (!drawer) return;
    drawer = false;
    sync();
    if (returnFocus) menu.focus();
  }
  menu.addEventListener("click", () => {
    if (isDrawer()) {
      drawer = !drawer;
      sync();
      if (drawer) nav.querySelector("button.active")?.focus();
      return;
    }
    if (expanded) {
      expanded = false;
      desktopCollapsed = false;
    } else desktopCollapsed = !desktopCollapsed;
    sync();
  });
  focus.addEventListener("click", () => {
    expanded = !expanded;
    drawer = false;
    sync();
  });
  backdrop.addEventListener("click", () => closeDrawer(true));
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      drawer &&
      !document.querySelector("#modal").open
    ) {
      e.preventDefault();
      closeDrawer(true);
    }
  });
  function showPanel() {
    if (expanded || drawer) {
      expanded = false;
      drawer = false;
      sync();
    }
  }
  const previousGo = go;
  go = function (v, scroll = true) {
    showPanel();
    previousGo(v, scroll);
  };
  const previousPick = pickAt;
  pickAt = function (e) {
    const wasPicking = picking;
    previousPick(e);
    if (wasPicking && !picking) showPanel();
  };
  document.querySelector(".skip").addEventListener("click", showPanel);
  function breakpoint() {
    drawer = false;
    if (mobile.matches) expanded = false;
    sync();
  }

  // The presentation changes only the DOM arrangement. Existing controls keep
  // their IDs, event delegation, state and original user-story handlers.
  const pages = {
    mapa: [
      "Mapa",
      "Mapa de riesgos",
      "Consulta el entorno y planifica tu recorrido a pie.",
    ],
    rutas: [
      "Rutas",
      "Rutas peatonales",
      "Compara alternativas y consulta tus recorridos guardados.",
    ],
    reportar: [
      "Reportar",
      "Reportar un riesgo",
      "Selecciona la categoría y ubica el reporte en el mapa.",
    ],
    reportes: [
      "Reportes",
      "Reportes de la comunidad",
      "Gestiona tus contribuciones y consulta los riesgos de ejemplo.",
    ],
    perfil: [
      "Perfil",
      "Mi perfil",
      "Gestiona tu movilidad, seguridad, actividad y preferencias.",
    ],
    filtros: [
      "Mapa",
      "Explorar riesgos",
      "Ajusta qué información aparece en tu mapa.",
    ],
    riesgo: [
      "Mapa",
      "Detalle del riesgo",
      "Consulta la información y participa en la comunidad.",
    ],
    zona: [
      "Mapa",
      "Condiciones de la zona",
      "Consulta la iluminación y congestión de ejemplo.",
    ],
    descanso: [
      "Mapa",
      "Punto de descanso",
      "Consulta los lugares de descanso del recorrido.",
    ],
    cercanas: [
      "Rutas",
      "Rutas cercanas",
      "Elige una ubicación de referencia en el mapa de demostración.",
    ],
    navegacion: [
      "Rutas",
      "Recorrido simulado",
      "Sigue el trazado y ensaya las funciones de seguridad.",
    ],
  };
  function cardGrid() {
    const grid = document.createElement("div");
    grid.className = "page-grid";
    return grid;
  }
  function card(section, wide = false) {
    section.classList.add("page-card");
    if (wide) section.classList.add("wide-card");
    return section;
  }
  function makeCard(title, children, wide = false) {
    const section = document.createElement("section");
    if (title) {
      const h = document.createElement("h2");
      h.textContent = title;
      section.append(h);
    }
    section.append(...children);
    return card(section, wide);
  }
  function arrangeStandalone() {
    const grid = cardGrid();
    const body = [...panel.children].filter(
      (el) => !el.matches(".eyebrow,h1,.sub"),
    );
    if (view === "perfil") {
      const user = body.find((el) => el.matches(".box.row"));
      if (user) grid.append(makeCard("", [user], true));
      const groups = body.filter((el) => el !== user);
      const activity = groups.find((el) => el.matches(".section.stack"));
      const quick = [];
      if (activity) {
        for (const child of [...activity.children]) {
          if (child.matches(".section")) grid.append(card(child));
          else quick.push(child);
        }
        activity.remove();
      }
      // Mobility and accessibility are first; account/privacy/rewards follow.
      const primary = groups.filter(
        (el) => el !== activity && !el.querySelector(".notice:only-child"),
      );
      const info = groups.filter(
        (el) => el !== activity && !primary.includes(el),
      );
      const first = [...grid.children].find(
        (el) => !el.classList.contains("wide-card"),
      );
      const ordered = primary.filter((el) =>
        /movilidad|visual|emergencia/i.test(
          el.querySelector("h2")?.textContent || "",
        ),
      );
      for (const el of ordered) grid.insertBefore(card(el), first || null);
      for (const el of primary.filter((el) => !ordered.includes(el)))
        grid.append(card(el));
      if (quick.length) {
        const actions = document.createElement("div");
        actions.className = "stack";
        actions.append(...quick);
        grid.append(makeCard("Mi actividad y ajustes", [actions]));
      }
      for (const el of info) grid.append(card(el, true));
    } else if (view === "reportar") {
      grid.append(makeCard("", body));
      const mine = risks.filter((r) => r.own);
      const summary = document.createElement("div");
      summary.innerHTML = `<div class="row between"><h2>Mis reportes</h2><span class="badge">${mine.length}</span></div>${mine.length ? mine.slice(0, 3).map(riskLine).join("") : empty("Aún no has registrado alertas en este navegador.")}${btn("Todos mis reportes", "reportes", "outline full", "list")}`;
      grid.append(makeCard("", [summary]));
    } else if (view === "reportes") {
      const create = body.find((el) => el.dataset.act === "new-report");
      if (create)
        grid.append(makeCard("Contribuye con la comunidad", [create], true));
      for (const el of body.filter((el) => el !== create))
        grid.append(card(el));
    } else {
      for (const el of body) {
        if (el.matches("button"))
          grid.append(makeCard("Planificar un recorrido", [el]));
        else grid.append(card(el));
      }
    }
    panel.append(grid);
  }
  function arrangeMapPlanner() {
    const suggestions = document.querySelector("#suggestions");
    if (!suggestions) return;
    const heading = suggestions.previousElementSibling;
    if (!heading?.matches(".section-head")) return;
    const disclosure = document.createElement("details");
    disclosure.className = "destination-list";
    const summary = document.createElement("summary");
    summary.textContent = query
      ? "Destinos coincidentes"
      : "Destinos de ejemplo";
    disclosure.open = !!query && !destination;
    heading.replaceWith(disclosure);
    disclosure.append(summary, suggestions);
  }
  function arrangeRoute() {
    const last = [...panel.querySelectorAll(".route-card")].at(-1),
      start = panel.querySelector('[data-act="start-nav"]'),
      group = start?.closest(".section.stack");
    if (!last || !group) return;
    group.className = "route-quick";
    last.after(group);
  }
  let lastCameraKey = "";
  function decorate() {
    placeSOS();
    const [crumb, title, subtitle] = pages[view] || pages.mapa;
    document.querySelector("#crumb").textContent = crumb;
    document.querySelector("#pageTitle").textContent =
      view === "reportar" && form?.id ? "Editar reporte" : title;
    document.querySelector("#pageSubtitle").textContent = subtitle;
    const standalone =
      !navigation &&
      (view === "perfil" ||
        view === "reportes" ||
        (view === "reportar" && !picking) ||
        (view === "rutas" && !destination));
    workspace.classList.toggle("standalone", standalone);
    workspace.dataset.view = view;
    document.querySelector(".heading-report").hidden = view !== "mapa";
    mobileSearch.hidden = view !== "mapa";
    mobileSearch.querySelector("span:nth-child(2)").textContent =
      destination?.name || "Buscar destino";
    const count =
      Number(catFilter !== "all") +
      Number(lightFilter !== "all") +
      Number(trustFilter !== "all") +
      Number(mapLayer !== "risks");
    const badge = document.querySelector("#filterCount");
    badge.hidden = !count;
    badge.textContent = count;
    if (standalone) arrangeStandalone();
    else if (view === "mapa") arrangeMapPlanner();
    else if (view === "rutas") arrangeRoute();
    const cameraKey = `${route?.key || ""}|${view === "navegacion" ? navigation?.index : ""}|${destination?.id || ""}`;
    if (!standalone && cameraKey !== lastCameraKey) {
      lastCameraKey = cameraKey;
      requestAnimationFrame(() => {
        if (route && ["rutas", "navegacion"].includes(view))
          fitPoints(route.points);
        else if (destination && view === "mapa")
          fitPoints([
            [ORIGIN.x, ORIGIN.y],
            [destination.x, destination.y],
          ]);
        else applyTransform();
      });
    }
  }
  panel.addEventListener("input", (e) => {
    if (e.target.id === "destination") {
      const list = panel.querySelector(".destination-list");
      if (list) {
        list.open = true;
        list.querySelector("summary").textContent = "Destinos coincidentes";
      }
    }
  });
  mobileSearch.addEventListener("click", () => {
    const target = document.querySelector("#destination");
    if (target) {
      target.scrollIntoView({ block: "center" });
      target.focus({ preventScroll: true });
    }
  });

  // Static OSM extract in metric coordinates; no remote tiles or geolocation.
  const WORLD = { w: 1500, h: 1100 };
  let viewportSize = null,
    lastScale = -1,
    lastMarkers = null,
    lastAccess = "";
  function currentRect() {
    return viewportSize || mapViewport.getBoundingClientRect();
  }
  function bounds(rect) {
    return {
      x: Math.max(0, (WORLD.w * baseScale * mapScale - rect.width) / 2),
      y: Math.max(0, (WORLD.h * baseScale * mapScale - rect.height) / 2),
    };
  }
  function minimumZoom(rect) {
    return Math.max(rect.width / WORLD.w, rect.height / WORLD.h) / baseScale;
  }
  function separateMarkers() {
    const viewport = currentRect(),
      world = document.querySelector("#mapWorld");
    if (!viewport.width || !viewport.height) return;
    const rect = { width: 1000 * lastScale, height: 800 * lastScale },
      placed = [],
      lines = [];
    const items = [...document.querySelectorAll("#markers .marker")].map(
      (marker) => ({
        marker,
        size: Math.max(marker.offsetWidth, marker.offsetHeight) + 5,
      }),
    );
    for (const { marker, size } of items) {
      const x = (parseFloat(marker.style.left) / 100) * rect.width,
        y = (parseFloat(marker.style.top) / 100) * rect.height;
      let dx = 0,
        dy = 0;
      if (
        placed.some((p) => Math.hypot(x - p.x, y - p.y) < (size + p.size) / 2)
      ) {
        for (let n = 1; n <= 64; n++) {
          const ring = Math.ceil(n / 8),
            angle = ((n % 8) * Math.PI) / 4;
          dx = Math.cos(angle) * ring * size;
          dy = Math.sin(angle) * ring * size;
          if (
            !placed.some(
              (p) =>
                Math.hypot(x + dx - p.x, y + dy - p.y) < (size + p.size) / 2,
            )
          )
            break;
        }
      }
      marker.style.marginLeft = dx + "px";
      marker.style.marginTop = dy + "px";
      placed.push({ x: x + dx, y: y + dy, size });
      if (dx || dy)
        lines.push(
          `<line x1="${(x / rect.width) * 1000}" y1="${(y / rect.height) * 800}" x2="${((x + dx) / rect.width) * 1000}" y2="${((y + dy) / rect.height) * 800}"/>`,
        );
    }
    let leaders = document.querySelector("#markerLeaders");
    if (!leaders) {
      leaders = document.createElementNS("http://www.w3.org/2000/svg", "g");
      leaders.id = "markerLeaders";
      document.querySelector("#routeLayer").append(leaders);
    }
    leaders.innerHTML = lines.join("");
  }
  applyTransform = function () {
    const rect = currentRect();
    if (!rect.width || !rect.height) return;
    baseScale = Math.max(rect.width / 1000, rect.height / 800);
    mapScale = Math.max(minimumZoom(rect), Math.min(7, mapScale));
    const b = bounds(rect),
      s = baseScale * mapScale;
    panX = Math.max(-b.x, Math.min(b.x, panX));
    panY = Math.max(-b.y, Math.min(b.y, panY));
    const world = document.querySelector("#mapWorld");
    const changedScale = Math.abs(lastScale - s) > 0.00001;
    if (changedScale) {
      world.style.width = `${1000 * s}px`;
      world.style.height = `${800 * s}px`;
      world.style.setProperty("--marker-scale", "1");
    }
    world.style.transform = `translate(-50%,-50%) translate(${panX}px,${panY}px)`;
    const scale = document.querySelector("#mapScaleLabel");
    const m = Math.max(
      25,
      Math.round(((48 / s / UNITS_PER_KM) * 1000) / 25) * 25,
    );
    if (changedScale) {
      scale.textContent = m >= 1000 ? (m / 1000).toFixed(1) + " km" : m + " m";
      scale.style.minWidth =
        Math.max(28, Math.min(75, (m / 1000) * UNITS_PER_KM * s)) + "px";
    }
    lastScale = s;
    const markers = document.querySelector("#markers").firstElementChild;
    const access =
      document.documentElement.className +
      document.documentElement.dataset.textsize;
    if (changedScale || lastMarkers !== markers || lastAccess !== access) {
      separateMarkers();
      lastMarkers = markers;
      lastAccess = access;
    }
    SafeStepRaster.draw({
      width: rect.width,
      height: rect.height,
      s,
      panX,
      panY,
    });
  };
  function fitPoints(points) {
    const r = currentRect();
    if (!r.width || !r.height || !points.length) return;
    baseScale = Math.max(r.width / 1000, r.height / 800);
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const minX = Math.min(...xs),
      maxX = Math.max(...xs),
      minY = Math.min(...ys),
      maxY = Math.max(...ys);
    const left = 38,
      right = 62,
      top = mobile.matches && view === "mapa" ? 150 : 90,
      bottom = 64;
    const s = Math.max(
      baseScale * minimumZoom(r),
      Math.min(
        baseScale * 6,
        Math.max(90, r.width - left - right) / Math.max(70, maxX - minX),
        Math.max(90, r.height - top - bottom) / Math.max(70, maxY - minY),
      ),
    );
    mapScale = s / baseScale;
    panX = (500 - (minX + maxX) / 2) * s + (left - right) / 2;
    panY = (400 - (minY + maxY) / 2) * s + (top - bottom) / 2;
    applyTransform();
  }
  center = function (p = ORIGIN) {
    const rect = currentRect();
    if (!rect.width || !rect.height) return;
    baseScale = Math.max(rect.width / 1000, rect.height / 800);
    mapScale = Math.max(1, mapScale);
    panX = (500 - p.x) * baseScale * mapScale;
    panY = (400 - p.y) * baseScale * mapScale;
    applyTransform();
  };
  zoom = function (f) {
    const rect = currentRect();
    if (!rect.width || !rect.height) return;
    const before = mapScale;
    mapScale = Math.max(minimumZoom(rect), Math.min(7, mapScale * f));
    panX *= mapScale / before;
    panY *= mapScale / before;
    applyTransform();
  };
  // Keep manual picking exact even when zoomed out into the illustrative margins.
  const originalPick = pickAt;
  pickAt = function (e) {
    const rect = document.querySelector("#mapWorld").getBoundingClientRect();
    const x = ((e.clientX - rect.left) * 1000) / rect.width,
      y = ((e.clientY - rect.top) * 800) / rect.height;
    if (picking && (x < -250 || x > 1250 || y < -150 || y > 950)) {
      toast("Selecciona un punto dentro del área del mapa.");
      return;
    }
    originalPick(e);
  };
  const originalRender = render;
  render = function () {
    originalRender();
    decorate();
  };
  mobile.addEventListener("change", breakpoint);
  tablet.addEventListener("change", breakpoint);
  floatingSOS.addEventListener("change", breakpoint);
  // Actualiza la escala aunque cambie el ancho del mapa sin redimensionar la ventana.
  if ("ResizeObserver" in window)
    new ResizeObserver(([entry]) => {
      viewportSize = {
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      };
      if (route && ["rutas", "navegacion"].includes(view))
        fitPoints(route.points);
      else applyTransform();
    }).observe(mapViewport);
  document.querySelector("#locate").addEventListener("click", () => {
    if (route) fitPoints(route.points);
    else
      fitPoints([
        [ORIGIN.x, ORIGIN.y],
        ...currentRisks().map((r) => [r.x, r.y]),
      ]);
  });
  document.querySelector("#mapOverview").addEventListener("click", () => {
    fitPoints([
      [0, 60],
      [1000, 820],
    ]);
  });
  render();
  requestAnimationFrame(() => {
    if (route) fitPoints(route.points);
    else
      fitPoints([
        [ORIGIN.x, ORIGIN.y],
        ...currentRisks().map((r) => [r.x, r.y]),
      ]);
  });
  sync();
})();
