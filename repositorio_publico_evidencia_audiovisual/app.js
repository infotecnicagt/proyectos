
const projectsEl = document.getElementById("projects");
const searchEl = document.getElementById("search");
const countEl = document.getElementById("result-count");
const emptyEl = document.getElementById("empty");
const dialog = document.getElementById("project-dialog");
const dialogContent = document.getElementById("dialog-content");

let projects = [];

// Escapa caracteres especiales para proteger el HTML.
function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// Identifica el código de un video de YouTube.
function videoId(url = "") {
  try {
    const u = new URL(url);

    if (u.hostname.includes("youtu.be")) {
      return u.pathname.slice(1).split("/")[0];
    }

    if (u.hostname.includes("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");

      const parts = u.pathname.split("/");
      if (["embed", "shorts"].includes(parts[1])) return parts[2];
    }
  } catch (e) {}

  return "";
}

// Genera el enlace público individual del proyecto con el dominio oficial.
function projectUrl(p) {
  return `https://proyectos.infotecnicagt.org/?nog=${encodeURIComponent(p.nog)}`;
}

// Muestra los proyectos disponibles.
function render() {
  const q = searchEl.value.trim().toLocaleLowerCase("es");

  const filtered = projects.filter(p =>
    [p.nog, p.nombre, p.entidad, p.ubicacion, p.estado]
      .join(" ")
      .toLocaleLowerCase("es")
      .includes(q)
  );

  countEl.textContent =
    `${filtered.length} ${filtered.length === 1
      ? "expediente encontrado"
      : "expedientes encontrados"}`;

  emptyEl.hidden = filtered.length !== 0;

  projectsEl.innerHTML = filtered.map(p => `
    <article class="project-card">
      <span class="nog">NOG: ${esc(p.nog || "No indicado")}</span>

      <h3>${esc(p.nombre)}</h3>

      <p class="meta">
        <strong>Entidad:</strong> ${esc(p.entidad || "No indicada")}
      </p>

      <p class="meta">
        <strong>Ubicación:</strong> ${esc(p.ubicacion || "No indicada")}
      </p>

      <p class="meta">
        <strong>Estado:</strong> ${esc(p.estado || "No indicado")}
      </p>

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

// Abre el expediente individual.
function showProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;

  const expediente = p.expediente || {};

  // Obtiene los videos del proyecto.
  const videosData = expediente.videos || p.videos || [];

  const videos = videosData.map(v => {
    const video = videoId(v.url);

    return `
      <div class="video-item">
        <h4>${esc(v.titulo || "Evidencia audiovisual")}</h4>

        ${video
          ? `<iframe class="video-frame"
              src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(video)}"
              title="${esc(v.titulo || "Video del proyecto")}"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin"
              allowfullscreen></iframe>`
          : `<div class="no-video">
              No hay un enlace de YouTube válido para este video.
            </div>`
        }

        ${v.fecha
          ? `<p class="meta">Fecha de grabación: ${esc(v.fecha)}</p>`
          : ""}
      </div>
    `;
  }).join("");

  // Obtiene la bitácora del proyecto.
  const bitacoraData = expediente.bitacora || p.bitacora || [];

  const bitacora = bitacoraData.map(registro => `
    <div class="detail">
      <small>${esc(registro.fecha || "Sin fecha")}</small>

      <strong>${esc(registro.tipo || "Registro")}</strong>

      <p>${esc(registro.descripcion || "Sin descripción")}</p>

      <p class="meta">
        Usuario: ${esc(registro.usuario || "No indicado")}
      </p>

      ${registro.youtube_url
        ? `<p>
            <a href="${esc(registro.youtube_url)}"
               target="_blank" rel="noopener">
              Consultar video de YouTube
            </a>
          </p>`
        : ""}
    </div>
  `).join("");

  // Genera la dirección pública fija del proyecto.
  const enlace = projectUrl(p);

  dialogContent.innerHTML = `
    <h2 class="dialog-title">${esc(p.nombre)}</h2>

    <div class="detail-grid">
      <div class="detail">
        <small>NOG</small>${esc(p.nog || "No indicado")}
      </div>

      <div class="detail">
        <small>SNIP</small>${esc(p.snip || "No indicado")}
      </div>

      <div class="detail">
        <small>Entidad</small>${esc(p.entidad || "No indicada")}
      </div>

      <div class="detail">
        <small>Ubicación</small>${esc(p.ubicacion || "No indicada")}
      </div>

      <div class="detail">
        <small>Estado</small>${esc(p.estado || "No indicado")}
      </div>

      <div class="detail">
        <small>Avance físico reportado</small>${esc(p.avance || "No indicado")}
      </div>

      <div class="detail">
        <small>Contratista</small>${esc(p.contratista || "No indicado")}
      </div>

      <div class="detail">
        <small>Contrato</small>${esc(p.contrato || "No indicado")}
      </div>

      <div class="detail">
        <small>Fecha de contrato</small>${esc(p.fecha_contrato || "No indicada")}
      </div>

      <div class="detail">
        <small>Convenio</small>${esc(p.numero_convenio || "No indicado")}
      </div>

      <div class="detail">
        <small>Inicio del plazo</small>${esc(p.fecha_inicio_plazo || "No indicado")}
      </div>

      <div class="detail">
        <small>Fin del plazo</small>${esc(p.fecha_fin_plazo || "No indicado")}
      </div>

      <div class="detail">
        <small>Última actualización</small>${esc(p.actualizacion || "No indicada")}
      </div>
    </div>

    ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}

    <h3>Bitácora del proyecto</h3>

    <div class="bitacora-list">
      ${bitacora || '<p class="no-video">No hay registros en la bitácora.</p>'}
    </div>

    <h3>Registro de evidencia audiovisual</h3>

    <div class="video-list">
      ${videos || '<div class="no-video">Este expediente todavía no tiene videos publicados.</div>'}
    </div>

    ${expediente.transmision?.url_en_vivo
      ? `<p>
          <a href="${esc(expediente.transmision.url_en_vivo)}"
             target="_blank" rel="noopener">
            Consultar transmisión en vivo
          </a>
        </p>`
      : ""}

    ${p.documento
      ? `<p class="meta">
          Documento relacionado:
          <a href="${esc(p.documento)}" target="_blank" rel="noopener">
            Consultar documento
          </a>
        </p>`
      : ""}

    ${expediente.archivos_url
      ? `<p class="meta">
          <a href="${esc(expediente.archivos_url)}"
             target="_blank" rel="noopener">
            Consultar archivos del expediente
          </a>
        </p>`
      : ""}

    <div class="public-link">
      <h3>Enlace público de este expediente</h3>

      <input id="project-public-url"
        type="text"
        value="${esc(enlace)}"
        readonly>

      <button type="button" id="copy-project-link">
        Copiar enlace público
      </button>
    </div>
  `;

  // Actualiza la dirección del navegador con el NOG.
  const url = new URL(window.location.href);
  url.searchParams.set("nog", p.nog);
  window.history.replaceState({}, "", url);

  dialog.showModal();

  // Permite copiar y compartir el enlace público.
  document.getElementById("copy-project-link")
    .addEventListener("click", async () => {
      const input = document.getElementById("project-public-url");
      const button = document.getElementById("copy-project-link");

      try {
        await navigator.clipboard.writeText(input.value);
        button.textContent = "Enlace copiado";
      } catch (e) {
        input.select();
        input.setSelectionRange(0, input.value.length);

        const copied = document.execCommand("copy");

        button.textContent = copied
          ? "Enlace copiado"
          : "Copie el enlace manualmente";
      }
    });
}

// Cierra el expediente.
function closeProject() {
  dialog.close();

  const url = new URL(window.location.href);
  url.searchParams.delete("nog");
  window.history.replaceState({}, "", url);
}

document.getElementById("close-dialog")
  .addEventListener("click", closeProject);

dialog.addEventListener("click", e => {
  if (e.target === dialog) closeProject();
});

// Buscador.
searchEl.addEventListener("input", render);

// Limpiar búsqueda.
document.getElementById("clear").addEventListener("click", () => {
  searchEl.value = "";
  render();
  searchEl.focus();
});

// Carga el catálogo y abre automáticamente el expediente solicitado.
fetch("data/projects.json")
  .then(r => {
    if (!r.ok) throw new Error("No se pudo cargar el catálogo");
    return r.json();
  })
  .then(data => {
    projects = data;
    render();

    const params = new URLSearchParams(window.location.search);
    const requestedNog = params.get("nog");

    if (requestedNog) {
      const found = projects.find(
        p => String(p.nog) === requestedNog
      );

      if (found) {
        showProject(found.id);
      } else {
        countEl.textContent = "No se encontró el expediente solicitado.";
      }
    }
  })
  .catch(() => {
    countEl.textContent = "No fue posible cargar el catálogo de proyectos.";
    emptyEl.hidden = false;
    emptyEl.textContent =
      "Verifique que el archivo data/projects.json esté publicado junto con el sitio.";
  });
