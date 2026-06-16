import { COLOR_OPTIONS } from "@/lib/types";

const inputClass =
  "mt-1 w-full rounded-xl border-4 border-ink-fixed bg-white px-3 py-2 font-medium text-ink-fixed caret-ink-fixed outline-none focus:bg-lemon/40";

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-ink-fixed">
      <span className="text-sm font-bold text-ink-fixed">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <Field label={label}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <Field label={label}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className={inputClass}
      />
    </Field>
  );
}

export function ColorSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Field label={label}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      >
        {COLOR_OPTIONS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Section({
  title,
  children,
  onAdd,
  addLabel = "Add item",
}: {
  title: string;
  children: React.ReactNode;
  onAdd?: () => void;
  addLabel?: string;
}) {
  return (
    <section className="rounded-3xl border-4 border-ink-fixed bg-white p-6 shadow-[6px_6px_0_0_#0f0f1a]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold text-ink-fixed">{title}</h2>
        {onAdd ? (
          <button
            type="button"
            onClick={onAdd}
            className="rounded-xl border-4 border-ink-fixed bg-mint px-4 py-2 text-sm font-bold text-ink-fixed hover:-translate-y-0.5"
          >
            + {addLabel}
          </button>
        ) : null}
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  );
}

export function Card({
  title,
  onRemove,
  children,
}: {
  title: string;
  onRemove?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border-4 border-dashed border-ink-fixed/35 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="font-bold text-ink-fixed">{title}</p>
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="text-sm font-bold text-coral hover:underline"
          >
            Remove
          </button>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );
}
