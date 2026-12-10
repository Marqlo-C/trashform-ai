import type { BinId } from './bins';

export interface GuideItem {
  name: string;
  emoji: string;
  bin: BinId;
  note: string;
  aliases?: string[];
}

/**
 * Common items and where they usually go under typical US curbside programs.
 * Rules vary by city, which the UI says wherever this is shown.
 */
export const GUIDE: GuideItem[] = [
  { name: 'Aluminum can', emoji: '🥫', bin: 'recycle', note: 'Rinse it. No need to crush it; sorting machines prefer cans whole.', aliases: ['soda can', 'beer can'] },
  { name: 'Plastic water bottle', emoji: '🧴', bin: 'recycle', note: 'Empty it, and screw the cap back on if your city accepts caps.', aliases: ['pet bottle'] },
  { name: 'Milk jug', emoji: '🥛', bin: 'recycle', note: 'HDPE (#2) is one of the most widely recycled plastics. Rinse first.' },
  { name: 'Glass jar', emoji: '🫙', bin: 'recycle', note: 'Rinse and remove the lid. Metal lids can go in recycling separately.', aliases: ['jam jar', 'pasta sauce jar'] },
  { name: 'Wine bottle', emoji: '🍾', bin: 'recycle', note: 'Glass bottles recycle endlessly. The cork goes in compost if it’s natural.' },
  { name: 'Cardboard box', emoji: '📦', bin: 'recycle', note: 'Flatten it and pull off plastic tape and packing material.', aliases: ['amazon box', 'shipping box'] },
  { name: 'Cereal box', emoji: '🥣', bin: 'recycle', note: 'Paperboard recycles; the plastic liner bag inside does not.' },
  { name: 'Junk mail', emoji: '✉️', bin: 'recycle', note: 'Envelopes with plastic windows are fine in most programs.', aliases: ['envelope', 'letters'] },
  { name: 'Newspaper', emoji: '📰', bin: 'recycle', note: 'Keep it dry. Wet paper fibers are hard to recover.' },
  { name: 'Juice carton', emoji: '🧃', bin: 'recycle', note: 'Most US programs accept cartons now. Empty and rinse.', aliases: ['milk carton', 'tetra pak'] },
  { name: 'Aerosol can (empty)', emoji: '🧯', bin: 'recycle', note: 'Only when completely empty. Never puncture it.', aliases: ['spray can', 'hairspray'] },
  { name: 'Clean aluminum foil', emoji: '🌯', bin: 'recycle', note: 'Ball it up so it’s big enough to be sorted. Food-covered foil goes in the trash.' },
  { name: 'Takeout container (#1 plastic)', emoji: '🥡', bin: 'recycle', note: 'Only if it’s clean. Food residue contaminates the batch.', aliases: ['clamshell'] },

  { name: 'Greasy pizza box', emoji: '🍕', bin: 'compost', note: 'Grease ruins paper recycling. Tear off any clean lid for recycling.', aliases: ['pizza box'] },
  { name: 'Food scraps', emoji: '🍎', bin: 'compost', note: 'Fruit, vegetables, bread, and in many cities meat and bones too.', aliases: ['banana peel', 'leftovers'] },
  { name: 'Coffee grounds', emoji: '☕', bin: 'compost', note: 'Paper filters can go in with them.' },
  { name: 'Eggshells', emoji: '🥚', bin: 'compost', note: 'They add calcium to compost.' },
  { name: 'Paper towels and napkins', emoji: '🧻', bin: 'compost', note: 'Too short-fibered and dirty to recycle, but they compost well.', aliases: ['napkin', 'paper towel', 'tissue'] },
  { name: 'Yard trimmings', emoji: '🍂', bin: 'compost', note: 'Leaves, grass and small branches.', aliases: ['leaves', 'grass'] },

  { name: 'Coffee cup', emoji: '🥤', bin: 'landfill', note: 'Paper cups have a plastic lining most facilities can’t separate. The lid may be recyclable.', aliases: ['to-go cup', 'starbucks cup'] },
  { name: 'Chip bag', emoji: '🍟', bin: 'landfill', note: 'Foil-lined multilayer plastic can’t be recycled curbside.', aliases: ['candy wrapper', 'snack wrapper'] },
  { name: 'Styrofoam', emoji: '⬜', bin: 'landfill', note: 'Foam (#6) is rarely accepted curbside. Some cities have foam drop-offs.', aliases: ['polystyrene', 'foam cup', 'packing peanuts'] },
  { name: 'Receipt', emoji: '🧾', bin: 'landfill', note: 'Thermal paper is coated with chemicals that contaminate recycling.' },
  { name: 'Plastic utensils', emoji: '🍴', bin: 'landfill', note: 'Too small and light to be sorted.', aliases: ['plastic fork', 'straw', 'plastic straw'] },
  { name: 'Drinking glass or mirror', emoji: '🪞', bin: 'landfill', note: 'Different glass chemistry from bottles. Wrap broken glass safely.', aliases: ['window glass', 'broken glass'] },
  { name: 'Diapers', emoji: '🚼', bin: 'landfill', note: 'Never recyclable or compostable.' },
  { name: 'Ceramic mug', emoji: '🍵', bin: 'landfill', note: 'If it’s intact, donate it instead.', aliases: ['plate', 'ceramics'] },

  { name: 'Batteries', emoji: '🔋', bin: 'dropoff', note: 'Lithium batteries can start fires in trucks. Tape the terminals and use a drop-off.', aliases: ['battery', 'aa battery', 'lithium battery'] },
  { name: 'Phone or laptop', emoji: '📱', bin: 'dropoff', note: 'E-waste. Many electronics stores take it back for free; wipe your data first.', aliases: ['electronics', 'e-waste', 'computer', 'charger', 'cable'] },
  { name: 'Light bulbs', emoji: '💡', bin: 'dropoff', note: 'CFLs contain mercury. Hardware stores often collect them.', aliases: ['lightbulb', 'cfl', 'led bulb'] },
  { name: 'Plastic bags', emoji: '🛍️', bin: 'dropoff', note: 'They jam sorting machines. Many grocery stores have bag collection bins.', aliases: ['grocery bag', 'plastic film', 'bubble wrap'] },
  { name: 'Paint', emoji: '🎨', bin: 'dropoff', note: 'Take leftover paint to household hazardous waste collection.' },
  { name: 'Medication', emoji: '💊', bin: 'dropoff', note: 'Use a pharmacy take-back kiosk. Never flush it.', aliases: ['pills', 'medicine'] },
  { name: 'Motor oil', emoji: '🛢️', bin: 'dropoff', note: 'Auto parts stores usually accept used oil for free.' },
  { name: 'Ink cartridges', emoji: '🖨️', bin: 'dropoff', note: 'Office supply stores take them back, sometimes for store credit.' },
  { name: 'Pots and pans', emoji: '🍳', bin: 'dropoff', note: 'Scrap metal, not curbside. Donate them if they still work.', aliases: ['frying pan', 'scrap metal'] },

  { name: 'Clothes', emoji: '👕', bin: 'donate', note: 'Donate wearable items. Worn-out fabric can go to textile recycling.', aliases: ['t-shirt', 'jeans', 'textiles'] },
  { name: 'Shoes', emoji: '👟', bin: 'donate', note: 'Tie pairs together so they stay matched.', aliases: ['sneakers', 'boots'] },
  { name: 'Books', emoji: '📚', bin: 'donate', note: 'Libraries, thrift stores and little free libraries.' },
  { name: 'Furniture', emoji: '🪑', bin: 'donate', note: 'Many charities offer free pickup for furniture in good shape.', aliases: ['chair', 'table', 'couch'] },
  { name: 'Towels and bedding', emoji: '🛏️', bin: 'donate', note: 'Animal shelters often welcome old towels and blankets.', aliases: ['blanket', 'sheets'] },
];

export function searchGuide(query: string): GuideItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return GUIDE;
  return GUIDE.filter((item) =>
    [item.name, ...(item.aliases ?? [])].some((s) => s.toLowerCase().includes(q)),
  );
}
