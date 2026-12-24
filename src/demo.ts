import type { SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';

const pic = (name: string, alt: string, width = 1600, height = 2000) => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const shot = (name: string, alt: string) => pic(name, alt);

interface Plant {
  slug: string; code: string; title: string; latin: string; description: string; look: string; stand?: [number, number];
  light: 'Full sun' | 'Bright, no direct sun' | 'Half shade' | 'A dark corner'; water: string; pets?: 'safe' | 'away'; pot: string; night?: true;
  sizes: { name?: string; cm: number; price: number; compareAt?: number; stock: number; weight: number }[]; shots: [string, string][];
}
const plant = (o: Plant): SeedProduct => ({
  slug: o.slug, title: o.title, subtitle: o.latin, description: o.description, productType: 'plant',
  attributes: {
    latin: o.latin, light: o.light, water: o.water, pot: o.pot, wall: o.night ? 'Night' : 'Day',
    ...(o.pets ? { pets: o.pets === 'safe' ? 'Listed as safe for cats and dogs' : 'Keep away from pets' } : {}), ...(o.stand ? { stand: pic(`stand-${o.slug}`, '', ...o.stand) } : {}),
  },
  options: o.sizes.length > 1 ? [{ name: 'Size', values: o.sizes.map((s) => s.name!) }] : [],
  variants: o.sizes.map((s, i) => ({ options: o.sizes.length > 1 ? [s.name!] : [], price: s.price, ...(s.compareAt ? { compareAt: s.compareAt } : {}), stock: s.stock, sku: `HS-${o.code}${o.sizes.length > 1 ? `-${i + 1}` : ''}`, weightGrams: s.weight, attributes: { height: s.cm } })),
  media: [shot(o.slug, o.look), ...o.shots.map(([n, alt]) => shot(n, alt))],
});
const satin = plant({
  slug: 'satin-pothos', code: 'SATIN', title: 'Satin pothos', latin: 'Scindapsus pictus', description: 'Silver patches on matte leaves. Put it up high and let it hang.', look: 'A satin pothos hanging over the sides of a charcoal pot', stand: [1600, 1848],
  light: 'Half shade', water: 'When the leaves start to curl', pets: 'away', pot: 'Stoneware, in charcoal or pale', sizes: [{ cm: 44, price: 2600, stock: 19, weight: 2400 }], shots: [['satin-leaf', 'Close view of a green leaf with silver patches']],
});

export default {
  settings: {
    storeName: 'Halfshade', contactEmail: 'hello@halfshade.example', currency: 'EUR', locale: 'en-IE', timeZone: 'Europe/Amsterdam', originCountry: 'NL',
    pickupEnabled: true, pickupName: 'The greenhouse', pickupAddress: 'Voorbeeldweg 8, 3511 Utrecht', pickupInstructions: 'Thursday to Saturday, 11 to 17. Bring a big bag.', acceptingOrders: 'open', lowStockThreshold: 4,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [
    { name: 'Netherlands and Belgium', areas: [{ country: 'NL' }, { country: 'BE' }], rates: [{ name: 'In a tall box', kind: 'flat', amount: 795, freeOver: 7500, estimateMinDays: 2, estimateMaxDays: 3 }, { name: 'Evening van', kind: 'flat', amount: 1450, estimateMinDays: 1, estimateMaxDays: 2 }] },
    { name: 'Germany, Luxembourg and France', areas: [{ country: 'DE' }, { country: 'LU' }, { country: 'FR' }], rates: [{ name: 'In a tall box', kind: 'flat', amount: 1195, freeOver: 7500, estimateMinDays: 3, estimateMaxDays: 4 }] },
  ],
  taxRates: [['NL', 210000], ['BE', 210000], ['DE', 190000], ['LU', 170000], ['FR', 200000]].map(([country, ratePpm]) => ({ country: country as string, ratePpm: ratePpm as number, label: 'VAT', appliesToShipping: true })),
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    plant({ slug: 'bird-of-paradise', code: 'BIRD', title: 'Bird of paradise', latin: 'Strelitzia nicolai', description: 'Leaves the size of an arm. Give it the best window in the house.', look: 'A tall bird of paradise in a cream pot', stand: [1460, 2108], light: 'Full sun', water: 'When the top 5 cm is dry', pets: 'away', pot: 'Matte cream, 32 cm wide',
      sizes: [{ name: 'Medium', cm: 110, price: 7900, stock: 14, weight: 9800 }, { name: 'Large', cm: 160, price: 14900, stock: 6, weight: 16500 }], shots: [['bird-room', 'The plant beside a dark curtain in evening light'], ['bird-leaf', 'Close view of a wide green leaf'], ['bird-hands', 'Two hands reaching for the leaves of the plant']] }),
    plant({ slug: 'fiddle-leaf-fig', code: 'FIG', title: 'Fiddle-leaf fig', latin: 'Ficus lyrata', description: 'A small tree with big leaves. Choose a spot and never move it again.', look: 'A fiddle-leaf fig with three stems in a white pot', stand: [1332, 2102], light: 'Bright, no direct sun', water: 'A full can every ten days', pets: 'away', pot: 'Matte white, 30 cm wide',
      sizes: [{ name: 'Medium', cm: 100, price: 6900, stock: 11, weight: 9000 }, { name: 'Large', cm: 140, price: 12900, stock: 5, weight: 14000 }], shots: [['fig-room', 'The fig in a bright living room, next to a white sofa'], ['fig-leaf', 'The veins of a fig leaf, very close'], ['fig-hold', 'A person holding the fig by its pot']] }),
    plant({ slug: 'areca-palm', code: 'PALM', title: 'Areca palm', latin: 'Dypsis lutescens', description: 'Turns any corner into a holiday. Rustles when you open the window.', look: 'An areca palm with many fine leaves in a white pot', stand: [1600, 2085], light: 'Bright, no direct sun', water: 'Keep the soil a little damp', pets: 'safe', pot: 'Matte white, 26 cm wide',
      sizes: [{ name: 'Medium', cm: 85, price: 4900, stock: 22, weight: 6200 }, { name: 'Large', cm: 120, price: 7500, stock: 9, weight: 9400 }], shots: [['palm-window', 'The palm in front of a bright window'], ['palm-walk', 'A person in a black dress carrying the palm across a room, hidden behind its leaves'], ['palm-stems', 'The yellow stems of the palm']] }),
    plant({ slug: 'monstera', code: 'MON', title: 'Monstera', latin: 'Monstera deliciosa', description: 'Every new leaf has more holes than the last one.', look: 'A monstera in a speckled stone pot', stand: [1600, 1799], light: 'Half shade', water: 'Once a week, less in winter', pets: 'away', pot: 'Speckled stoneware, 24 cm wide',
      sizes: [{ name: 'Medium', cm: 50, price: 2900, stock: 38, weight: 3400 }, { name: 'Large', cm: 75, price: 4500, stock: 24, weight: 5200 }], shots: [['monstera-room', 'The monstera on a wooden floor beside a curtain'], ['monstera-leaf', 'A dark monstera leaf with deep cuts'], ['monstera-hold', 'Two hands holding the monstera in a cream pot']] }),
    plant({ slug: 'birds-nest-fern', code: 'FERN', title: 'Bird’s nest fern', latin: 'Asplenium nidus', description: 'Wavy, glossy and happiest in a steamy bathroom.', look: 'A bird’s nest fern with wavy leaves in a speckled pot', stand: [1600, 1923], light: 'Half shade', water: 'Around the edge, not in the middle', pot: 'Pale stoneware, 20 cm wide',
      sizes: [{ cm: 55, price: 3200, stock: 17, weight: 3000 }], shots: [['fern-hold', 'Two hands lifting the fern in a ribbed white pot'], ['fern-leaf', 'A bright green fern leaf with a dark middle line'], ['fern-curl', 'A new fern leaf, still rolled up']] }),
    plant({ slug: 'aloe', code: 'ALOE', title: 'Aloe vera', latin: 'Aloe vera', description: 'Forgets you when you forget it. Loves a hot window sill.', look: 'An aloe vera with long pointed leaves in a cream pot', stand: [1600, 1890], light: 'Full sun', water: 'Every three weeks', pets: 'away', pot: 'Cream stoneware, 17 cm wide',
      sizes: [{ cm: 50, price: 2400, stock: 41, weight: 2300 }], shots: [['aloe-light', 'The aloe on a black table in stripes of sunlight'], ['aloe-arms', 'A person in a green shirt holding the aloe'], ['aloe-two', 'Two hands, each holding an aloe']] }),
    plant({ slug: 'dragon-tree', code: 'DRAGON', title: 'Dragon tree', latin: 'Dracaena', description: 'One thick stem, a head of loose leaves, no drama.', look: 'A small dragon tree in a cream pot', stand: [1600, 1902], light: 'Half shade', water: 'Every two weeks', pets: 'away', pot: 'Cream stoneware, 18 cm wide',
      sizes: [{ cm: 48, price: 3400, stock: 13, weight: 2700 }], shots: [['dragon-room', 'The dragon tree on a dark wooden table'], ['dragon-hold', 'Two hands holding up a dragon tree'], ['dragon-stem', 'The ringed green stem, close up']] }),
    plant({ slug: 'snake-plant', code: 'SNAKE', title: 'Snake plant', latin: 'Sansevieria cylindrica', description: 'Dark hallway, dry air, two weeks away. It does not mind.', look: 'A snake plant with round upright leaves in a cream pot', stand: [1600, 1817], light: 'A dark corner', water: 'Once a month', pets: 'away', pot: 'Cream stoneware, 18 cm wide',
      sizes: [{ cm: 45, price: 2600, stock: 52, weight: 2600 }], shots: [['snake-hold', 'A hand holding the snake plant in its pot']] }),
    plant({ slug: 'jade-plant', code: 'JADE', title: 'Jade plant', latin: 'Crassula ovata', description: 'Grows slowly into a tiny tree. Some of them outlive their owners.', look: 'A jade plant with thick round leaves in a dark green pot', stand: [1600, 1258], light: 'Full sun', water: 'When the leaves feel soft', pets: 'away', pot: 'Matte dark green, 21 cm wide',
      sizes: [{ cm: 38, price: 2800, stock: 16, weight: 3300 }], shots: [['jade-two', 'Two jade plants in dark green pots on wooden blocks'], ['jade-leaf', 'A thick jade leaf with small pale dots']] }),
    { ...satin, options: [{ name: 'Pot', values: ['Charcoal', 'Pale'], valueMeta: { values: [{ value: 'Charcoal', stand: pic('stand-satin-pothos', '', 1600, 1848) }] } }], variants: ['Charcoal', 'Pale'].map((x, i) => ({ ...satin.variants[0]!, options: [x], sku: `HS-SATIN-${i + 1}`, stock: i ? 19 : 0 })),
      attributes: Object.fromEntries(Object.entries(satin.attributes ?? {}).filter(([k]) => k !== 'stand')),
      media: [{ ...satin.media![0]!, option: { name: 'Pot', value: 'Charcoal' } }, { ...shot('satin-hold', 'A hand holding the satin pothos in a pale pot'), option: { name: 'Pot', value: 'Pale' } }, { ...shot('satin-shelf', 'The satin pothos hanging from a pale shelf'), option: { name: 'Pot', value: 'Pale' } }, satin.media![1]!] },
    plant({ slug: 'sweetheart-hoya', code: 'HOYA', title: 'Sweetheart hoya', latin: 'Hoya kerrii', description: 'One leaf, one heart. The easiest present in the shop.', look: 'A single heart-shaped leaf in a small cream pot', stand: [1473, 1259], light: 'Bright, no direct sun', water: 'Twice a month', pets: 'safe', pot: 'Cream stoneware, 8 cm wide',
      sizes: [{ cm: 18, price: 1200, stock: 88, weight: 500 }], shots: [['hoya-hold', 'An open hand with the small heart plant on it'], ['hoya-room', 'The heart plant on a wooden table, a sofa behind it'], ['hoya-leaf', 'The heart-shaped leaf, very close']] }),
    plant({ slug: 'swiss-cheese-vine', code: 'VINE', title: 'Swiss cheese vine', latin: 'Monstera adansonii', description: 'The monstera’s small cousin. Climbs when you give it a stick.', look: 'A small Swiss cheese vine in a dark stone pot, in front of black', light: 'Half shade', water: 'Once a week', pets: 'away', pot: 'Dark stone, 11 cm wide', night: true,
      sizes: [{ cm: 28, price: 2200, stock: 27, weight: 900 }], shots: [['vine-hold', 'A raised hand holding the vine in its dark pot'], ['vine-leaf', 'A long leaf with holes along the middle']] }),
    plant({ slug: 'velvet-philodendron', code: 'VELVET', title: 'Velvet philodendron', latin: 'Philodendron verrucosum', description: 'Dark velvet on top, wine red underneath. Touch it, gently.', look: 'A tattooed arm holding a velvet philodendron in a dark pot, in front of black', light: 'Half shade', water: 'Little and often', pets: 'away', pot: 'Dark stone, 13 cm wide', night: true,
      sizes: [{ cm: 35, price: 4800, stock: 3, weight: 1100 }], shots: [['velvet-leaf', 'A heart-shaped velvet leaf with pale green veins'], ['velvet-back', 'The red underside of a leaf'], ['velvet-room', 'The plant on a small black table']] }),
    plant({ slug: 'prayer-plant', code: 'PRAYER', title: 'Prayer plant', latin: 'Maranta leuconeura', description: 'Folds its leaves up every evening and opens them at breakfast.', look: 'Two hands holding a full prayer plant in a dark pot, in front of black', light: 'A dark corner', water: 'Keep the soil a little damp', pets: 'safe', pot: 'Dark stone, 13 cm wide', night: true,
      sizes: [{ cm: 30, price: 2400, stock: 21, weight: 1200 }], shots: [['prayer-leaf', 'A prayer plant leaf with dark green patches'], ['prayer-near', 'Young leaves in soft light']] }),
  ],
  collections: [
    { slug: 'all', position: 1, title: 'All plants', description: 'Fourteen plants, each in a pot that suits it.', products: ['bird-of-paradise', 'monstera', 'aloe', 'snake-plant', 'fiddle-leaf-fig', 'velvet-philodendron', 'birds-nest-fern', 'sweetheart-hoya', 'areca-palm', 'jade-plant', 'prayer-plant', 'dragon-tree', 'satin-pothos', 'swiss-cheese-vine'] },
    { slug: 'by-the-window', position: 2, title: 'By the window', description: 'For the places where you would like to read.', products: ['bird-of-paradise', 'areca-palm', 'fiddle-leaf-fig', 'aloe', 'jade-plant', 'sweetheart-hoya'] },
    { slug: 'half-shade', position: 3, title: 'In half shade', description: 'A few steps from the window, or behind a thin curtain.', products: ['monstera', 'birds-nest-fern', 'dragon-tree', 'satin-pothos', 'swiss-cheese-vine', 'velvet-philodendron'] },
    { slug: 'dark-corner', position: 4, title: 'In a dark corner', description: 'Hallways, shelves and north-facing rooms.', products: ['snake-plant', 'prayer-plant'] },
    { slug: 'after-dark', position: 5, title: 'After dark', description: 'Dark pots, and leaves that glow a little.', products: ['velvet-philodendron', 'prayer-plant', 'swiss-cheese-vine'] },
    { slug: 'cats', position: 6, title: 'Fine with cats', description: 'All three are on the ASPCA’s list of plants that are not toxic to cats and dogs.', products: ['areca-palm', 'sweetheart-hoya', 'prayer-plant'] },
  ],
  demoOrders: { count: 48, country: 'NL', cities: ['Utrecht', 'Amsterdam', 'Rotterdam', 'Haarlem'], postcodes: ['3511', '1012', '3011', '2011'] },
} satisfies StoreSeed;
