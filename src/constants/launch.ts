export const STORAGE_KEY = 'cinnavolt_early_access_email';

export const BOTTLE_SOURCE_IMAGE_URL =
  '/assets/aistudio/WhatsApp_Image_2026-11-15_at_06.19.21_c6a7372b.jpeg';

export interface BottleSpec {
  value: string;
  label: string;
}

export interface ProductIdea {
  index: string;
  title: string;
  description: string;
}

export const KEY_SPECS: BottleSpec[] = [
  { value: '200 mg', label: 'Caffeine per bottle' },
  { value: '75 mL', label: '2.5 fl oz pocket shot' },
  { value: 'Cinnamon', label: 'Signature sharp kick' },
  { value: 'USA', label: 'Upcoming first launch' },
];

export const PRODUCT_IDEAS: ProductIdea[] = [
  {
    index: '01.',
    title: 'The Kick of Cinnamon',
    description:
      'Engineered around a bold, warming cinnamon strike instead of syrupy artificial fruit blends.',
  },
  {
    index: '02.',
    title: 'Fast energy with Cinnamon',
    description:
      'Full strength focus and pre-session drive condensed into one fast 2.5 fl oz bottle with zero can bloat.',
  },
  {
    index: '03.',
    title: 'Built for the USA Drop',
    description:
      'Currently in pre-launch preparation for the United States. Early-access members receive first notice when batch one opens.',
  },
];
