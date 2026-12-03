# Repositorio Público de Evidencia Audiovisual

Sitio estático para consulta pública de evidencia audiovisual del avance físico de proyectos de inversión pública.

## Estructura
- `index.html`: página principal.
- `styles.css`: diseño.
- `app.js`: búsqueda y visualización de expedientes.
- `data/projects.json`: catálogo de proyectos. Aquí se agregan y actualizan los expedientes.

## Agregar un proyecto
1. Abra `data/projects.json` con un editor de texto.
2. Copie el objeto de ejemplo y péguelo como un nuevo elemento de la lista, separado por una coma.
3. Sustituya los datos de ejemplo por datos verificados.
4. Para cada video, use un enlace público de YouTube, preferiblemente con visibilidad **No listado**. No use videos privados.
5. Guarde el archivo y vuelva a publicar el sitio.

Los videos se reproducen dentro de la página. El sitio no almacena los archivos de video; YouTube los aloja. Cualquier persona que tenga el enlace del repositorio podrá ver los videos no listados.

## Publicación gratuita en Cloudflare Pages
1. Cree una cuenta en Cloudflare.
2. Cree un repositorio en GitHub y cargue todos los archivos de esta carpeta manteniendo la estructura.
3. En Cloudflare, vaya a **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
4. Seleccione el repositorio de GitHub.
5. Configure:
   - Framework preset: **None**
   - Build command: dejar vacío
   - Build output directory: `/` (o la raíz del proyecto, según el asistente)
6. Publique. Cloudflare asignará una dirección `*.pages.dev`.
7. Cada vez que actualice `data/projects.json` en GitHub, Cloudflare volverá a publicar el sitio.

## Recomendaciones de transparencia y seguridad
- Publique únicamente información institucional que deba ser pública.
- No incluya datos personales, rostros de menores, placas, documentos con firmas, teléfonos privados ni información sensible.
- Verifique que el NOG, nombre, ubicación, fecha y porcentaje de avance coincidan con los documentos oficiales.
- El porcentaje de avance debe indicar fecha de corte y fuente; no lo estime a partir del video.
- Mantenga copias originales de los videos y expedientes conforme a las reglas de archivo institucional.
- Antes de publicar, confirme que la entidad tiene autorización para divulgar los videos y que el contenido no compromete seguridad ni privacidad.

## Importante
Esta carpeta es una primera versión funcional de la página pública, no un servicio de administración con usuarios y contraseñas. La actualización inicial se realiza editando `data/projects.json` y publicando los cambios mediante GitHub/Cloudflare Pages.
