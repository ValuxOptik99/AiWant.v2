// Shared light-theme input styling (SettingsForm, and anywhere else that
// already matches this exact look). 16px on mobile so iOS Safari doesn't
// zoom the page on focus; back to 14px from `md` up.
export const LIGHT_INPUT_CLASS =
  "w-full px-4 py-3 rounded-xl text-base md:text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#D4A843]";

export const LIGHT_INPUT_STYLE = {
  background: "var(--color-surface-warm)",
  border: "1px solid var(--color-border)",
  color: "var(--color-text-primary)",
} as const;
