"use client";

type PersonalRatingSliderProps = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  id?: string;
};

export function PersonalRatingSlider({
  value,
  onChange,
  disabled = false,
  id,
}: PersonalRatingSliderProps) {
  return (
    <section className="space-y-2">
      <section className="flex items-center justify-between text-xs font-medium opacity-80">
        <span>1 — Low</span>
        <span className="badge badge-primary">{value}/10</span>
        <span>10 — Amazing</span>
      </section>
      <input
        id={id}
        type="range"
        min={1}
        max={10}
        step={1}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range range-primary range-sm w-full"
        aria-label="Personal rating from 1 to 10"
      />
    </section>
  );
}
