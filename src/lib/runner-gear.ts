/**
 * Single source of truth for Dafanda's gear, shared by:
 *  - the playable Ahdaverse Runner canvas (minigame.tsx)
 *  - the scroll-driven rescue scene (document-rescue.tsx)
 *  - the tap-to-open backpack finale (bag-opening.tsx)
 *
 * Everything is authored in the 266x480 coordinate space of one cell of
 * /images/runner-spritesheet.png, so the same SVG lands on the exact same
 * spot on his back in every scene with identical shape, colour & detail.
 */

const COLORS = {
  body: "#0E7C86",
  bodyDark: "#0B646D",
  bodyLight: "#17939E",
  outline: "#1A1B19",
  accent: "#E9C446",
  cream: "#FFF7CC",
  zipper: "#C7D8DA",
  skin: "#C98B62",
};

/** Shoulder pivot where the backpack hangs (used for natural sway). */
export const PACK_PIVOT = { x: 130, y: 120 };

/** Backpack worn on Dafanda's back (side/three-quarter view facing right).
 *  Outer face toward the viewer, depth gusset toward his body, and a clearly
 *  visible shoulder strap crossing over his shoulder onto his chest. */
export function backpackSvgContent(options?: { open?: boolean }): string {
  const open = Boolean(options?.open);
  return `
    <g transform="rotate(5 130 126)">
      <!-- top carry handle -->
      <path d="M 106 126 C 106 112 122 112 122 126" fill="none" stroke="${COLORS.outline}" stroke-width="3.6" stroke-linecap="round" />
      <path d="M 108 124 C 108 115 120 115 120 124" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.4" stroke-linecap="round" />

      <!-- depth gusset hugging his back -->
      <path d="M 126 128 C 134 128 138 133 138 142 L 138 190 C 138 198 133 202 128 202 L 126 202 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linejoin="round" />
      <rect x="129" y="166" width="8" height="25" rx="3" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="1.3" />
      <path d="M 130 173 L 136 173 M 130 180 L 136 180 M 130 187 L 136 187"
        stroke="${COLORS.zipper}" stroke-width="0.8" opacity="0.6" />

      <!-- main outer face, resting against his lower back -->
      <rect x="96" y="124" width="36" height="78" rx="11" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="2.4" />
      <path d="M 101 131 L 101 195" stroke="${COLORS.bodyLight}" stroke-width="1.6" stroke-linecap="round" opacity="0.5" />

      ${
        open
          ? `
        <ellipse cx="114" cy="129" rx="16" ry="5.5" fill="${COLORS.outline}" />
        <ellipse cx="114" cy="129" rx="11" ry="3.5" fill="${COLORS.accent}" opacity="0.6" />
        <path d="M 96 126 C 98 105 135 101 137 125 C 125 134 106 134 96 126 Z"
          fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linejoin="round" />
      `
          : `
        <path d="M 96 127 C 96 117 133 117 133 127 L 133 146 C 122 152 107 152 96 146 Z"
          fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M 101 129 C 109 124 120 124 128 129" fill="none" stroke="${COLORS.bodyLight}" stroke-width="1.4" stroke-linecap="round" opacity="0.8" />
        <rect x="110" y="143" width="9" height="6" rx="2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.2" />
      `
      }

      <!-- achievement star -->
      <path d="M 114 154 L 116.4 159 L 121.6 159.8 L 117.8 163.4 L 118.7 168.6 L 114 166 L 109.3 168.6 L 110.2 163.4 L 106.4 159.8 L 111.6 159 Z"
        fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1" stroke-linejoin="round" />

      <!-- front pocket + zipper + brand -->
      <rect x="100" y="170" width="28" height="28" rx="6" fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="1.9" />
      <path d="M 104 177 L 124 177" stroke="${COLORS.outline}" stroke-width="1.4" stroke-linecap="round" />
      <path d="M 104 177 L 124 177" stroke="${COLORS.zipper}" stroke-width="0.8" stroke-dasharray="2 2" />
      <rect x="119" y="174" width="4" height="6" rx="1.2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="0.8" />
      <text x="114" y="193" text-anchor="middle" fill="${COLORS.cream}"
        font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="5" font-weight="700" letter-spacing="0.25">ahdaverse</text>
    </g>

    <!-- single clean shoulder strap from the bag over his shoulder -->
    <path d="M 130 126 C 142 127 152 136 153 148 L 147 184 L 138 184 L 143 148 C 142 139 136 133 128 132 Z"
      fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="2" stroke-linejoin="round" />
    <path d="M 134 130 C 143 134 148 140 149 147" fill="none" stroke="${COLORS.cream}" stroke-width="0.9" opacity="0.45" />
    <rect x="140" y="155" width="10" height="6.5" rx="1.6" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.2" />
  `;
}

/**
 * Front view of the very same backpack for the tappable close-up.
 * Same palette, flap, buckle, star badge, pocket & zipper; only perspective changes.
 */
export function backpackFrontSvgContent(options?: { open?: boolean }): string {
  const open = Boolean(options?.open);
  return `
    <!-- top carry handle -->
    <path d="M 62 28 C 62 8 98 8 98 28" fill="none" stroke="${COLORS.outline}" stroke-width="6" stroke-linecap="round" />
    <path d="M 65 27 C 65 13 95 13 95 27" fill="none" stroke="${COLORS.bodyLight}" stroke-width="2.4" stroke-linecap="round" />

    <!-- side mesh pockets -->
    <rect x="13" y="112" width="20" height="58" rx="8" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.6" />
    <path d="M 17 124 L 29 124 M 17 136 L 29 136 M 17 148 L 29 148 M 17 160 L 29 160"
      stroke="${COLORS.zipper}" stroke-width="1.5" opacity="0.55" />
    <rect x="127" y="112" width="20" height="58" rx="8" fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="2.6" />
    <path d="M 131 124 L 143 124 M 131 136 L 143 136 M 131 148 L 143 148 M 131 160 L 143 160"
      stroke="${COLORS.zipper}" stroke-width="1.5" opacity="0.55" />

    <!-- main body -->
    <rect x="24" y="26" width="112" height="170" rx="22" fill="${COLORS.body}" stroke="${COLORS.outline}" stroke-width="3.4" />
    <path d="M 34 40 L 34 182" stroke="${COLORS.bodyLight}" stroke-width="2.5" stroke-linecap="round" opacity="0.55" />
    <path d="M 126 40 L 126 182" stroke="${COLORS.bodyDark}" stroke-width="2.5" stroke-linecap="round" opacity="0.6" />

    ${
      open
        ? `
      <!-- open mouth with warm glow inside -->
      <ellipse cx="80" cy="40" rx="46" ry="14" fill="${COLORS.outline}" />
      <ellipse cx="80" cy="40" rx="38" ry="9" fill="${COLORS.accent}" opacity="0.6" />
      <!-- flap swung up behind the bag -->
      <path d="M 26 30 C 28 2 132 2 134 30 C 112 46 48 46 26 30 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="3" stroke-linejoin="round" />
      <path d="M 36 26 C 56 14 104 14 124 26" fill="none" stroke="${COLORS.bodyLight}" stroke-width="2" stroke-linecap="round" opacity="0.8" />
    `
        : `
      <!-- closed top flap -->
      <path d="M 24 34 C 24 20 136 20 136 34 L 136 78 C 112 94 48 94 24 78 Z"
        fill="${COLORS.bodyDark}" stroke="${COLORS.outline}" stroke-width="3" stroke-linejoin="round" />
      <path d="M 34 36 C 56 28 104 28 126 36" fill="none" stroke="${COLORS.bodyLight}" stroke-width="2" stroke-linecap="round" opacity="0.8" />
      <rect x="71" y="76" width="18" height="11" rx="3" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="2" />
    `
    }

    <!-- achievement star badge -->
    <path d="M 80 94 L 84.6 103 L 94.8 104.4 L 87.3 111.6 L 89.2 121.7 L 80 116.8 L 70.8 121.7 L 72.7 111.6 L 65.2 104.4 L 75.4 103 Z"
      fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.8" stroke-linejoin="round" />

    <!-- front pocket + zipper + small ahdaverse brand -->
    <rect x="42" y="128" width="76" height="56" rx="12" fill="${COLORS.bodyLight}" stroke="${COLORS.outline}" stroke-width="2.8" />
    <path d="M 50 142 L 110 142" stroke="${COLORS.outline}" stroke-width="2.2" stroke-linecap="round" />
    <path d="M 50 142 L 110 142" stroke="${COLORS.zipper}" stroke-width="1.2" stroke-dasharray="3 3" />
    <rect x="101" y="137" width="7" height="10" rx="2" fill="${COLORS.accent}" stroke="${COLORS.outline}" stroke-width="1.4" />
    <text x="80" y="168" text-anchor="middle" fill="${COLORS.cream}"
      font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700" letter-spacing="1.2">ahdaverse</text>
  `;
}

/** Fixed upper-body frame: its forward fist is the stationary grip point.
 *  Only the legs below WAIST_CUT cycle through the other run frames. */
export const GRIP_FRAME = 2;
export const WAIST_CUT = 228;
export const PISTOL_ANCHOR = { x: 224, y: 174 };

/** Compact sidearm held level in Dafanda's forward hand. */
export function blasterSvgContent(): string {
  return `
    <g transform="translate(${PISTOL_ANCHOR.x} ${PISTOL_ANCHOR.y}) rotate(-10)">
      <!-- grip extending below the fist -->
      <path d="M -3 -1 L 6 -1 L 9 13 L 1 15 L -5 9 Z"
        fill="${COLORS.outline}" stroke="#2E3230" stroke-width="1" stroke-linejoin="round" />
      <path d="M -1 2 L 5 2 M 0 6 L 6 6" stroke="${COLORS.body}" stroke-width="1" opacity="0.7" />
      <!-- slide & barrel -->
      <rect x="0" y="-10" width="35" height="9" rx="2.2"
        fill="${COLORS.outline}" stroke="#2E3230" stroke-width="1" />
      <rect x="2" y="-9" width="30" height="3" rx="1.2" fill="${COLORS.body}" />
      <rect x="7" y="-7.6" width="16" height="1.8" rx="0.9" fill="${COLORS.accent}" />
      <rect x="33" y="-9.5" width="4" height="8.5" rx="1" fill="#2E3230" />
      <rect x="35.5" y="-8" width="1.6" height="5.5" rx="0.8" fill="${COLORS.cream}" />
      <!-- front + rear sights -->
      <rect x="29" y="-11.5" width="2.6" height="2" rx="0.6" fill="#2E3230" />
      <rect x="4" y="-11.5" width="2.6" height="2" rx="0.6" fill="#2E3230" />
      <!-- trigger guard -->
      <path d="M 9 -1 L 9 4 L 16 4 L 16 -1" fill="none" stroke="${COLORS.outline}" stroke-width="1.5" stroke-linecap="round" />
    </g>
  `;
}

/** Muzzle flash only, aligned to the sidearm above. */
export function blasterFlashSvgContent(): string {
  return `<g transform="translate(${PISTOL_ANCHOR.x} ${PISTOL_ANCHOR.y}) rotate(-10)">
    <path d="M 39 -5.5 L 51 -10 L 47 -5.5 L 53 -1 L 40 -2.5 Z" fill="${COLORS.cream}" stroke="${COLORS.accent}" stroke-width="1.2" />
    <circle cx="41" cy="-5.5" r="3.2" fill="${COLORS.accent}" opacity="0.85" />
  </g>`;
}

/** Full-cell SVG data URL for canvas rendering (identical art to the DOM SVG). */
export function gearDataUrl(kind: "backpack" | "backpack-open" | "blaster" | "blaster-flash"): string {
  const inner =
    kind === "backpack"
      ? backpackSvgContent()
      : kind === "backpack-open"
        ? backpackSvgContent({ open: true })
        : kind === "blaster"
          ? blasterSvgContent()
          : blasterFlashSvgContent();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="266" height="480" viewBox="0 0 266 480">${inner}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
