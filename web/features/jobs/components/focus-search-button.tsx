"use client";

// "Search now": puts the cursor in the header search box, which searches jobs on /jobs pages
export function FocusSearchButton() {
  return (
    <button type="button" onClick={() => document.querySelector<HTMLInputElement>('header input[name="q"]')?.focus()}
      className="mt-4 rounded-full px-4 py-1.5 text-base font-semibold text-primary ring-1 ring-primary hover:bg-primary-soft hover:ring-2">
      Search now
    </button>
  );
}
