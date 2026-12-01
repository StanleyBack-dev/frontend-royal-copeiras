import Input from "@/components/atoms/Input";
import { cn } from "@/design-system";
import { periodPresetOptions, type PeriodPreset } from "../model/period";

interface PeriodFilterProps {
  preset: PeriodPreset;
  onPresetChange: (preset: PeriodPreset) => void;
  customStartDate: string;
  customEndDate: string;
  onCustomStartDateChange: (value: string) => void;
  onCustomEndDateChange: (value: string) => void;
}

/** The period of the whole page; on phones the options scroll sideways. */
export default function PeriodFilter({
  preset,
  onPresetChange,
  customStartDate,
  customEndDate,
  onCustomStartDateChange,
  onCustomEndDateChange,
}: PeriodFilterProps) {
  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Período"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1"
      >
        {periodPresetOptions.map((option) => {
          const selected = preset === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onPresetChange(option.value)}
              className={cn(
                "min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold transition-colors sm:min-h-9",
                selected
                  ? "border-brand bg-brand text-brand-fg"
                  : "border-border-strong bg-surface text-fg hover:border-brand",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {preset === "custom" ? (
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <Input
            type="date"
            label="De"
            value={customStartDate}
            max={customEndDate || undefined}
            onChange={(event) => onCustomStartDateChange(event.target.value)}
          />
          <Input
            type="date"
            label="Até"
            value={customEndDate}
            min={customStartDate || undefined}
            onChange={(event) => onCustomEndDateChange(event.target.value)}
          />
        </div>
      ) : null}
    </div>
  );
}
