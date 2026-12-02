/* Media for the crop stage and the journey.
   Each entry: img (still), optional video (plays over the still), soft (blur a low-res still),
   ai (shows the "AI-generated illustration" tag). Everything in v2/media/ was generated with Higgsfield. */
window.PAI_MEDIA = {
  crops: {
    citrus:      { img: 'media/citrus.jpg', video: 'media/citrus.mp4', ai: true },
    grapes:      { img: 'media/grapes.jpg', ai: true },
    pomegranate: { img: 'media/pomegranate.jpg', ai: true },
    onions:      { img: 'media/onions.jpg', ai: true },
    sweetpotato: { img: 'media/sweetpotato.jpg', ai: true },
  },
  journey: [
    { img: 'media/j1-farm.jpg', video: 'media/j1-farm.mp4', ai: true },
    { img: 'media/j2-harvest.jpg', ai: true },
    { img: 'media/j3-packing.jpg', video: 'media/j3-packing.mp4', ai: true },
    { img: 'media/j4-cold.jpg', video: 'media/j4-cold.mp4', ai: true },
    { img: 'media/j5-port.jpg', video: 'media/j5-port.mp4', ai: true },
  ],
};
