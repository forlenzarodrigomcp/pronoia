// Marcas gráficas del sistema de diseño «Austral»: iconos de trazo fino, marca de PRONOIA y graticula polar.
// Módulo sin dependencias: lo usan la navegación (riel y portada) y la capa de diseño (barra móvil).
const icon = path => '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const ICONS = {
  inicio: icon('M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z'),
  actividades: icon('M7 3.5h7l4.5 4.5v12.5h-11.5zM14 3.5V8h4.5M10 12.5h5.5M10 16h5.5'),
  editorial: icon('M4.5 19.5h4l10-10-4-4-10 10zM13 7.5l4 4'),
  cuaderno: icon('M4.5 5.5h15v10.5h-9l-4.5 3.5v-3.5h-1.5zM9 10.5h6'),
  buscar: icon('M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l4.5 4.5'),
  manual: icon('M5 4.5h9.5a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3zM5 16.5a3 3 0 0 1 3-3h9.5')
};


// Marca: un globo con su meridiano y un punto en el extremo austral.
export const BRAND_MARK = '<svg class="ds-mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 16h27M16 2.5c-4.6 3.9-6.6 8.4-6.6 13.5s2 9.6 6.6 13.5M16 2.5c4.6 3.9 6.6 8.4 6.6 13.5s-2 9.6-6.6 13.5M5 8.5h22M5 23.5h22" fill="none" stroke="currentColor" stroke-width=".9" opacity=".5"/><circle cx="19.2" cy="25.4" r="2.6" fill="var(--ds-signal)"/></svg>';

// Graticula polar decorativa de la portada: Tierra del Fuego como punto, cerca del polo.
export function polarGraticule() {
  const c = 300, rings = [52, 104, 156, 208, 260, 312, 364];
  let g = rings.map(r => '<circle cx="' + c + '" cy="' + c + '" r="' + r + '"/>').join('');
  for (let a = 0; a < 180; a += 15) {
    const rad = a * Math.PI / 180, dx = Math.round(Math.cos(rad) * 380), dy = Math.round(Math.sin(rad) * 380);
    g += '<line x1="' + (c - dx) + '" y1="' + (c - dy) + '" x2="' + (c + dx) + '" y2="' + (c + dy) + '"/>';
  }
  return '<svg class="ds-polar" viewBox="0 0 600 600" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1">' + g +
    '</g><circle class="ds-polar-ring" cx="' + (c - 118) + '" cy="' + (c + 92) + '" r="16"/><circle class="ds-polar-dot" cx="' + (c - 118) + '" cy="' + (c + 92) + '" r="5"/>' +
    '<text x="' + (c - 92) + '" y="' + (c + 96) + '">54°48′S · 68°18′O</text></svg>';
}

