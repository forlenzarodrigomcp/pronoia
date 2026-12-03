const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const format = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
const cityCodes = { 'Ushuaia': 'ush', 'Río Grande': 'rg', 'Tolhuin': 'tol' };

export function renderStatisticalSeries(html, groups) {
  const start = html.indexOf('<section class="page" id="indicadores">');
  const end = html.indexOf('</section>', start);
  if (start < 0 || end < 0) throw new Error('Falta la sección de indicadores');
  let section = html.slice(start, end);
  const panels = new Map();
  for (const group of groups) {
    for (const series of group.series) {
      const code = cityCodes[series.label] || 'prov';
      const rows = group.periods.map((period, i) =>
        '<tr><th scope="row">' + escape(period) + '</th><td>' +
        (series.values[i] === null ? 'Sin dato numérico' : format.format(series.values[i])) + '</td></tr>'
      ).join('');
      const record = '<details data-territory-record data-series-group="' + escape(group.title) + '" data-series-label="' + escape(series.label) + '"><summary>' + escape(group.title + ' · ' + series.label) +
        '</summary><table><thead><tr><th>Período</th><th>' + escape(series.unit) +
        '</th></tr></thead><tbody>' + rows + '</tbody></table><p>' + escape(group.limits) +
        '</p><p><a href="' + escape(group.url) + '">' + escape(group.source) + '</a></p></details>';
      panels.set(code, (panels.get(code) || '') + record);
    }
  }
  for (const [code, records] of panels) {
    const marker = new RegExp('(<div[^>]*class="territorial-panel"[^>]*data-territory="' + code + '"[^>]*>[\\s\\S]*?<\\/h2><\\/div>)');
    if (!marker.test(section)) throw new Error('Falta el panel de indicadores ' + code);
    section = section.replace(marker, match => match + '<details><summary>Series estadísticas y fuentes</summary>' + records + '</details>');
  }
  return html.slice(0, start) + section + html.slice(end);
}
