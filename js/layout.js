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
  let desktopCollapsed = false,
    expanded = false,
    drawer = false;
  const isDrawer = () => tablet.matches;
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
  mobile.addEventListener("change", breakpoint);
  tablet.addEventListener("change", breakpoint);
  // Actualiza la escala aunque cambie el ancho del mapa sin redimensionar la ventana.
  if ("ResizeObserver" in window)
    new ResizeObserver(() => applyTransform()).observe(
      document.querySelector("#mapViewport"),
    );
  sync();
})();
