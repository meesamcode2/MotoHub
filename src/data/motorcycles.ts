export type MotorcycleCategory =
  | 'Sport'
  | 'Naked'
  | 'Adventure'
  | 'Cruiser'
  | 'Electric'
  | 'Heritage';

export interface MotorcycleFinish {
  name: string;
  swatch: string;
}

export interface Motorcycle {
  id: string;
  name: string;
  series: string;
  year: number;
  category: MotorcycleCategory;
  price: number;
  image: string;
  imageAlt: string;
  summary: string;
  displacement: string;
  horsepower: number;
  torque: string;
  weight: string;
  seatHeight: string;
  transmission: string;
  fuelCapacity: string;
  engine: string;
  finishes: MotorcycleFinish[];
  highlights: string[];
}

export const MOTORCYCLE_CATEGORIES: Array<'All' | MotorcycleCategory> = [
  'All',
  'Sport',
  'Naked',
  'Adventure',
  'Cruiser',
  'Electric',
  'Heritage',
];

export const MOTORCYCLES: Motorcycle[] = [
  {
    id: 'apex-v4r',
    name: 'Apex V4R Track',
    series: 'Superbike Series',
    year: 2026,
    category: 'Sport',
    price: 24900,
    image: '/src/assets/images/hero_apex_superbike_1797762178423.jpg',
    imageAlt: 'Apex V4R Track matte black and crimson superbike inside a dark concrete showroom',
    summary:
      'Race-bred 998 cc V4 superbike engineered with carbon bodywork, forged wheels, and six-axis cornering electronics.',
    displacement: '998 cc',
    horsepower: 214,
    torque: '112 Nm @ 11,500 rpm',
    weight: '174 kg (dry)',
    seatHeight: '845 mm',
    transmission: '6-speed w/ bi-directional quickshifter',
    fuelCapacity: '16.5 L',
    engine: '998 cc Liquid-Cooled 90° V4',
    finishes: [
      { name: 'Obsidian / Crimson', swatch: '#1c1d21' },
      { name: 'Stealth Carbon', swatch: '#2e3138' },
    ],
    highlights: [
      'Full titanium slip-on exhaust system',
      'Electronic semi-active track suspension',
      'Forged aluminum 5-spoke wheels',
      'Cornering ABS & adjustable launch control',
    ],
  },
  {
    id: 'strada-990',
    name: 'Strada 990 Fighter',
    series: 'Hyper Naked Series',
    year: 2026,
    category: 'Naked',
    price: 15800,
    image: '/src/assets/images/bike_naked_streetfighter_1797762178426.jpg',
    imageAlt: 'Strada 990 Fighter matte gunmetal naked streetfighter motorcycle with bronze forks',
    summary:
      'Exposed steel trellis chassis paired with brutal midrange torque for sharp urban agility and canyon composure.',
    displacement: '990 cc',
    horsepower: 162,
    torque: '108 Nm @ 8,800 rpm',
    weight: '181 kg (dry)',
    seatHeight: '820 mm',
    transmission: '6-speed w/ slipper clutch',
    fuelCapacity: '15.0 L',
    engine: '990 cc Liquid-Cooled Parallel Twin',
    finishes: [
      { name: 'Gunmetal / Bronze', swatch: '#4a4e54' },
      { name: 'Matte Graphite', swatch: '#27292e' },
    ],
    highlights: [
      'Hydro-formed steel trellis frame',
      'Anodized bronze inverted 43 mm forks',
      'Four selectable ride modes (Rain, Road, Sport, Track)',
      'TFT 5-inch color instrument cluster',
    ],
  },
  {
    id: 'atlas-1200-adv',
    name: 'Atlas 1200 Nomad',
    series: 'Adventure Series',
    year: 2026,
    category: 'Adventure',
    price: 18950,
    image: '/src/assets/images/bike_adventure_tourer_1797762178830.jpg',
    imageAlt: 'Atlas 1200 Nomad slate and titanium adventure touring motorcycle with spoked wheels and top case',
    summary:
      'Long-travel dual-sport tourer built for continental highways, gravel passes, and multi-day expedition luggage.',
    displacement: '1,198 cc',
    horsepower: 148,
    torque: '126 Nm @ 7,250 rpm',
    weight: '216 kg (dry)',
    seatHeight: '850 / 870 mm',
    transmission: '6-speed w/ hill hold control',
    fuelCapacity: '23.0 L',
    engine: '1,198 cc Liquid-Cooled Inline-Triple',
    finishes: [
      { name: 'Slate / Desert Titanium', swatch: '#6b685f' },
      { name: 'Alpine Charcoal', swatch: '#2f353b' },
    ],
    highlights: [
      'Cross-spoked tubeless adventure wheels (21" / 18")',
      'Machined aluminum bash plate & crash bars',
      'Quick-mount expedition top case included',
      'Adjustable high-clarity touring windscreen',
    ],
  },
  {
    id: 'iron-1800-s',
    name: 'Vanguard 1800 Dark',
    series: 'Cruiser Series',
    year: 2026,
    category: 'Cruiser',
    price: 21400,
    image: '/src/assets/images/bike_modern_cruiser_1797762179944.jpg',
    imageAlt: 'Vanguard 1800 Dark gloss obsidian muscle cruiser with satin bronze twin exhaust headers',
    summary:
      'Low-slung modern power cruiser pairing effortless V-twin pull with satin bronze twin exhausts and deep black paint.',
    displacement: '1,790 cc',
    horsepower: 118,
    torque: '164 Nm @ 3,500 rpm',
    weight: '268 kg (dry)',
    seatHeight: '690 mm',
    transmission: '6-speed belt drive',
    fuelCapacity: '18.9 L',
    engine: '1,790 cc Air/Oil-Cooled 45° V-Twin',
    finishes: [
      { name: 'Gloss Obsidian / Bronze', swatch: '#141416' },
      { name: 'Satin Pewter', swatch: '#525257' },
    ],
    highlights: [
      'Satin bronze staggered dual exhaust headers',
      'Low 690 mm sculpted solo saddle',
      'Electronic cruise control & keyless ignition',
      'Wide 240 mm rear performance tire',
    ],
  },
  {
    id: 'volt-r1-gt',
    name: 'Volt R1 Electric',
    series: 'Zero-Emission Series',
    year: 2026,
    category: 'Electric',
    price: 17200,
    image: '/src/assets/images/bike_electric_commuter_1797762180806.jpg',
    imageAlt: 'Volt R1 Electric matte titanium silver urban performance electric motorcycle',
    summary:
      'Silent instant-torque electric sport commuter wrapped in brushed titanium bodywork with 210 km urban range.',
    displacement: '17.3 kWh',
    horsepower: 110,
    torque: '190 Nm (instant)',
    weight: '192 kg (curb)',
    seatHeight: '795 mm',
    transmission: 'Direct belt drive (clutchless)',
    fuelCapacity: '210 km range',
    engine: 'Permanent Magnet Mid-Drive Motor',
    finishes: [
      { name: 'Liquid Titanium', swatch: '#8b8f96' },
      { name: 'Graphite Matte', swatch: '#2a2d32' },
    ],
    highlights: [
      'DC fast charging: 20% to 80% in 28 minutes',
      'Regenerative braking tuned in 3 levels',
      'Zero scheduled oil or valve servicing',
      'Integrated LED projector headlamp & fairing',
    ],
  },
  {
    id: 'sovereign-900',
    name: 'Sovereign 900 GT',
    series: 'Modern Heritage',
    year: 2026,
    category: 'Heritage',
    price: 14600,
    image: '/src/assets/images/bike_cafe_racer_1797762179292.jpg',
    imageAlt: 'Sovereign 900 GT British racing green and brushed aluminum heritage cafe racer motorcycle',
    summary:
      'Timeless cafe racer proportions refined with a parallel-twin heartbeat, stitched espresso leather, and modern braking.',
    displacement: '900 cc',
    horsepower: 98,
    torque: '96 Nm @ 5,200 rpm',
    weight: '194 kg (dry)',
    seatHeight: '805 mm',
    transmission: '6-speed w/ assist clutch',
    fuelCapacity: '14.5 L',
    engine: '900 cc Liquid-Cooled 270° Twin',
    finishes: [
      { name: 'British Racing Green', swatch: '#183d2c' },
      { name: 'Brushed Alloy / Black', swatch: '#6a6d70' },
    ],
    highlights: [
      'Hand-brushed aluminum center tank stripe',
      'Quilted espresso saddle leather seat',
      'Dual analog-inspired digital tachometer pods',
      'Clip-on bars & bar-end machined mirrors',
    ],
  },
];

export const HERO_MOTORCYCLE = MOTORCYCLES[0];

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
