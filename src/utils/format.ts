import type { AppConfig } from '../types.ts';

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatVehicleLabel(type: string, config?: AppConfig, short = false): string {
  const entry = config?.vehicles[type];
  if (entry) return short ? entry.shortLabel : entry.label;
  return type.replace(/_/g, ' ');
}

export function formatBoardingMode(mode: string | undefined, config?: AppConfig): string {
  const key = mode || 'highway_hail';
  return config?.boardingModes[key] || key.replace(/_/g, ' ');
}

export function formatDistance(meters: number | null | undefined): string {
  if (meters == null || Number.isNaN(meters)) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export type MarkdownBlock =
  | { type: 'h2' | 'h3' | 'h4' | 'p'; text: string }
  | { type: 'ul'; items: string[] };

export function parseMarkdownBlocks(md?: string): MarkdownBlock[] {
  if (!md || !md.trim()) return [];
  const lines = md.trim().split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'ul', items: listItems });
      listItems = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (/^###\s+/.test(line)) {
      flushList();
      blocks.push({ type: 'h4', text: line.slice(4) });
    } else if (/^##\s+/.test(line)) {
      flushList();
      blocks.push({ type: 'h3', text: line.slice(3) });
    } else if (/^#\s+/.test(line)) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(2) });
    } else if (/^[-*]\s+/.test(line)) {
      listItems.push(line.slice(2));
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  }
  flushList();
  return blocks;
}
