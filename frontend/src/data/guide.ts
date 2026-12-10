import type { LucideIcon } from 'lucide-react';
import {
  AlarmSmoke,
  Amphora,
  Apple,
  Armchair,
  Baby,
  Battery,
  BedDouble,
  BedSingle,
  BookOpen,
  BookOpenText,
  Box,
  Brush,
  CarFront,
  Cigarette,
  CircleDot,
  Coffee,
  Container,
  CookingPot,
  CupSoda,
  Cylinder,
  Droplet,
  Droplets,
  Drumstick,
  Egg,
  FireExtinguisher,
  Flame,
  Footprints,
  Gift,
  GlassWater,
  Glasses,
  IceCreamBowl,
  Layers,
  Leaf,
  Lightbulb,
  Mail,
  MailOpen,
  Milk,
  Newspaper,
  Package,
  Package2,
  PaintBucket,
  PawPrint,
  Pill,
  Pizza,
  Plug,
  Popcorn,
  Printer,
  Receipt,
  Scroll,
  ScrollText,
  Shirt,
  ShoppingBag,
  Smartphone,
  Snowflake,
  SprayCan,
  Sprout,
  Syringe,
  Thermometer,
  ToyBrick,
  Tv,
  Utensils,
  WashingMachine,
  Wine,
} from 'lucide-react';
import type { BinId } from './bins';

export interface GuideItem {
  name: string;
  /** Line icon; items without one show a monogram */
  icon?: LucideIcon;
  bin: BinId;
  note: string;
  aliases?: string[];
  /** The common wrong move, shown in the item's detail view */
  mistake?: string;
}

/**
 * Common items and where they usually go under typical US curbside programs.
 * Rules vary by city, which the UI says wherever this is shown.
 */
export const GUIDE: GuideItem[] = [
  { name: 'Aluminum can', icon: CupSoda, bin: 'recycle', note: 'Rinse it. No need to crush it; sorting machines prefer cans whole.', aliases: ['soda can', 'beer can'] , mistake: 'Crushing cans flat, which can confuse sorting machines.' },
  { name: 'Plastic water bottle', icon: GlassWater, bin: 'recycle', note: 'Empty it, and screw the cap back on if your city accepts caps.', aliases: ['pet bottle'] },
  { name: 'Milk jug', icon: Milk, bin: 'recycle', note: 'HDPE (#2) is one of the most widely recycled plastics. Rinse first.' },
  { name: 'Glass jar', icon: Amphora, bin: 'recycle', note: 'Rinse and remove the lid. Metal lids can go in recycling separately.', aliases: ['jam jar', 'pasta sauce jar'] },
  { name: 'Wine bottle', icon: Wine, bin: 'recycle', note: 'Glass bottles recycle endlessly. The cork goes in compost if it’s natural.' },
  { name: 'Cardboard box', icon: Package, bin: 'recycle', note: 'Flatten it and pull off plastic tape and packing material.', aliases: ['amazon box', 'shipping box'] },
  { name: 'Cereal box', icon: Package2, bin: 'recycle', note: 'Paperboard recycles; the plastic liner bag inside does not.' },
  { name: 'Junk mail', icon: Mail, bin: 'recycle', note: 'Envelopes with plastic windows are fine in most programs.', aliases: ['envelope', 'letters'] },
  { name: 'Newspaper', icon: Newspaper, bin: 'recycle', note: 'Keep it dry. Wet paper fibers are hard to recover.' },
  { name: 'Juice carton', icon: Milk, bin: 'recycle', note: 'Most US programs accept cartons now. Empty and rinse.', aliases: ['milk carton', 'tetra pak'] },
  { name: 'Aerosol can (empty)', icon: SprayCan, bin: 'recycle', note: 'Only when completely empty. Never puncture it.', aliases: ['spray can', 'hairspray'] },
  { name: 'Clean aluminum foil', icon: Layers, bin: 'recycle', note: 'Ball it up so it’s big enough to be sorted. Food-covered foil goes in the trash.' },
  { name: 'Takeout container (#1 plastic)', icon: Container, bin: 'recycle', note: 'Only if it’s clean. Food residue contaminates the batch.', aliases: ['clamshell'] , mistake: 'Recycling it with food still inside.' },

  { name: 'Greasy pizza box', icon: Pizza, bin: 'compost', note: 'Grease ruins paper recycling. Tear off any clean lid for recycling.', aliases: ['pizza box'] , mistake: 'Putting the whole greasy box in recycling.' },
  { name: 'Food scraps', icon: Apple, bin: 'compost', note: 'Fruit, vegetables, bread, and in many cities meat and bones too.', aliases: ['banana peel', 'leftovers'] },
  { name: 'Coffee grounds', icon: Coffee, bin: 'compost', note: 'Paper filters can go in with them.' },
  { name: 'Eggshells', icon: Egg, bin: 'compost', note: 'They add calcium to compost.' },
  { name: 'Paper towels and napkins', icon: ScrollText, bin: 'compost', note: 'Too short-fibered and dirty to recycle, but they compost well.', aliases: ['napkin', 'paper towel', 'tissue'] , mistake: 'Recycling them with other paper.' },
  { name: 'Yard trimmings', icon: Leaf, bin: 'compost', note: 'Leaves, grass and small branches.', aliases: ['leaves', 'grass'] },

  { name: 'Coffee cup', icon: CupSoda, bin: 'landfill', note: 'Paper cups have a plastic lining most facilities can’t separate. The lid may be recyclable.', aliases: ['to-go cup', 'starbucks cup'] , mistake: 'Assuming “paper cup” means recyclable.' },
  { name: 'Chip bag', icon: Popcorn, bin: 'landfill', note: 'Foil-lined multilayer plastic can’t be recycled curbside.', aliases: ['candy wrapper', 'snack wrapper'] , mistake: 'Recycling it because it looks like foil.' },
  { name: 'Styrofoam', icon: Box, bin: 'landfill', note: 'Foam (#6) is rarely accepted curbside. Some cities have foam drop-offs.', aliases: ['polystyrene', 'foam cup', 'packing peanuts'] , mistake: 'Assuming the recycling arrows mean it’s accepted curbside.' },
  { name: 'Receipt', icon: Receipt, bin: 'landfill', note: 'Thermal paper is coated with chemicals that contaminate recycling.' , mistake: 'Recycling it with other paper.' },
  { name: 'Plastic utensils', icon: Utensils, bin: 'landfill', note: 'Too small and light to be sorted.', aliases: ['plastic fork', 'straw', 'plastic straw'] },
  { name: 'Drinking glass or mirror', icon: GlassWater, bin: 'landfill', note: 'Different glass chemistry from bottles. Wrap broken glass safely.', aliases: ['window glass', 'broken glass'] , mistake: 'Putting it in with glass bottles.' },
  { name: 'Diapers', icon: Baby, bin: 'landfill', note: 'Never recyclable or compostable.' },
  { name: 'Ceramic mug', icon: Coffee, bin: 'landfill', note: 'If it’s intact, donate it instead.', aliases: ['plate', 'ceramics'] },

  { name: 'Batteries', icon: Battery, bin: 'dropoff', note: 'Lithium batteries can start fires in trucks. Tape the terminals and use a drop-off.', aliases: ['battery', 'aa battery', 'lithium battery'] , mistake: 'Tossing them in the trash, where they can spark fires in garbage trucks.' },
  { name: 'Phone or laptop', icon: Smartphone, bin: 'dropoff', note: 'E-waste. Many electronics stores take it back for free; wipe your data first.', aliases: ['electronics', 'e-waste', 'computer', 'charger', 'cable'] },
  { name: 'Light bulbs', icon: Lightbulb, bin: 'dropoff', note: 'CFLs contain mercury. Hardware stores often collect them.', aliases: ['lightbulb', 'cfl', 'led bulb'] },
  { name: 'Plastic bags', icon: ShoppingBag, bin: 'dropoff', note: 'They jam sorting machines. Many grocery stores have bag collection bins.', aliases: ['grocery bag', 'plastic film', 'bubble wrap'] , mistake: 'Bagging your recycling in a plastic bag.' },
  { name: 'Paint', icon: PaintBucket, bin: 'dropoff', note: 'Take leftover paint to household hazardous waste collection.' },
  { name: 'Medication', icon: Pill, bin: 'dropoff', note: 'Use a pharmacy take-back kiosk. Never flush it.', aliases: ['pills', 'medicine'] },
  { name: 'Motor oil', icon: Droplet, bin: 'dropoff', note: 'Auto parts stores usually accept used oil for free.' },
  { name: 'Ink cartridges', icon: Printer, bin: 'dropoff', note: 'Office supply stores take them back, sometimes for store credit.' },
  { name: 'Pots and pans', icon: CookingPot, bin: 'dropoff', note: 'Scrap metal, not curbside. Donate them if they still work.', aliases: ['frying pan', 'scrap metal'] },

  { name: 'Clothes', icon: Shirt, bin: 'donate', note: 'Donate wearable items. Worn-out fabric can go to textile recycling.', aliases: ['t-shirt', 'jeans', 'textiles'] , mistake: 'Putting textiles in the recycling bin.' },
  { name: 'Shoes', icon: Footprints, bin: 'donate', note: 'Tie pairs together so they stay matched.', aliases: ['sneakers', 'boots'] },
  { name: 'Books', icon: BookOpen, bin: 'donate', note: 'Libraries, thrift stores and little free libraries.' },
  { name: 'Furniture', icon: Armchair, bin: 'donate', note: 'Many charities offer free pickup for furniture in good shape.', aliases: ['chair', 'table', 'couch'] },
  { name: 'Mattress', icon: BedDouble, bin: 'dropoff', note: 'Many states run mattress recycling programs; retailers often haul the old one away.' },
  { name: 'Towels and bedding', icon: BedSingle, bin: 'donate', note: 'Animal shelters often welcome old towels and blankets.', aliases: ['blanket', 'sheets'] },

  { name: 'Steel food can', icon: Cylinder, bin: 'recycle', note: 'Soup and bean cans are steel. Rinse them; labels can stay on.', aliases: ['tin can', 'soup can'] },
  { name: 'Shampoo bottle', icon: Droplets, bin: 'recycle', note: 'Rinse it out. Pump tops usually contain metal springs and go in the trash.', aliases: ['detergent bottle', 'soap bottle'] },
  { name: 'Yogurt cup', icon: IceCreamBowl, bin: 'recycle', note: 'Accepted in many cities as #5 plastic. Scrape it clean.', aliases: ['plastic tub'] },
  { name: 'Egg carton (paper)', icon: Egg, bin: 'recycle', note: 'Paper cartons recycle or compost; foam cartons go in the trash.' },
  { name: 'Magazines', icon: BookOpenText, bin: 'recycle', note: 'Glossy paper is fine in most programs.', aliases: ['catalog'] },
  { name: 'Paper bag', icon: ShoppingBag, bin: 'recycle', note: 'Or reuse it. Greasy food bags belong in compost.' },
  { name: 'Toilet paper roll', icon: Scroll, bin: 'recycle', note: 'The cardboard tube recycles or composts.', aliases: ['paper towel roll'] },
  { name: 'Bottle cap (metal)', icon: CircleDot, bin: 'recycle', note: 'Collect loose metal caps in a steel can and crimp it shut so they don’t get lost.' },
  { name: 'Wrapping paper', icon: Gift, bin: 'recycle', note: 'Plain paper is fine; glittery or foil-coated paper goes in the trash.', aliases: ['gift wrap'] },

  { name: 'Tea bags', icon: Leaf, bin: 'compost', note: 'Many contain plastic mesh. Check for “plastic-free” or cut them open and compost the leaves.' },
  { name: 'Natural wine cork', icon: Wine, bin: 'compost', note: 'Real cork composts. Plastic “corks” go in the trash.', aliases: ['cork'] },
  { name: 'Compostable cup or cutlery', icon: Sprout, bin: 'compost', note: 'Only in commercial compost programs; they won’t break down in a backyard pile.', aliases: ['pla', 'bioplastic'] },
  { name: 'Pizza crusts and bones', icon: Drumstick, bin: 'compost', note: 'City compost programs usually take meat, dairy and bones; backyard piles don’t.' },

  { name: 'Disposable mask', bin: 'landfill', note: 'Cut the ear loops first so animals can’t get tangled.', aliases: ['face mask'] },
  { name: 'Cigarette butts', icon: Cigarette, bin: 'landfill', note: 'Filters are plastic. Make sure they’re fully out.' },
  { name: 'Dryer lint', icon: WashingMachine, bin: 'landfill', note: 'Lint from synthetic fabrics is mostly microplastic.' },
  { name: 'Pet waste', icon: PawPrint, bin: 'landfill', note: 'Bagged, in the trash. Not compost, even “compostable” bags.', aliases: ['dog poop', 'cat litter'] },
  { name: 'Toothpaste tube', icon: Brush, bin: 'landfill', note: 'Most are mixed plastic and aluminum layers. Some brands now make recyclable tubes.', aliases: ['toothbrush'] },
  { name: 'Frozen food box', icon: Snowflake, bin: 'landfill', note: 'The plastic coating that keeps it from getting soggy also keeps it out of paper recycling.' },
  { name: 'Bubble mailer', icon: MailOpen, bin: 'landfill', note: 'Paper bonded to plastic can’t be separated. All-plastic mailers can go to bag drop-offs.', aliases: ['padded envelope'] },

  { name: 'Propane tank', icon: Flame, bin: 'dropoff', note: 'Never in any bin. Exchange programs or hazardous waste sites take them.', aliases: ['camping gas'] },
  { name: 'Smoke detector', icon: AlarmSmoke, bin: 'dropoff', note: 'Some contain a small radioactive source. Many manufacturers take them back.' },
  { name: 'Car battery', icon: CarFront, bin: 'dropoff', note: 'Auto parts stores take them back, often with a core refund.' },
  { name: 'Thermometer (mercury)', icon: Thermometer, bin: 'dropoff', note: 'Mercury is toxic. Household hazardous waste collection only.' },
  { name: 'Old TV or monitor', icon: Tv, bin: 'dropoff', note: 'E-waste. Many states ban electronics from landfill.', aliases: ['television', 'monitor'] },
  { name: 'Needles and sharps', icon: Syringe, bin: 'dropoff', note: 'Use a sharps container and a pharmacy or clinic drop-off.', aliases: ['syringe', 'epipen'] },
  { name: 'Fire extinguisher', icon: FireExtinguisher, bin: 'dropoff', note: 'Pressurized: take it to hazardous waste or a fire equipment dealer.' },

  { name: 'Toys', icon: ToyBrick, bin: 'donate', note: 'Clean, working toys are welcome at shelters and thrift stores.' },
  { name: 'Eyeglasses', icon: Glasses, bin: 'donate', note: 'Lions Clubs and many optometrists collect them for reuse.', aliases: ['glasses'] },
  { name: 'Working small appliances', icon: Plug, bin: 'donate', note: 'Toasters, lamps, blenders: thrift stores take them if they work. Broken ones are e-waste.', aliases: ['toaster', 'lamp', 'blender'] },
  { name: 'Bicycle', bin: 'donate', note: 'Community bike shops refurbish and pass them on.', aliases: ['bike'] },
];

/** Typo-tolerant match score: 3 exact start, 2 substring, 1 fuzzy, 0 none. */
function score(text: string, q: string): number {
  const t = text.toLowerCase();
  if (t.startsWith(q) || t.split(/\s+/).some((w) => w.startsWith(q))) return 3;
  if (t.includes(q)) return 2;
  if (q.length < 3) return 0;
  // Every query letter appears in order, allowing gaps (e.g. "pzza" -> "pizza")
  let i = 0;
  for (const ch of t) if (ch === q[i]) i++;
  if (i === q.length) return 1;
  // Or a single typo against any word of similar length
  return t.split(/\s+/).some((w) => Math.abs(w.length - q.length) <= 1 && editDistance(w, q) <= 1) ? 1 : 0;
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** All items, dealt round-robin by bin so the default view shows a mix of bins. */
export const MIXED_GUIDE: GuideItem[] = (() => {
  const byBin = new Map<BinId, GuideItem[]>();
  GUIDE.forEach((i) => byBin.set(i.bin, [...(byBin.get(i.bin) ?? []), i]));
  const queues = [...byBin.values()];
  const out: GuideItem[] = [];
  while (queues.some((q) => q.length)) queues.forEach((q) => q.length && out.push(q.shift()!));
  return out;
})();

export function searchGuide(query: string): GuideItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return MIXED_GUIDE;
  return GUIDE.map((item) => ({ item, s: Math.max(...[item.name, ...(item.aliases ?? [])].map((t) => score(t, q))) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.item);
}

/** Other items in the same bin, for "see also". */
export function relatedItems(item: GuideItem, n = 3): GuideItem[] {
  return GUIDE.filter((g) => g.bin === item.bin && g.name !== item.name).slice(0, n);
}
