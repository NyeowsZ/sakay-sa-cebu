import type { AppConfig, VehicleFilter } from '../types.ts';
import { formatVehicleLabel } from '../utils/format.ts';
import { TERMINOLOGY } from '../config/terminology.ts';

export function countActiveFilters(
  vehicleFilter: VehicleFilter,
  radiusMeters?: number,
  defaultRadius?: number,
  showWalk = false
): number {
  const walkChanged =
    showWalk && radiusMeters !== undefined && defaultRadius !== undefined && radiusMeters !== defaultRadius;
  const vehicleChanged = vehicleFilter !== 'all';
  return (walkChanged ? 1 : 0) + (vehicleChanged ? 1 : 0);
}

interface FiltersButtonProps {
  open: boolean;
  activeCount: number;
  onClick: () => void;
}

export function FiltersButton({ open, activeCount, onClick }: FiltersButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium border transition shrink-0 ${
        open || activeCount > 0
          ? 'border-slate-900 bg-slate-900 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2.5 4h11M4.5 8h7M6.5 12h3" />
      </svg>
      <span>{TERMINOLOGY.actions.filters}</span>
      {activeCount > 0 && (
        <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold bg-white/20 text-white">
          {activeCount}
        </span>
      )}
    </button>
  );
}

interface FiltersPanelProps {
  config: AppConfig;
  vehicleFilter: VehicleFilter;
  radiusMeters?: number;
  activeCount: number;
  showWalk?: boolean;
  onVehicleChange: (vehicleId: VehicleFilter) => void;
  onRadiusChange?: (radius: number) => void;
  onReset: () => void;
}

export function FiltersPanel({
  config,
  vehicleFilter,
  radiusMeters,
  activeCount,
  showWalk = false,
  onVehicleChange,
  onRadiusChange,
  onReset,
}: FiltersPanelProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 space-y-2.5">
      {showWalk && radiusMeters !== undefined && onRadiusChange && (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-500">{TERMINOLOGY.fields.walkRadius}</span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800"
              >
                {TERMINOLOGY.actions.reset}
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {config.walkRadiiMeters.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onRadiusChange(r)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                  radiusMeters === r
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {r}m
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-500">{TERMINOLOGY.fields.rideType}</span>
          {!showWalk && activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800"
            >
              {TERMINOLOGY.actions.reset}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {config.vehicleFilterOrder.map((vid) => (
            <button
              key={vid}
              type="button"
              onClick={() => onVehicleChange(vid)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                vehicleFilter === vid
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              {vid === 'all' ? config.labels.allVehicles : formatVehicleLabel(vid, config, true)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
