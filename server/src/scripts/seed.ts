import { assertRequiredEnv } from '../config/env.js';
import { getSupabaseClient } from '../config/supabase.js';
import type { ProductWriteInput } from '../types/domain.types.js';

const SEED_PRODUCTS: ProductWriteInput[] = [
  {
    name: 'Field Rangefinder Camera',
    description:
      'Compact machined aluminum digital rangefinder with full-frame CMOS sensor and tactile manual shutter dial.',
    code: 1001,
    photo:
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    price: 1290,
    stock: 8,
    category: 'Cameras',
  },
  {
    name: '35mm Prime Optical Lens',
    description:
      'Fast f/1.8 aspherical glass lens with weather-sealed brass mount and linear manual focus ring.',
    code: 1002,
    photo:
      'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?auto=format&fit=crop&w=900&q=80',
    price: 540,
    stock: 11,
    category: 'Cameras',
  },
  {
    name: 'Studio Reference Headphones',
    description:
      'Open-back planar magnetic headphones engineered for neutral acoustic monitoring and long studio sessions.',
    code: 1003,
    photo:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    price: 340,
    stock: 15,
    category: 'Headphones',
  },
  {
    name: 'Noise-Isolating Travel Earbuds',
    description:
      'Compact wireless in-ear monitors with adaptive acoustic cancellation and 32-hour anodized charging case.',
    code: 1004,
    photo:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    price: 220,
    stock: 24,
    category: 'Headphones',
  },
  {
    name: 'Workstation Laptop 14"',
    description:
      'Unibody aluminum 14-inch portable workstation with matte anti-glare display and 18-hour battery.',
    code: 1005,
    photo:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    price: 1650,
    stock: 6,
    category: 'Laptops',
  },
  {
    name: 'Portable DAC & Desktop Synthesizer',
    description:
      'Pocket-sized digital audio converter and step sequencer housed in bead-blasted aluminum.',
    code: 1006,
    photo:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    price: 295,
    stock: 14,
    category: 'Electronics',
  },
  {
    name: 'Smart E-Ink Desk Clock',
    description:
      'High-contrast paper-white e-ink desk instrument displaying time, barometric trend, and room humidity.',
    code: 1007,
    photo:
      'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?auto=format&fit=crop&w=900&q=80',
    price: 135,
    stock: 20,
    category: 'Electronics',
  },
  {
    name: 'Precision Mechanical Keyboard',
    description:
      'Low-profile 75 percent wireless mechanical keyboard with dye-sublimated PBT keycaps and rotary encoder.',
    code: 1008,
    photo:
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80',
    price: 210,
    stock: 12,
    category: 'Accessories',
  },
  {
    name: 'Anodized Task Lamp',
    description:
      'Articulated desk luminaire in matte graphite aluminum with flicker-free warm-to-cool rotary dimmer.',
    code: 1009,
    photo:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    price: 185,
    stock: 22,
    category: 'Home',
  },
  {
    name: 'Pour-Over Thermal Carafe Set',
    description:
      'Double-walled borosilicate glass brewer and brushed stainless dripper for clean manual extraction.',
    code: 1010,
    photo:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
    price: 92,
    stock: 18,
    category: 'Home',
  },
  {
    name: 'Single-Origin Whole Bean Roast',
    description:
      'Washed high-altitude Ethiopian whole bean coffee with crisp bergamot and toasted cacao notes, 500g.',
    code: 1011,
    photo:
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80',
    price: 28,
    stock: 40,
    category: 'Food',
  },
  {
    name: 'Industrial Design Monograph',
    description:
      'Hardcover visual archive of functionalist household instruments and product systems from 1955 to 1995.',
    code: 1012,
    photo:
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80',
    price: 68,
    stock: 30,
    category: 'Books',
  },
  {
    name: 'Technical Ripstop Overshirt',
    description:
      'Water-repellent Japanese nylon-cotton overshirt with concealed snap placket and utility chest pockets.',
    code: 1013,
    photo:
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
    price: 165,
    stock: 16,
    category: 'Clothes/Shoes',
  },
  {
    name: 'Botanical Cedar Hand Wash',
    description:
      'Refillable amber glass apothecary wash formulated with cold-pressed cedarwood and hinoki oil, 500ml.',
    code: 1014,
    photo:
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80',
    price: 38,
    stock: 35,
    category: 'Beauty/Health',
  },
  {
    name: 'Insulated Titanium Training Bottle',
    description:
      'Ultralight 750ml brushed titanium hydration vessel with leakproof loop cap for gym and trail.',
    code: 1015,
    photo:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    price: 64,
    stock: 27,
    category: 'Sports',
  },
  {
    name: 'Ultralight Daypack 22L',
    description:
      'Weatherproof ripstop commuter and trail pack with suspended 16-inch laptop compartment.',
    code: 1016,
    photo:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    price: 145,
    stock: 19,
    category: 'Outdoor',
  },
];

async function runSeed(): Promise<void> {
  assertRequiredEnv();
  const db = getSupabaseClient();

  const { data: existing, error: fetchError } = await db
    .from('products')
    .select('code');

  if (fetchError) {
    console.error(
      `Failed to query products table (${fetchError.code ?? 'error'}): ${fetchError.message}`
    );
    console.error(
      'Make sure you ran server/supabase/migrations/001_initial_schema.sql in your Supabase SQL Editor first.'
    );
    process.exit(1);
  }

  const existingCodes = new Set((existing ?? []).map((row) => row.code));
  const toInsert = SEED_PRODUCTS.filter((item) => !existingCodes.has(item.code));

  if (toInsert.length === 0) {
    console.log(
      `All ${SEED_PRODUCTS.length} seed products are already present in Supabase.`
    );
    return;
  }

  const { data: inserted, error: insertError } = await db
    .from('products')
    .insert(toInsert)
    .select('id, name, category, price');

  if (insertError) {
    console.error(`Failed to insert seed products: ${insertError.message}`);
    process.exit(1);
  }

  console.log(
    `Inserted ${inserted?.length ?? 0} products across ${new Set(toInsert.map((p) => p.category)).size} categories:`
  );
  for (const row of inserted ?? []) {
    console.log(`  - [${row.category}] ${row.name} ($${row.price})`);
  }
}

void runSeed();
