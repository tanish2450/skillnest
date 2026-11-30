/* =========================================================
   charts.js – very small SVG chart helpers (no libraries)
   - Charts.bars(el, data)   horizontal bar chart
   - Charts.columns(el, data) vertical column chart
   - Charts.donut(el, parts, centerLabel)
   ========================================================= */

const Charts = (function () {
  const esc = s => UI.escapeHtml(s);

  // Horizontal bars – good for "skill name : percentage"
  // data: [{ label, value }], options: { max, suffix, color }
  function bars(el, data, options = {}) {
    const max = options.max || Math.max(1, ...data.map(d => d.value));
    const suffix = options.suffix ?? "%";
    const rowH = 30, labelW = 120, width = 520, barW = width - labelW - 50;
    const height = data.length * rowH;
    const rows = data.map((d, i) => {
      const y = i * rowH;
      const w = Math.max(2, (d.value / max) * barW);
      return `
        <text x="0" y="${y + 19}" class="bar-label">${esc(d.label.length > 16 ? d.label.slice(0, 15) + "…" : d.label)}</text>
        <rect x="${labelW}" y="${y + 7}" width="${barW}" height="14" rx="7" fill="#e7eaf2"/>
        <rect x="${labelW}" y="${y + 7}" width="${w}" height="14" rx="7" fill="${d.color || options.color || "#3451b2"}"/>
        <text x="${labelW + barW + 8}" y="${y + 19}">${d.value}${suffix}</text>`;
    }).join("");
    el.innerHTML = `<div class="chart"><svg viewBox="0 0 ${width} ${height}" role="img"
      aria-label="${esc(options.ariaLabel || "Bar chart")}">${rows}</svg></div>`;
  }

  // Vertical columns – good for counts (e.g. times borrowed)
  function columns(el, data, options = {}) {
    const max = Math.max(1, ...data.map(d => d.value));
    const width = 520, height = 200, bottom = 36, colGap = 14;
    const colW = Math.min(56, (width - colGap * (data.length + 1)) / Math.max(1, data.length));
    const cols = data.map((d, i) => {
      const h = (d.value / max) * (height - bottom - 20);
      const x = colGap + i * (colW + colGap);
      const y = height - bottom - h;
      const label = d.label.length > 10 ? d.label.slice(0, 9) + "…" : d.label;
      return `
        <rect x="${x}" y="${y}" width="${colW}" height="${h}" rx="5" fill="${options.color || "#3451b2"}"/>
        <text x="${x + colW / 2}" y="${y - 6}" text-anchor="middle" class="bar-label">${d.value}</text>
        <text x="${x + colW / 2}" y="${height - bottom + 16}" text-anchor="middle">${esc(label)}</text>`;
    }).join("");
    el.innerHTML = `<div class="chart"><svg viewBox="0 0 ${width} ${height}" role="img"
      aria-label="${esc(options.ariaLabel || "Column chart")}">
      <line x1="0" y1="${height - bottom}" x2="${width}" y2="${height - bottom}" stroke="#e2e6ef"/>${cols}</svg></div>`;
  }

  // Donut – parts: [{ label, value, color }]
  function donut(el, parts, centerLabel = "") {
    const total = parts.reduce((t, p) => t + p.value, 0);
    const r = 40, c = 2 * Math.PI * r;
    let offset = 0;
    const arcs = total === 0
      ? `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#e7eaf2" stroke-width="14"/>`
      : parts.map(p => {
          const len = (p.value / total) * c;
          const arc = `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${p.color}" stroke-width="14"
            stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 50 50)"/>`;
          offset += len;
          return arc;
        }).join("");
    const legend = parts.map(p => `<span style="--c:${p.color}">${esc(p.label)}: <strong>${p.value}</strong></span>`).join("");
    el.innerHTML = `<div class="donut-wrap">
      <div class="chart"><svg viewBox="0 0 100 100" role="img" aria-label="${esc(parts.map(p => p.label + " " + p.value).join(", "))}">
        ${arcs}<text x="50" y="55" text-anchor="middle" style="font-size:15px;font-weight:700;fill:#1c2433">${esc(centerLabel)}</text></svg></div>
      <div class="legend" style="flex-direction:column;gap:6px">${legend}</div></div>`;
  }

  return { bars, columns, donut };
})();
