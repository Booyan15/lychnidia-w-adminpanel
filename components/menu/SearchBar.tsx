"use client";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

export function SearchBar({ value, onChange, placeholder }: SearchBarProps) {
  return (
    <label className="block">
      <span className="sr-only">{placeholder}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type="search"
        placeholder={placeholder}
        className="h-14 w-full rounded-2xl border border-brand-gold/25 bg-white px-4 text-base text-brand-ink shadow-soft outline-none transition placeholder:text-stone-400 focus:border-brand-amber focus:ring-4 focus:ring-brand-gold/20"
      />
    </label>
  );
}
