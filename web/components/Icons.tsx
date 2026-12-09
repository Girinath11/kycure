import type React from "react";
// Simple line icons (own drawings).
const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const Logo = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="9" fill="#0e7a5f" /><path d="M9 9h9.5a4.5 4.5 0 0 1 0 9H9" {...P} stroke="#fff" strokeWidth="2.6" /><path d="M9 13.5h14M13 18l8 6" {...P} stroke="#f2a33a" strokeWidth="2.6" /></svg>
);
export const Shield = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z" {...P} /><path d="M9 12l2 2 4-4" {...P} /></svg>);
export const Camera = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" {...P} /><circle cx="12" cy="13" r="3.5" {...P} /></svg>);
export const Keyboard = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" {...P} /><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" {...P} /></svg>);
export const Doc = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7z" {...P} /><path d="M14 3v4h4M10 12h5M10 16h5" {...P} /></svg>);
export const Card = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" {...P} /><circle cx="8.5" cy="11" r="2" {...P} /><path d="M6 16c.6-1.5 1.5-2 2.5-2s1.9.5 2.5 2M14 10h4M14 13h4" {...P} /></svg>);
export const Bank = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l9-5 9 5M5 9v8M9.5 9v8M14.5 9v8M19 9v8M3 20h18" {...P} /></svg>);
export const Land = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18c3-3 6-3 9 0s6 3 9 0M3 13c3-3 6-3 9 0s6 3 9 0M12 4v5M9.5 6.5L12 4l2.5 2.5" {...P} /></svg>);
export const Speaker = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6L8 10z" {...P} /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" {...P} /></svg>);
export const Mic = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" {...P} /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" {...P} /></svg>);
export const Plus = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" {...P} /></svg>);
export const Letter = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" {...P} /><path d="M3 7l9 6 9-6" {...P} /></svg>);
export const Pin = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" {...P} /><circle cx="12" cy="10" r="2.2" {...P} /></svg>);
export const Bag = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6z" {...P} /><path d="M9 8V6a3 3 0 0 1 6 0v2" {...P} /></svg>);
export const DOC_ICON: Record<string, () => React.JSX.Element> = { aadhaar: Card, pan: Card, voter: Card, bank: Bank, ration: Doc, land: Land, other: Doc, status: Doc };
