// Interim photography for the public site and development seed data.
//
// Every file under `public/images/stock` is a CC0 photo from StockSnap
// (https://stocksnap.io, "no attribution required, free for commercial use"),
// re-encoded to WebP at 960px and 480px widths. `sourceId` is the StockSnap
// photo id, kept for provenance. None of these images shows a Loknibo provider,
// customer, or their work: they illustrate kinds of services only. This is the
// single place to swap in approved brand photography later.
//
// Alt text is localized under `common:photos.<name>`.

export type PhotoAsset = {
  src: string;
  srcSmall: string;
  width: number;
  height: number;
  sourceId: string;
};

function stock(name: string, sourceId: string, width: number, height: number): PhotoAsset {
  return {
    src: `/images/stock/${name}.webp`,
    srcSmall: `/images/stock/${name}-480.webp`,
    width,
    height,
    sourceId,
  };
}

export const photos = {
  "electrician-outlet": stock("electrician-outlet", "QJ55PI34SY", 960, 639),
  "carpenter-hands": stock("carpenter-hands", "ZMQNOXQMZO", 960, 540),
  "painter-wall": stock("painter-wall", "Q67DPDQSC1", 960, 621),
  "painter-wall-roller": stock("painter-wall-roller", "GPENZWC6X4", 960, 655),
  "electrical-panel": stock("electrical-panel", "81EG7NOR4G", 960, 639),
  "electrical-breakers": stock("electrical-breakers", "6Y6VEZPDC1", 960, 639),
  "electrician-panel": stock("electrician-panel", "3A5FXM89OG", 960, 639),
  "electrician-wiring": stock("electrician-wiring", "5OFPE51CY7", 960, 1443),
  "brass-taps": stock("brass-taps", "WIFG1MZOKJ", 960, 1440),
  "bathroom-sink": stock("bathroom-sink", "D3901L7G93", 960, 640),
  "washing-machine": stock("washing-machine", "CH3TPVQGU3", 960, 640),
  "floor-mopping": stock("floor-mopping", "J4C1WJDMMU", 960, 640),
  "paint-roller": stock("paint-roller", "CMUNDXFEWK", 960, 643),
  "woodwork-measuring": stock("woodwork-measuring", "GWIDWSKJJJ", 960, 640),
  "hand-plane": stock("hand-plane", "1DMG58KRJ8", 960, 583),
  "workbench-drill": stock("workbench-drill", "L8IBQZYEAL", 960, 640),
  "tool-wall": stock("tool-wall", "KD30XPQR0A", 960, 640),
  "room-renovation": stock("room-renovation", "MF4PFAS13H", 960, 640),
  "craftsman-apron": stock("craftsman-apron", "YJ5A5WPFYV", 960, 540),
  "woodworker-bench": stock("woodworker-bench", "ROLUDWIT8F", 960, 540),
  "workwear-tools": stock("workwear-tools", "QQVT4TRECF", 960, 720),
  "artisan-workshop": stock("artisan-workshop", "1QH1QRSAF2", 960, 620),
  "street-tailor": stock("street-tailor", "ZU8GLIY167", 960, 640),
} as const satisfies Record<string, PhotoAsset>;

export type PhotoName = keyof typeof photos;

// A representative photo per catalog category, for category tiles and page
// headers. A category without a suitable photo is absent and falls back to its
// icon, rather than borrowing an unrelated image.
export const categoryPhotos: Partial<Record<string, PhotoName>> = {
  electrical: "electrical-panel",
  plumbing: "brass-taps",
  "appliance-repair": "washing-machine",
  carpentry: "woodwork-measuring",
  painting: "painter-wall",
  cleaning: "floor-mopping",
};
