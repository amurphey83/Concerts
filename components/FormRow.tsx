import type { ReactNode } from "react";

type FormRowProps = {
  label: string;
  htmlFor?: string;
  helper?: string;
  children: ReactNode;
  required?: boolean;
};

export const inputClassName =
  "input input-bordered input-primary w-full transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/30";

export const textareaClassName =
  "textarea textarea-bordered textarea-primary w-full transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/30";

export function FormRow({
  label,
  htmlFor,
  helper,
  children,
  required,
}: FormRowProps) {
  return (
    <section className="grid grid-cols-1 gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start sm:gap-4">
      <label htmlFor={htmlFor} className="label pt-2 sm:justify-end sm:pe-0">
        <span className="label-text font-medium">
          {label}
          {required && <span className="text-error"> *</span>}
        </span>
      </label>
      <section className="min-w-0 space-y-1">
        {children}
        {helper && <p className="text-xs opacity-60">{helper}</p>}
      </section>
    </section>
  );
}
