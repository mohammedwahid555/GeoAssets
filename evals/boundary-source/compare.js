// Compares candidate KSA boundary sources (study evidence for DEC-ENG-03; not product code).
// Usage: node compare.js <ne.geojson> <geoboundaries.geojson> <nominatim-osm.json>
const fs = require('fs');
const [ne, gb, osm] = process.argv.slice(2).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const polysOf = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;           // -> array of polygons (each: array of rings)
const src = {
  'Natural Earth 10m': polysOf(ne.features.find(f => f.properties.ISO_A3 === 'SAU' || f.properties.ADM0_A3 === 'SAU').geometry),
  'geoBoundaries gbOpen': polysOf(gb.features[0].geometry),
  'OSM relation 307584 (Nominatim)': polysOf(osm[0].geojson),
};
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const inside = (polys, x, y) => polys.some(p => inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h)));
const verts = polys => polys.reduce((s, p) => s + p.reduce((a, r) => a + r.length, 0), 0);
const km2 = polys => { let A = 0; for (const p of polys) p.forEach((r, k) => { let a = 0; for (let i = 0; i < r.length - 1; i++) { const [x1, y1] = r[i], [x2, y2] = r[i + 1]; a += (x2 - x1) * (y2 + y1) / 2 * Math.cos((y1 + y2) / 2 * Math.PI / 180) * 111.32 * 110.57 * -1; } A += (k ? -1 : 1) * Math.abs(a); }); return A; };
const names = Object.keys(src);
console.log('source | polygons | vertices | approx area km²');
for (const n of names) console.log(`${n} | ${src[n].length} | ${verts(src[n])} | ${Math.round(km2(src[n]))}`);
// Known places: inside KSA (coastal/border towns) and just outside (neighbouring cities)
const IN = { 'Riyadh': [46.68, 24.71], 'Jeddah Corniche': [39.12, 21.58], 'Dammam': [50.10, 26.43], 'Al Khobar': [50.20, 26.28], 'Jubail': [49.66, 27.01], 'Yanbu': [38.06, 24.09], 'Jazan': [42.55, 16.89], 'Duba': [35.70, 27.35], 'Haql': [34.94, 29.28], 'Al Wajh': [36.45, 26.24], 'Arar': [41.02, 30.97], 'Rafha': [43.50, 29.62], 'Najran': [44.13, 17.49], 'Sharurah': [47.11, 17.47], 'Khafji': [48.49, 28.42], 'Al Bahah': [41.47, 20.01], 'Madinah': [39.61, 24.47], 'Makkah': [39.83, 21.42], 'Tabuk': [36.57, 28.38], 'Abha': [42.51, 18.22] };
const OUT = { 'Manama': [50.58, 26.23], 'Kuwait City': [47.98, 29.37], 'Aqaba': [35.00, 29.53], 'Eilat': [34.95, 29.56], 'Dubai': [55.27, 25.20], 'Sanaa': [44.21, 15.35], 'Doha': [51.53, 25.29], 'Amman': [35.93, 31.95], 'Baghdad': [44.36, 33.31], 'Sharm el-Sheikh': [34.33, 27.91], 'Red Sea mid-point': [37.0, 20.0], 'Gulf mid-point': [51.0, 27.5] };
let bad = {}; names.forEach(n => bad[n] = []);
for (const [set, expect] of [[IN, true], [OUT, false]]) for (const [k, [x, y]] of Object.entries(set)) for (const n of names) if (inside(src[n], x, y) !== expect) bad[n].push(`${k} (${expect ? 'should be inside' : 'should be outside'})`);
console.log('\nKnown-place checks (' + Object.keys(IN).length + ' inside, ' + Object.keys(OUT).length + ' outside):');
for (const n of names) console.log(`${n}: ${bad[n].length ? 'WRONG -> ' + bad[n].join('; ') : 'all correct'}`);
// Disagreement: grid points (0.02° ≈ 2 km) where sources disagree with each other
const step = 0.25, dis = {}; for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) dis[a + '-' + b] = 0;
let total = 0;
for (let y = 15.5; y <= 33; y += step) for (let x = 34; x <= 56; x += step) { const v = names.map(n => inside(src[n], x, y)); if (!v.some(Boolean)) continue; total++; for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) if (v[a] !== v[b]) dis[a + '-' + b]++; }
console.log(`\nPairwise disagreement on a ${step}° grid (≈ ${(step * 111).toFixed(1)} km cells; ${total} cells inside at least one source):`);
for (const k of Object.keys(dis)) { const [a, b] = k.split('-'); console.log(`${names[a]} vs ${names[b]}: ${dis[k]} cells ≈ ${Math.round(dis[k] * step * step * 111.32 * 110.57 * Math.cos(24 * Math.PI / 180))} km² differ`); }
