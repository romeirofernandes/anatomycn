const ROAD = { fill: "none", stroke: "var(--corner-white)", strokeLinecap: "round" } as const;
const FENNEL = "M452 78C430 150 392 192 352 260";
const DOCK = "M-20 282C160 272 300 264 400 256S620 238 740 212";

/** The five streets that matter, drawn rather than fetched. Swap it for your own map. */
export function StreetMap() {
  return (
    <svg
      viewBox="0 0 720 360"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Map: from the station, walk down Fennel Street to where it meets Dock Road. The shop is on that corner, facing the harbour."
      className="block h-80 w-full lg:h-[21.125rem] rounded-(--corner-round-panel) bg-(--corner-sky)"
      fontSize="15"
      fontWeight="600"
      fill="var(--corner-ink)"
    >
      <path d="M-20 318C160 310 300 302 410 292S620 274 740 248V380H-20Z" fill="var(--corner-sky-deep)" />
      <g {...ROAD} strokeWidth="14">
        <path d="M-20 178C120 176 260 190 398 192S600 176 740 150" />
        <path d="M196 -20C190 90 170 178 168 272" />
        <path d="M580 -20C578 80 586 150 598 236" />
      </g>
      <g {...ROAD} strokeWidth="26">
        <path d={FENNEL} />
        <path d={DOCK} />
      </g>
      {/* the railway, and the walk from it */}
      <path d="M-20 74C200 64 500 58 740 30" fill="none" stroke="var(--corner-field)" strokeWidth="2.5" />
      <path d="M-20 74C200 64 500 58 740 30" fill="none" stroke="var(--corner-field)" strokeWidth="9" strokeDasharray="2 12" />
      <path d={FENNEL} fill="none" stroke="var(--corner-green)" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.1 10" />
      <rect x="418" y="42" width="72" height="28" rx="8" fill="var(--corner-ink)" />
      <text x="454" y="61" textAnchor="middle" fill="var(--corner-white)">
        Station
      </text>
      <text transform="translate(464 146) rotate(-66)" textAnchor="end">
        Fennel Street
      </text>
      <text transform="translate(424 259) rotate(-5.5)">Dock Road</text>
      <text x="254" y="328" fill="var(--corner-muted)">
        Harbour
      </text>
      <rect x="252" y="196" width="80" height="34" rx="10" fill="var(--corner-green)" />
      <path d="M326 218 344 236 318 230Z" fill="var(--corner-green)" />
      <text x="292" y="218" textAnchor="middle" fill="var(--corner-white)">
        Corner
      </text>
    </svg>
  );
}
