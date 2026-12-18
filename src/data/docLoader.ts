import yaml from 'js-yaml';
import type { AppConfig, Hub, Landmark, LatLngTuple, Route, TransitData } from '../types.ts';

interface ManifestDoc {
  hubs?: string[];
  routes?: string[];
}

type PolylinesMap = Record<string, Record<string, LatLngTuple[]>>;

function parseFrontmatterDoc<T extends Record<string, unknown>>(rawText: string, path: string): T & { body: string; sourcePath: string } {
  const match = rawText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter in ${path}`);
  }
  const data = (yaml.load(match[1]) as T | undefined) || ({} as T);
  const body = (match[2] || '').trim();
  return { ...data, body, sourcePath: path };
}

async function fetchDoc<T extends Record<string, unknown>>(path: string): Promise<T & { body: string; sourcePath: string }> {
  const res = await fetch(`./${path}`);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${path} (${res.status})`);
  }
  const text = await res.text();
  return parseFrontmatterDoc<T>(text, path);
}

export async function loadTransitDocs(): Promise<TransitData> {
  const [manifestRes, configRes, polyRes, lmRes] = await Promise.all([
    fetch('./docs/manifest.json'),
    fetch('./docs/config.json'),
    fetch('./docs/polylines.json').catch(() => null),
    fetch('./docs/landmarks.json').catch(() => null),
  ]);
  if (!manifestRes.ok) {
    throw new Error(`Failed to load docs/manifest.json (${manifestRes.status})`);
  }
  if (!configRes.ok) {
    throw new Error(`Failed to load docs/config.json (${configRes.status})`);
  }
  const manifest = (await manifestRes.json()) as ManifestDoc;
  const config = (await configRes.json()) as AppConfig;
  const polylines = polyRes && polyRes.ok ? ((await polyRes.json()) as PolylinesMap) : {};
  const landmarks = lmRes && lmRes.ok ? ((await lmRes.json()) as Landmark[]) : [];

  const [hubs, routes] = await Promise.all([
    Promise.all((manifest.hubs || []).map((p) => fetchDoc<Omit<Hub, 'body' | 'sourcePath'>>(p))),
    Promise.all((manifest.routes || []).map((p) => fetchDoc<Omit<Route, 'body' | 'sourcePath'>>(p))),
  ]);

  for (const route of routes) {
    for (const [dirKey, dir] of Object.entries(route.directions || {})) {
      const snapped = polylines?.[route.id]?.[dirKey];
      const anchors = dir.routingAnchors || dir.waypoints || [];
      dir.path =
        Array.isArray(snapped) && snapped.length >= 2
          ? snapped
          : anchors.map(([lat, lng]): LatLngTuple => [lat, lng]);
    }
  }

  return { hubs, routes, landmarks, config };
}
