// Small stroke icon set (24px grid, 1.75 stroke, round caps), authored for EcoAlatau.
const PATHS = {
  sun: ["M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z", "M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"],
  moon: ["M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"],
  close: ["M6 6l12 12M18 6L6 18"],
  chat: ["M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z", "M8.5 9.5h7M8.5 12.5h4"],
  search: ["M11 5a6 6 0 1 0 0 12 6 6 0 1 0 0-12z", "M15.5 15.5L20 20"],
  arrow: ["M7 17L17 7", "M9 7h8v8"],
  thumbUp: ["M7 11v9H4v-9z", "M7 11l3.8-6.6a1.8 1.8 0 0 1 3.3 1.3L13.3 10H18a2 2 0 0 1 2 2.4l-1.2 5.8A2.2 2.2 0 0 1 16.6 20H7"],
  thumbDown: ["M17 13V4h3v9z", "M17 13l-3.8 6.6a1.8 1.8 0 0 1-3.3-1.3l.8-4.3H6a2 2 0 0 1-2-2.4l1.2-5.8A2.2 2.2 0 0 1 7.4 4H17"],
  calendar: ["M5 6h14v14H5z", "M5 10h14M9 3.5v4M15 3.5v4"],
  pin: ["M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11z", "M12 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4z"],
};

const NS = "http://www.w3.org/2000/svg";

export function icon(name, { size = 20, className = "icon" } = {}) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", className);
  for (const d of PATHS[name] ?? []) {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    svg.append(p);
  }
  return svg;
}
