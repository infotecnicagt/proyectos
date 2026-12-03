const projectsEl = document.getElementById("projects");
const searchEl = document.getElementById("search");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("empty");
const dialog = document.getElementById("project-dialog");
const dialogContent = document.getElementById("dialog-content");

let projects = [];

function esc(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function videoId(url="") {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("/")[0];
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const parts = u.pathname.split("/");
      if (["embed","shorts"].includes(parts[1])) return parts[2];
    }
  } catch(e) {}
  return "";
}
function render() {
  const q = searchEl.value.trim().toLocaleLowerCase("es");
  const filtered = projects.filter(p => [p.nog,p.nombre,p.entidad,p.ubicacion,p.estado].join(" ").toLocaleLowerCase("es").includes(q));
  countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "expediente encontrado" : "expedientes encontrados"}`;
  emptyEl.hidden = filtered.length !== 0;
  projectsEl.innerHTML = filtered.map(p => `
    <article class="project-card">
      <span class="nog">NOG: ${esc(p.nog || "No indicado")}</span>
      <h3>${esc(p.nombre)}</h3>
      <p class="meta"><strong>Entidad:</strong> ${esc(p.entidad || "No indicada")}</p>
      <p class="meta"><strong>Ubicación:</strong> ${esc(p.ubicacion || "No indicada")}</p>
      <p class="meta"><strong>Estado:</strong> ${esc(p.estado || "No indicado")}</p>
      <div class="card-bottom"><button class="view-btn" data-id="${esc(p.id)}">Consultar expediente</button></div>
    </article>`).join("");
  projectsEl.querySelectorAll("button[data-id]").forEach(b => b.addEventListener("click", () => showProject(b.dataset.id)));
}
function showProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  const videos = (p.videos || []).map(v => {
    const id = videoId(v.url);
    return `<div class="video-item"><h4>${esc(v.titulo || "Evidencia audiovisual")}</h4>
      ${id ? `<iframe class="video-frame" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}" title="${esc(v.titulo || "Video del proyecto")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` : `<div class="no-video">No hay un enlace de YouTube válido para este video.</div>`}
      ${v.fecha ? `<p class="meta">Fecha de grabación: ${esc(v.fecha)}</p>` : ""}</div>`;
  }).join("");
  dialogContent.innerHTML = `
    <h2 class="dialog-title">${esc(p.nombre)}</h2>
    <div class="detail-grid">
      <div class="detail"><small>NOG</small>${esc(p.nog || "No indicado")}</div>
      <div class="detail"><small>Entidad</small>${esc(p.entidad || "No indicada")}</div>
      <div class="detail"><small>Ubicación</small>${esc(p.ubicacion || "No indicada")}</div>
      <div class="detail"><small>Estado</small>${esc(p.estado || "No indicado")}</div>
      <div class="detail"><small>Avance físico reportado</small>${esc(p.avance || "No indicado")}</div>
      <div class="detail"><small>Última actualización</small>${esc(p.actualizacion || "No indicada")}</div>
    </div>
    ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}
    <h3>Registro de evidencia audiovisual</h3>
    <div class="video-list">${videos || '<div class="no-video">Este expediente todavía no tiene videos publicados.</div>'}</div>
    ${p.documento ? `<p class="meta">Documento relacionado: <a href="${esc(p.documento)}" target="_blank" rel="noopener">Consultar documento</a></p>` : ""}
  `;
  dialog.showModal();
}
document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
searchEl.addEventListener("input", render);
document.getElementById("clear").addEventListener("click", () => { searchEl.value = ""; render(); searchEl.focus(); });

fetch("data/projects.json")
  .then(r => { if (!r.ok) throw new Error("No se pudo cargar el catálogo"); return r.json(); })
  .then(data => { projects = data; render(); })
  .catch(() => {
    countEl.textContent = "No fue posible cargar el catálogo de proyectos.";
    emptyEl.hidden = false;
    emptyEl.textContent = "Verifique que el archivo data/projects.json esté publicado junto con el sitio.";
  });
