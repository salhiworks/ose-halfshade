import type { Picture } from '@profitstudio/online-store-engine/react';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, alt: string, more: Partial<Picture> = {}, width = 1600, height = 2000): Picture => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height, ...more });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';

export default {
  sections: {
    header: { links: [{ href: '/collections/all', label: 'All plants' }, { href: '/collections/by-the-window', label: 'By the window' }, { href: '/collections/half-shade', label: 'Half shade' }, { href: '/collections/dark-corner', label: 'Dark corner' }] },
    lineup: {
      title: 'Find the plant that fits', body: 'They stand here at their true height, next to each other. Pick one by the space you have.', action: { href: '/collections/all', label: 'Shop all plants' },
      products: ['bird-of-paradise', 'fiddle-leaf-fig', 'areca-palm', 'monstera', 'birds-nest-fern', 'aloe', 'snake-plant', 'jade-plant', 'sweetheart-hoya'],
    },
    light: { title: 'Start with your light', places: [
      { collection: 'by-the-window', title: 'By the window', note: 'Sun for at least half the day', picture: pic('palm-room', 'An areca palm on a wooden floor in a patch of sunlight', { focalX: 0.4, focalY: 0.6 }, 2400, 3000) },
      { collection: 'half-shade', title: 'In half shade', note: 'Bright, but the sun never lands on it', picture: pic('bird-shade', 'A tall plant in front of a wall with the shadows of leaves on it', { focalX: 0.5, focalY: 0.4 }, 2400, 3000) },
      { collection: 'dark-corner', title: 'In a dark corner', note: 'You need a lamp to read there', picture: pic('velvet-room', 'A plant with velvet leaves on a small black table in a dark room', { focalX: 0.5, focalY: 0.5 }) },
    ] },
    first: { title: 'These four forgive you', action: { href: '/collections/all', label: 'See all plants' }, products: ['snake-plant', 'aloe', 'monstera', 'dragon-tree'] },
    night: { title: 'After dark', body: 'Velvet leaves in black pots, for rooms with the curtains half closed.', action: { href: '/collections/after-dark', label: 'See the dark ones' }, picture: pic('velvet-leaf', 'A heart-shaped velvet leaf with pale green veins, in front of black', {}, 2400, 3000) },
    arrive: { title: 'It arrives standing up', body: 'Every plant travels upright, in a box made for its height. If one is broken when you open it, send us a photograph and we send another.', action: { href: '/delivery', label: 'How delivery works' }, left: pic('hand-left', 'Two hands from the left, one holding a snake plant and one holding a small heart-shaped plant', {}, 1296, 2592), right: pic('hand-right', 'Two hands from the right, holding up a hanging plant', {}, 1392, 2784) },
    about: {
      title: 'Most homes are not greenhouses', picture: pic('palm-walk', 'A person in a black dress carrying a palm across a room, hidden behind its leaves'),
      body: p('Half shade is what gardeners call the place between sun and dark. It is also where most of us live: three metres from a window, next to a radiator, home at seven.', 'So we only sell plants that can take it. There are fourteen of them. We show each one at its true height and tell you how much light it really needs.', 'If you are not sure, take the snake plant. Everybody starts with the snake plant.', SAMPLE),
    },
    promises: { delivery: 'Free over €75, in 2 to 4 days', returns: 'Arrives broken? We send another' },
    delivery: { title: 'Delivery', body: p(SAMPLE, 'We pack from Monday to Wednesday, so that no plant spends the weekend in a van. The Netherlands and Belgium take two to three days. Germany, Luxembourg and France take three to four.', 'Delivery is free from €75. Below that it costs €7.95, or €11.95 to Germany, Luxembourg and France. You see the exact price before you order.', 'When it freezes we wait for a milder day and write to you first.') },
    returns: { title: 'If something is wrong', body: p(SAMPLE, 'A plant that arrives broken, frozen or very unhappy is replaced. Send us a photograph within three days.', 'Changed your mind? You have 14 days. Keep the box, because a plant needs it for the way back.') },
    privacy: { title: 'Privacy', body: p(SAMPLE, 'We keep what we need to send your order: your name, address, email and phone number. We do not sell it, and we do not use it for advertising.', 'Your basket stays in your own browser until you order.') },
    terms: { title: 'Terms', body: p(SAMPLE, 'Prices include VAT and the pot. An order is accepted when we confirm it by email.', 'Plants are alive, so leaves and heights differ a little from the pictures. A real shop that sends plants across borders in the EU needs plant passports. Check your duties before you open.') },
    footer: { line: 'Water less than you think.' },
  },
  aids: {},
  theme: { accent: '#17402a', fonts: 'Serif', corners: 'Soft' },
};
