
const projectsEl = document.getElementById("projects");
const searchEl = document.getElementById("search");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("empty");
const dialog = document.getElementById("project-dialog");
const dialogContent = document.getElementById("dialog-content");

let projects = [];

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[c]));
}

function safeUrl(value = "") {
  try {
    const u = new URL(value);
    return ["https:", "http:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
}

function videoId(url = "") {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be"))
      return u.pathname.slice(1).split("/")[0];

    if (u.hostname.includes("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const parts = u.pathname.split("/");
      if (["embed", "shorts"].includes(parts[1])) return parts[2];
    }
  } catch (e) {}
  return "";
}

// Compatible con las dos estructuras de expedientes
function getVideos(p) {
  const exp = p.expediente || {};
  return exp.videos?.length ? exp.videos : (p.videos || []);
}

function getTransmission(p) {
  return p.expediente?.transmision || p.transmision || {
    estado: "inactivo",
    plataforma: "YouTube",
    url_en_vivo: ""
  };
}

function getBitacora(p) {
  return p.expediente?.bitacora || p.bitacora || [];
}

function render() {
  const q = searchEl.value.trim().toLocaleLowerCase("es");

  const filtered = projects.filter(p => [
    p.nog, p.snip, p.nombre, p.entidad,
    p.ubicacion, p.estado, p.contratista, p.contrato
  ].join(" ").toLocaleLowerCase("es").includes(q));

  countEl.textContent =
    `${filtered.length} ${filtered.length === 1 ?
    "expediente encontrado" : "expedientes encontrados"}`;

  emptyEl.hidden = filtered.length !== 0;

  projectsEl.innerHTML = filtered.map(p => `
    <article class="project-card">
      <span class="nog">NOG: ${esc(p.nog || "No indicado")}</span>
      <h3>${esc(p.nombre)}</h3>
      <p class="meta"><strong>Entidad:</strong> ${esc(p.entidad || "No indicada")}</p>
      <p class="meta"><strong>Ubicación:</strong> ${esc(p.ubicacion || "No indicada")}</p>
      <p class="meta"><strong>Estado:</strong> ${esc(p.estado || "No indicado")}</p>
      <div class="card-bottom">
        <button class="view-btn" data-id="${esc(p.id)}">
          Consultar expediente
        </button>
      </div>
    </article>
  `).join("");

  projectsEl.querySelectorAll("button[data-id]").forEach(b => {
    b.addEventListener("click", () => showProject(b.dataset.id));
  });
}

function showProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;

  const videos = getVideos(p);
  const bitacora = getBitacora(p);
  const transmision = getTransmission(p);

  const videoHTML = videos.map(v => {
    const vid = videoId(v.url);
    const link = safeUrl(v.url);

    return `
      <div class="video-item">
        <h4>${esc(v.titulo || "Evidencia audiovisual")}</h4>
        <p class="meta">
          Fecha: ${esc(v.fecha || "No indicada")}
          · Tipo: ${esc(v.tipo || v.plataforma || "Video")}
        </p>

        ${vid ? `
          <iframe class="video-frame"
            src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}"
            title="${esc(v.titulo || "Video del proyecto")}"
            loading="lazy"
            allowfullscreen>
          </iframe>
        ` : `
          <div class="no-video">
            No hay un enlace de YouTube válido para este video.
          </div>
        `}

        ${link ? `
          <p><a href="${esc(link)}" target="_blank" rel="noopener">
            Abrir video original
          </a></p>
        ` : ""}
      </div>
    `;
  }).join("");

  const bitacoraHTML = bitacora.map(b => `
    <div class="video-item">
      <h4>${esc(b.tipo || "Registro")}</h4>
      <p class="meta">${esc(b.fecha || "Fecha no indicada")}</p>
      <p>${esc(b.descripcion || "")}</p>
    </div>
  `).join("");

  const liveURL = safeUrl(transmision.url_en_vivo);
  const liveActive = String(transmision.estado).toLowerCase() === "activo";

  dialogContent.innerHTML = `
    <h2 class="dialog-title">${esc(p.nombre)}</h2>

    <h3>1. Información general del proyecto</h3>

    <div class="detail-grid">
      <div class="detail"><small>NOG</small>${esc(p.nog || "No indicado")}</div>
      <div class="detail"><small>SNIP</small>${esc(p.snip || "No indicado")}</div>
      <div class="detail"><small>Entidad</small>${esc(p.entidad || "No indicada")}</div>
      <div class="detail"><small>Ubicación</small>${esc(p.ubicacion || "No indicada")}</div>
      <div class="detail"><small>Estado</small>${esc(p.estado || "No indicado")}</div>
      <div class="detail"><small>Avance físico</small>${esc(p.avance || "No indicado")}</div>
      <div class="detail"><small>Última actualización</small>${esc(p.actualizacion || "No indicada")}</div>
    </div>

    <h3>2. Información contractual</h3>

    <div class="detail-grid">
      <div class="detail"><small>Contratista</small>${esc(p.contratista || "No indicado")}</div>
      <div class="detail"><small>Número de contrato</small>${esc(p.contrato || "No indicado")}</div>
      <div class="detail"><small>Fecha de contrato</small>${esc(p.fecha_contrato || "No indicada")}</div>
    </div>

    ${p.descripcion ? `<h3>Descripción</h3><p>${esc(p.descripcion)}</p>` : ""}

    <h3>3. Expediente audiovisual</h3>
    <div class="video-list">
      ${videoHTML || '<div class="no-video">Todavía no existen videos registrados.</div>'}
    </div>

    <h3>4. Bitácora del expediente</h3>
    <div class="video-list">
      ${bitacoraHTML || '<div class="no-video">Todavía no existen registros en la bitácora.</div>'}
    </div>

    <h3>5. Transmisión en vivo</h3>
    <div class="video-item">
      <p><strong>Plataforma:</strong> ${esc(transmision.plataforma || "YouTube")}</p>
      <p><strong>Estado:</strong> ${liveActive ? "ACTIVA" : "INACTIVA"}</p>
      ${liveActive && liveURL ? `
        <p><a href="${esc(liveURL)}" target="_blank" rel="noopener">
          Ver transmisión en vivo
        </a></p>
      ` : '<p class="meta">No hay transmisión en vivo disponible.</p>'}
    </div>

    ${p.documento && safeUrl(p.documento) ? `
      <h3>6. Documentación relacionada</h3>
      <a href="${esc(safeUrl(p.documento))}" target="_blank" rel="noopener">
        Consultar documento
      </a>
    ` : ""}
  `;

  dialog.showModal();
}

document.getElementById("close-dialog")
  .addEventListener("click", () => dialog.close());

dialog.addEventListener("click", e => {
  if (e.target === dialog) dialog.close();
});

searchEl.addEventListener("input", render);

document.getElementById("clear").addEventListener("click", () => {
  searchEl.value = "";
  render();
  searchEl.focus();
});

// Busca el catálogo en varias ubicaciones posibles
async function loadProjects() {
  const paths = [
    "data/proyectos.json",
    "proyectos.json",
    "data/projects.json"
  ];

  for (const path of paths) {
    try {
      const response = await fetch(path);
      if (!response.ok) continue;

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("El catálogo debe ser una lista de proyectos.");
      }

      projects = data;
      render();
      return;
    } catch (error) {
      console.warn("No se pudo cargar:", path, error);
    }
  }

  countEl.textContent = "No fue posible cargar el catálogo.";
  emptyEl.hidden = false;
  emptyEl.textContent =
    "Verifique el nombre y la ubicación de proyectos.json.";
}

loadProjects();
