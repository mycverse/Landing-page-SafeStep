"use strict";
// Geometry is bundled with the page. No GPS, API key, fetch or tile server.
function streetAt(x, y) {
  let best = null;
  for (const [ai, bi, si] of OSM_MAP.edges) {
    const a = OSM_MAP.nodes[ai], b = OSM_MAP.nodes[bi];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy || 1)));
    const px = a[0] + dx*t, py = a[1] + dy*t;
    const distance = Math.hypot(x-px, y-py);
    if (!best || distance < best.distance) best = {distance, x:px, y:py, name:OSM_MAP.streets[si]};
  }
  return best;
}
function mapLocation(x,y) {
  const nearest = streetAt(x,y);
  if (nearest && nearest.distance*OSM_MAP.metersPerUnit <= 65)
    return {x:Math.round(nearest.x*100)/100,y:Math.round(nearest.y*100)/100,street:nearest.name};
  return {x,y,street:nearest ? "Zona próxima a " + nearest.name : "Punto seleccionado en el mapa"};
}
// Preserve local reports/votes while adapting the old schematic coordinates.
(() => {
  try {
    const version = "san-miguel-osm-1";
    if (localStorage.getItem("safestep:mapVersion") === version) return;
    const stored = JSON.parse(localStorage.getItem("safestep:risks") || "null");
    if (Array.isArray(stored)) {
      try { localStorage.setItem("safestep:beforeOsmMigration", JSON.stringify(stored)); }
      catch { /* A backup must not require doubling the available storage. */ }
      const old = [[250,580], [700,220], [850,340], [550,100], [400,340]];
      const current = [ORIGIN, ...["upc","plaza","parque","paradero"].map(id=>PLACES.find(p=>p.id===id))];
      const migrated = stored.map(r => {
        const example = !r.own && INITIAL_RISKS.find(p=>p.id===r.id);
        if (example) return {...r,x:example.x,y:example.y,street:example.street};
        if (r.own) {
          let weight=0, x=0, y=0;
          for (let i=0;i<old.length;i++) {
            const w=1/Math.max(1,Math.hypot(r.x-old[i][0],r.y-old[i][1])**3);
            weight+=w;x+=w*current[i].x;y+=w*current[i].y;
          }
          return {...r,...mapLocation(x/weight,y/weight),locationAdapted:true};
        }
        return r;
      });
      localStorage.setItem("safestep:risks",JSON.stringify(migrated));
    }
    localStorage.setItem("safestep:mapVersion",version);
  } catch {
    // Storage failures do not prevent opening or using the local map.
  }
})();
