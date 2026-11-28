"use client";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="no-print link mt-2 text-sm">
      הדפסה
    </button>
  );
}
