import { Apple, Battery, CupSoda, Footprints, Milk, Newspaper, Package, Shirt, Trash, Wine, type LucideIcon } from 'lucide-react';

/** Icons for the classifier's 10 materials, keyed by slug. */
export const MATERIAL_ICONS: Record<string, LucideIcon> = {
  battery: Battery,
  biological: Apple,
  cardboard: Package,
  clothes: Shirt,
  glass: Wine,
  metal: CupSoda,
  paper: Newspaper,
  plastic: Milk,
  shoes: Footprints,
  trash: Trash,
};
