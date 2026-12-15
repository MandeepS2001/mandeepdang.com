"use client";

/** Opens the browser's print dialog; the résumé has a print stylesheet, so "Save as PDF" gives a clean one-pager. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full border border-white/20 px-6 py-3 text-paper transition hover:border-amber hover:text-amber"
    >
      Save as PDF
    </button>
  );
}
