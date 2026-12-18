import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'docs', 'manifest.json');
const OUT_PATH = path.join(ROOT, 'docs', 'polylines.json');
const OVERPASS_URLS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ptKey = (p) => `${p[0].toFixed(6)},${p[1].toFixed(6)}`;
const approxKm = (a, b) => Math.hypot((b[0] - a[0]) * 111.3, (b[1] - a[1]) * 109.5);

function extractRouteDirections(mdText) {
  const fm = mdText.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || '';
  const id = fm.match(/^id:\s*["']?([^"'\r\n]+)["']?/m)?.[1]?.trim();
  const directions = {};
  const dirRegex = /^  (outbound|inbound|loop):\s*\r?\n([\s\S]*?)(?=^  [a-zA-Z]|^[a-zA-Z]|\Z)/gm;
  let m;
  while ((m = dirRegex.exec(fm + '\n'))) {
    const dirKey = m[1];
    const block = m[2];
    const relMatch = block.match(/^\s+osmRelationId:\s*(\d+)/m);
    const osmRelationId = relMatch ? Number(relMatch[1]) : null;
    const anchors = [];
    let inAnchors = false;
    for (const line of block.split(/\r?\n/)) {
      if (/^\s+(routingAnchors|waypoints):\s*$/.test(line)) { inAnchors = true; continue; }
      if (/^\s+[a-zA-Z]/.test(line)) { inAnchors = false; continue; }
      if (inAnchors) {
        const pm = line.match(/-\s*\[\s*([-0-9.]+)\s*,\s*([-0-9.]+)/);
        if (pm) anchors.push([Number(pm[1]), Number(pm[2])]);
      }
    }
    if (osmRelationId || anchors.length >= 2) {
      directions[dirKey] = { osmRelationId, anchors };
    }
  }
  return { id, directions };
}

function perpDistDeg(pt, a, b) {
  const dx = b[1] - a[1];
  const dy = b[0] - a[0];
  if (dx === 0 && dy === 0) return Math.hypot(pt[0] - a[0], pt[1] - a[1]);
  const t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dy + (pt[1] - a[1]) * dx) / (dx * dx + dy * dy)));
  return Math.hypot(pt[0] - (a[0] + t * dy), pt[1] - (a[1] + t * dx));
}

function simplify(pts, tolDeg = 0.00008) {
  if (pts.length <= 2) return pts;
  let maxD = 0;
  let idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = perpDistDeg(pts[i], pts[0], pts[pts.length - 1]);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD > tolDeg) {
    const left = simplify(pts.slice(0, idx + 1), tolDeg);
    const right = simplify(pts.slice(idx), tolDeg);
    return [...left.slice(0, -1), ...right];
  }
  return [pts[0], pts[pts.length - 1]];
}

const roundPts = (pts) => pts.map(([lat, lng]) => [Number(lat.toFixed(5)), Number(lng.toFixed(5))]);

function chainWays(ways) {
  if (!ways.length) return [];
  const unused = ways.map((w) => w.slice());
  const deg = new Map();
  for (const w of unused) {
    deg.set(ptKey(w[0]), (deg.get(ptKey(w[0])) || 0) + 1);
    deg.set(ptKey(w[w.length - 1]), (deg.get(ptKey(w[w.length - 1])) || 0) + 1);
  }
  let startIdx = 0;
  let flip = false;
  for (let i = 0; i < unused.length; i++) {
    if (deg.get(ptKey(unused[i][0])) === 1) { startIdx = i; break; }
    if (deg.get(ptKey(unused[i][unused[i].length - 1])) === 1) { startIdx = i; flip = true; break; }
  }
  let chain = unused.splice(startIdx, 1)[0];
  if (flip) chain.reverse();

  while (unused.length) {
    const tail = chain[chain.length - 1];
    const head = chain[0];
    let matched = false;
    for (let i = 0; i < unused.length; i++) {
      const w = unused[i];
      if (ptKey(w[0]) === ptKey(tail)) { unused.splice(i, 1); chain.push(...w.slice(1)); matched = true; break; }
      if (ptKey(w[w.length - 1]) === ptKey(tail)) { unused.splice(i, 1); chain.push(...w.slice(0, -1).reverse()); matched = true; break; }
      if (ptKey(w[w.length - 1]) === ptKey(head)) { unused.splice(i, 1); chain = [...w.slice(0, -1), ...chain]; matched = true; break; }
      if (ptKey(w[0]) === ptKey(head)) { unused.splice(i, 1); chain = [...w.slice(1).reverse(), ...chain]; matched = true; break; }
    }
    if (matched) continue;

    let best = { idx: 0, atHead: false, rev: false, dist: Infinity };
    for (let i = 0; i < unused.length; i++) {
      const w = unused[i];
      const opts = [
        { atHead: false, rev: false, dist: approxKm(tail, w[0]) },
        { atHead: false, rev: true, dist: approxKm(tail, w[w.length - 1]) },
        { atHead: true, rev: true, dist: approxKm(head, w[0]) },
        { atHead: true, rev: false, dist: approxKm(head, w[w.length - 1]) },
      ];
      for (const o of opts) {
        if (o.dist < best.dist) best = { idx: i, ...o };
      }
    }
    const nextW = unused.splice(best.idx, 1)[0];
    if (best.rev) nextW.reverse();
    chain = best.atHead ? [...nextW, ...chain] : [...chain, ...nextW];
  }
  return chain;
}

async function fetchOsmRelationFull(relId, anchors = []) {
  const url = `https://api.openstreetmap.org/api/0.6/relation/${relId}/full.json`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'SakaySaCebu/0.1', Accept: 'application/json' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`OSM API HTTP ${res.status}`);
  const data = await res.json();
  const nodes = new Map();
  const wayMap = new Map();
  let rel = null;
  for (const el of data.elements || []) {
    if (el.type === 'node') nodes.set(el.id, [el.lat, el.lon]);
    else if (el.type === 'way') wayMap.set(el.id, el.nodes || []);
    else if (el.type === 'relation' && el.id === relId) rel = el;
  }
  const roadWayIds = (rel?.members || [])
    .filter((m) => m.type === 'way' && !/platform|stop/i.test(m.role || ''))
    .map((m) => m.ref);
  const ways = roadWayIds
    .map((id) => (wayMap.get(id) || []).map((nid) => nodes.get(nid)).filter(Boolean))
    .filter((pts) => pts.length >= 2);
  let chained = chainWays(ways);
  if (chained.length < 2) throw new Error(`OSM API returned <2 points for relation ${relId}`);
  if (anchors.length >= 2 && approxKm(chained[chained.length - 1], anchors[0]) < approxKm(chained[0], anchors[0])) {
    chained = chained.reverse();
  }
  const compact = roundPts(simplify(chained, 0.00008));
  let km = 0;
  for (let i = 1; i < compact.length; i++) km += approxKm(compact[i - 1], compact[i]);
  return { path: compact, km: km.toFixed(1), via: 'osm-api' };
}

async function fetchOverpassRelation(relId, anchors = []) {
  try {
    return await fetchOsmRelationFull(relId, anchors);
  } catch (e) {
    // Fall back to Overpass mirrors if OSM main API fails
  }
  const query = `[out:json][timeout:25]; relation(${relId}); way(r); out geom;`;
  let lastErr;
  for (let i = 0; i < OVERPASS_URLS.length; i++) {
    const url = OVERPASS_URLS[i];
    if (i > 0) await sleep(300);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'SakaySaCebu/0.1' },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(8000),
      });
      const text = await res.text();
      if (!res.ok || !text.trim().startsWith('{')) {
        throw new Error(`${url} HTTP ${res.status}`);
      }
      const data = JSON.parse(text);
      const ways = (data.elements || [])
        .filter((e) => e.type === 'way' && Array.isArray(e.geometry) && e.geometry.length >= 2)
        .map((e) => e.geometry.map((g) => [g.lat, g.lon]));
      const chained = chainWays(ways);
      if (chained.length < 2) throw new Error(`Overpass returned <2 points for relation ${relId}`);
      const compact = roundPts(simplify(chained, 0.00008));
      let km = 0;
      for (let i = 1; i < compact.length; i++) km += approxKm(compact[i - 1], compact[i]);
      return { path: compact, km: km.toFixed(1), via: url.includes('kumi') ? 'overpass-kumi' : 'overpass' };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error(`Overpass failed for relation ${relId}`);
}

async function fetchOsrm(waypoints) {
  const coordStr = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`;
  const res = await fetch(url, { headers: { 'User-Agent': 'SakaySaCebu/0.1' } });
  if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
  const data = await res.json();
  if (data.code !== 'Ok' || !data.routes?.[0]) throw new Error(`OSRM error: ${data.code}`);
  return data.routes[0];
}

async function snapWaypoints(anchors, label) {
  let active = anchors;
  let route = await fetchOsrm(active);

  if (active.length > 3) {
    const kept = [active[0]];
    for (let i = 1; i < active.length - 1; i++) {
      const legIn = route.legs[i - 1]?.distance / 1000 || 0;
      const legOut = route.legs[i]?.distance / 1000 || 0;
      const strIn = Math.max(approxKm(active[i - 1], active[i]), 0.15);
      const strOut = Math.max(approxKm(active[i], active[i + 1]), 0.15);
      if (legIn / strIn <= 1.65 && legOut / strOut <= 1.65) kept.push(active[i]);
    }
    kept.push(active[active.length - 1]);
    if (kept.length < active.length) {
      await sleep(250);
      active = kept;
      route = await fetchOsrm(active);
    }
  }

  const roadDist = route.distance / 1000;
  let directDist = 0;
  for (let i = 1; i < active.length; i++) directDist += approxKm(active[i - 1], active[i]);
  if (directDist > 0 && roadDist / directDist > 1.6) {
    console.warn(`⚠ ${label}: OSRM detour ratio ${(roadDist / directDist).toFixed(2)}x (${roadDist.toFixed(1)} vs ${directDist.toFixed(1)} km)`);
  }

  const rawLatLng = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const compact = roundPts(simplify(rawLatLng, 0.00008));
  return { path: compact, km: roadDist.toFixed(1), usedWps: active.length };
}

async function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const output = {};
  let overpassFallbacks = 0;

  for (const relPath of manifest.routes || []) {
    const md = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const { id, directions } = extractRouteDirections(md);
    if (!id) continue;
    output[id] = {};
    for (const [dirKey, dir] of Object.entries(directions)) {
      const label = `${id} [${dirKey}]`;
      if (dir.osmRelationId) {
        try {
          const osm = await fetchOverpassRelation(dir.osmRelationId, dir.anchors);
          output[id][dirKey] = osm.path;
          console.log(`✓ ${label}: ${osm.via} rel ${dir.osmRelationId} -> ${osm.path.length} pts (${osm.km} km)`);
          await sleep(300);
          continue;
        } catch (err) {
          overpassFallbacks++;
          console.warn(`⚠ ${label}: Overpass rel ${dir.osmRelationId} failed (${err.message}), falling back to OSRM`);
        }
      }
      if (dir.anchors.length < 2) {
        console.warn(`⚠ ${label}: skipped (<2 routingAnchors)`);
        continue;
      }
      const snapped = await snapWaypoints(dir.anchors, label);
      output[id][dirKey] = snapped.path;
      console.log(`✓ ${label}: OSRM ${dir.anchors.length}→${snapped.usedWps} anchors -> ${snapped.path.length} pts (${snapped.km} km)`);
      await sleep(250);
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(output), 'utf8');
  const kb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
  console.log(`\nSaved ${OUT_PATH} (${kb} KB, Overpass fallbacks: ${overpassFallbacks})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
