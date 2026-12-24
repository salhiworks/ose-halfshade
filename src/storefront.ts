import { collectionRef, defineStorefront, group, image, link, list, number, productRef, richText, select, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const goTo = (label: string, labelMax = 28) => link({ label, allow: ['internal'], labelMax });
const CUT = 'The plant with a transparent background (PNG or WebP), cut off right at its highest leaf, with a little shadow at the foot of the pot.';

export default defineStorefront({
  id: 'halfshade', name: 'Halfshade', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: {
      links: list(link({ label: 'Link', allow: ['internal'], labelMax: 20 }), { label: 'Links', min: 1, max: 5 }),
    } },
    lineup: { kind: 'section', label: 'Plants in a row', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: text({ label: 'Text', max: 140 }), action: goTo('Button'),
      products: list(productRef({ label: 'Plant', required: true }), { label: 'Plants, tallest first', min: 1, max: 14, help: 'They stand next to each other at their true height. A plant needs a cut-out picture and a height to join the row.' }),
    } },
    light: { kind: 'section', label: 'Shop by light', fields: {
      title: text({ label: 'Title', max: 60, required: true }),
      places: list(group({
        collection: collectionRef({ label: 'Collection', required: true }), title: text({ label: 'Name of the place', max: 24, required: true }), note: text({ label: 'Text', max: 80 }),
        picture: image({ label: 'Picture', aspect: '3:4', minWidth: 1000, alt: 'required', required: true }),
      }), { label: 'Places', min: 1, max: 4 }),
    } },
    first: { kind: 'section', label: 'Products on the first page', fields: {
      title: text({ label: 'Title', max: 50, required: true }), action: goTo('Link beside the title', 24),
      products: list(productRef({ label: 'Product', required: true }), { label: 'Products', min: 1, max: 8 }),
    } },
    night: { kind: 'section', label: 'One group, on black', fields: {
      title: text({ label: 'Title', max: 40, required: true }), body: text({ label: 'Text', max: 160, multiline: true }), action: goTo('Button'),
      picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1600, alt: 'required', help: 'One leaf or plant in front of black.' }),
    } },
    arrive: { kind: 'section', label: 'How it arrives', fields: {
      title: text({ label: 'Title', max: 50, required: true }), body: text({ label: 'Text', max: 240, multiline: true }), action: goTo('Link'),
      left: image({ label: 'Picture that comes in from the left', aspect: '1:2', minWidth: 900, alt: 'required', help: 'In front of the same wall colour as the shop, so that it has no edges.' }),
      right: image({ label: 'Picture that comes in from the right', aspect: '1:2', minWidth: 900, alt: 'required' }),
    } },
    about: { kind: 'section', label: 'About page', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }),
      picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1000, alt: 'required' }),
    } },
    delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    promises: { kind: 'section', label: 'Beside the button', fields: {
      delivery: text({ label: 'Delivery, in one line', max: 60 }), returns: text({ label: 'If it arrives damaged, in one line', max: 60 }),
    } },
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'Closing line', max: 80 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'lineup', 'light', 'first', 'night', 'arrive', 'footer'] },
    about: { path: '/about', sections: ['about'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises'] }, returns: { path: '/returns', sections: ['returns'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  productTypes: {
    plant: {
      label: 'Plant',
      attributes: {
        latin: text({ label: 'Botanical name', max: 60 }),
        light: select(['Full sun', 'Bright, no direct sun', 'Half shade', 'A dark corner'], { label: 'Light' }),
        water: text({ label: 'Water', max: 60 }),
        pets: select(['Listed as safe for cats and dogs', 'Keep away from pets'], { label: 'Pets', help: 'Look the plant up first, for example in the ASPCA list. Leave it empty when you are not sure.' }),
        pot: text({ label: 'The pot', max: 80 }),
        stand: image({ label: 'Cut-out', aspect: '3:4', minWidth: 700, alt: 'optional', help: `${CUT} It stands on the shop's wall at its true height. Without it, the first picture is shown.` }),
        wall: select(['Day', 'Night'], { label: 'Wall behind it', help: 'Night is for photographs in front of black.' }),
      },
      variantAttributes: { height: number({ label: 'Height with the pot', min: 1, max: 400, unit: 'cm' }) },
      options: { Size: {}, Pot: { meta: { stand: image({ label: 'Cut-out in this pot', aspect: '3:4', minWidth: 700, alt: 'optional' }) } } },
      gallery: { by: null, aspect: '4:5', minWidth: 800 },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#17402a', '#3b4216', '#5c2318', '#1c3a4a', '#26211c'], on: ['#c9bdae', '#f3efe8'], text: ['#f3efe8'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Serif', 'Plain'] },
    corners: { kind: 'choice', options: ['Soft', 'Round', 'Straight'] },
  },
});
