const VEHICLE_LABELS = {
  traditional_puj: 'Traditional Jeep',
  multicab: 'Multicab',
  modern_puj: 'Modern PUJ',
  provincial_bus: 'Provincial Bus',
  city_bus: 'City Bus',
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatVehicleLabel(type) {
  return VEHICLE_LABELS[type] || type;
}

export function formatDistance(meters) {
  if (meters == null || Number.isNaN(meters)) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function inlineFormat(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-slate-900">$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px] font-mono">$1</code>');
}

export function formatMarkdown(md) {
  if (!md || !md.trim()) return '<p class="text-xs text-slate-400">No notes yet.</p>';
  const lines = md.trim().split(/\r?\n/);
  const out = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (/^###\s+/.test(line)) {
      closeList();
      out.push(`<h4 class="text-xs font-semibold text-slate-900 mt-3 mb-1">${inlineFormat(line.slice(4))}</h4>`);
    } else if (/^##\s+/.test(line)) {
      closeList();
      out.push(`<h3 class="text-xs font-bold uppercase tracking-wide text-slate-700 mt-3 mb-1">${inlineFormat(line.slice(3))}</h3>`);
    } else if (/^#\s+/.test(line)) {
      closeList();
      out.push(`<h2 class="text-sm font-bold text-slate-900 mt-2 mb-1">${inlineFormat(line.slice(2))}</h2>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) {
        out.push('<ul class="list-disc pl-4 space-y-1 text-xs text-slate-600 my-1.5">');
        inList = true;
      }
      out.push(`<li>${inlineFormat(line.slice(2))}</li>`);
    } else {
      closeList();
      out.push(`<p class="text-xs leading-relaxed text-slate-600 my-1.5">${inlineFormat(line)}</p>`);
    }
  }
  closeList();
  return out.join('');
}
