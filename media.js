/* Media for the crop stage and the journey.
   Each entry: img (still), optional video (plays over the still), soft (blur a low-res still),
   ai (shows the "AI-generated illustration" tag), tint (backdrop colour when there is no img), thumb (square close-up for the crop button).
   Crop stills: generated with Google Flow (Nano Banana 2.1), cream theme, 4 Dec 2026; the older dark set is in media/_previous-dark/.
   Journey stills and clips: generated with Higgsfield, except stage 3 (packing), which is real footage. */
// Receives the self-hosted world map data (vendor/jsvectormap-world-1.5.3.js) for the destinations map.
window.jsVectorMap = { addMap: (n, m) => { window.__WORLD = m; } };

window.PAI_MEDIA = {
  crops: {
    citrus:      { img: 'media/citrus.jpg', thumb: 'media/thumbs/citrus.jpg', ai: true },
    mandarins:   { img: 'media/mandarins.jpg', thumb: 'media/thumbs/mandarins.jpg', ai: true },
    lemons:      { img: 'media/lemons.jpg', thumb: 'media/thumbs/lemons.jpg', ai: true },
    grapefruit:  { img: 'media/grapefruit.jpg', thumb: 'media/thumbs/grapefruit.jpg', ai: true },
    grapes:      { img: 'media/grapes.jpg', thumb: 'media/thumbs/grapes.jpg', ai: true },
    strawberries: { img: 'media/strawberries.jpg', thumb: 'media/thumbs/strawberries.jpg', ai: true },
    pomegranate: { img: 'media/pomegranate.jpg', thumb: 'media/thumbs/pomegranate.jpg', ai: true },
    dates:       { img: 'media/dates.jpg', thumb: 'media/thumbs/dates.jpg', ai: true },
    garlic:      { img: 'media/garlic.jpg', thumb: 'media/thumbs/garlic.jpg', ai: true },
    onions:      { img: 'media/onions.jpg', thumb: 'media/thumbs/onions.jpg', ai: true },
    potatoes:    { img: 'media/potatoes.jpg?v=2', thumb: 'media/thumbs/potatoes.jpg?v=2', ai: true },
    sweetpotato: { img: 'media/sweetpotato.jpg', thumb: 'media/thumbs/sweetpotato.jpg', ai: true },
  },
  journey: [
    { img: 'media/j1-farm.jpg', video: 'media/j1-farm.mp4', ai: true },
    { img: 'media/j2-harvest.jpg', ai: true },
    // real footage of oranges on the packing line (supplied by PAI, 4 Dec 2026); the old AI clip is in media/_previous-ai/
    { img: 'media/j3-packing.jpg?v=2', video: 'media/j3-packing.mp4?v=2' },
    { img: 'media/j4-cold.jpg', video: 'media/j4-cold.mp4', ai: true },
    { img: 'media/j5-port.jpg', video: 'media/j5-port.mp4', ai: true },
  ],
};
