/**
 * EVERYTHING GUESTS READ LIVES IN THIS FILE.
 * Photos live in /public/photos. `aspect` is the photo's width ÷ height.
 */

export type Celebration = {
  id: string;
  title: string;
  meaning: string;
  day: string;
  time: string;
  venue: string;
  dress: string;
  swatches: string[];
  tint: string;
  photo: string;
};

export type DishKind = 'pickle' | 'chips' | 'mound' | 'vadai' | 'appalam' | 'rice' | 'bowl';

export const wedding = {
  /** Shown on the opening screen while details are still missing. Set to '' when everything is final. */
  draftNote: "Draft — the bride's family details are still to be added",

  couple: {
    first: 'Ashokkumar',
    second: 'Aarnika',
    monogram: 'A & A',
    eyebrowTamil: 'திருமண அழைப்பிதழ்',
    eyebrow: 'With the blessings of our elders',
    welcome: 'invite you to celebrate their wedding',
    photo: '/photos/couple.jpg',
    photoAspect: 900 / 1600,
  },

  families: [
    {
      side: "The groom's family",
      lines: ['Thiru. K. Kumaravel & Thirumathi. K. Sudha', 'Brother: N.K.K. Vinothkumar'],
      of: 'Ashokkumar',
    },
    {
      side: "The bride's family",
      // TODO: replace with the bride's parents' names when they are shared.
      lines: ['Family details to be added'],
      of: 'Aarnika',
    },
  ],

  invitation: [
    'With joy in our hearts and the grace of the Almighty,',
    'we request the honour of your presence',
    'at the wedding of our children.',
  ],

  /** One record drives the countdown and both calendar buttons. Keep the +05:30 offset for India. */
  ceremony: {
    title: 'Ashokkumar & Aarnika — Muhurtham',
    start: '2027-02-18T06:30:00+05:30',
    end: '2027-02-18T07:30:00+05:30',
    city: 'Harur',
    dateLine: 'Thursday · 18 February 2027 · Harur',
    medallions: [
      { label: 'Day', value: 'Thursday' },
      { label: 'Date', value: '18' },
      { label: 'Month', value: 'February 2027' },
      { label: 'Muhurtham', value: '6:30 – 7:30 AM' },
      { label: 'Place', value: 'Harur' },
    ],
  },

  ascent: ['Tier upon tier, every blessing we were ever given', 'has led the two of us to this doorway.'],

  celebrations: [
    {
      id: 'reception',
      title: 'Reception',
      meaning: 'An evening of music, dinner and blessings.',
      day: 'Wednesday, 17 February',
      time: '6:30 PM',
      venue: 'N.N Mahal, Harur',
      dress: 'Evening festive — teal, ivory and gold',
      swatches: ['#0f4a4f', '#e8d7a6', '#c9a227'],
      tint: '#1f8a8f',
      photo: '/photos/event-reception.svg',
    },
    {
      id: 'muhurtham',
      title: 'Muhurtham',
      meaning: 'The sacred knot is tied at the auspicious hour.',
      day: 'Thursday, 18 February',
      time: '6:30 – 7:30 AM',
      venue: 'N.N Mahal, Harur',
      dress: 'Traditional silk — sarees and veshti',
      swatches: ['#a01f2d', '#d9a441', '#2e6b3f'],
      tint: '#f08a2e',
      photo: '/photos/event-muhurtham.svg',
    },
  ] as Celebration[],

  venue: {
    name: 'N.N Mahal',
    address: ['12/151, River Side St, Periyar Nagar', 'Harur, Tamil Nadu 636903'],
    mapUrl: 'https://share.google/oVu334JbbynecXNuJ',
    contactName: 'Udhavum Karangal',
    phone: '+917418454875',
    phoneLabel: '74184 54875',
    whatsapp: '917418454875',
    travel: [] as string[],
  },

  story: [
    { title: 'Same class, same batch', when: 'PSG College of Technology · Coimbatore', copy: 'Two students of EEE (SW), in the same class and the same batch for everything.', photo: '/photos/story-1.jpg', aspect: 900 / 1600, alt: 'Ashokkumar and Aarnika taking a selfie together' },
    { title: 'Friends', when: 'First', copy: 'It began with sharing study materials.', photo: '/photos/story-2.jpg', aspect: 1200 / 1600, alt: 'The two of them about to high-five in the hills' },
    { title: 'Best friends', when: 'Then', copy: 'Side by side through every class, every exam and every plan.', photo: '/photos/story-3.jpg', aspect: 1200 / 1600, alt: 'The two of them laughing together in the hills' },
    { title: 'In love', when: 'And then', copy: 'Somewhere along the way, friendship became something more.', photo: '/photos/story-4.jpg', aspect: 1600 / 900, alt: 'Aarnika opening a gift box beside Ashokkumar' },
    { title: 'Life partners', when: '18 February 2027 · Harur', copy: "From sharing study materials to sharing our lives, as each other's better half.", photo: '/photos/story-5.jpg', aspect: 1200 / 1600, alt: 'The couple smiling at a jewellery shop' },
  ],

  /** Extra photographs that appear only in the gallery, after the story photos. */
  extraPhotos: [
    { photo: '/photos/extra-1.jpg', caption: 'A gift, opened', alt: 'Aarnika looking into a gift box beside Ashokkumar' },
    { photo: '/photos/extra-2.jpg', caption: 'In the hills', alt: 'The couple talking with tea hills behind them' },
    { photo: '/photos/couple.jpg', caption: 'Ashokkumar & Aarnika', alt: 'The couple sitting together with a forested hill behind them' },
  ],

  /** x / z are positions on the banana leaf (−1…1 left to right, −1 top edge … 1 bottom edge; 0 is the centre rib). */
  feast: [
    { name: 'Uppu & Oorugai', description: 'Salt and mango pickle, placed first at the top corner.', kind: 'pickle', x: -0.84, z: -0.36, color: '#b8281c', size: 1 },
    { name: 'Vazhakkai Chips', description: 'Crisp raw-banana chips.', kind: 'chips', x: -0.62, z: -0.2, color: '#eac23c', size: 1 },
    { name: 'Beans Poriyal', description: 'Beans tossed with coconut and mustard seed.', kind: 'mound', x: -0.46, z: -0.62, color: '#55772f', size: 1 },
    { name: 'Aviyal', description: 'Vegetables in coconut and curd.', kind: 'mound', x: -0.12, z: -0.68, color: '#e9e2c4', size: 1.05 },
    { name: 'Poosanikai Kootu', description: 'Ash gourd and lentils, gently spiced.', kind: 'mound', x: 0.22, z: -0.7, color: '#d9b23e', size: 1.05 },
    { name: 'Medhu Vadai', description: 'Crisp outside, soft inside.', kind: 'vadai', x: -0.2, z: -0.24, color: '#a05f24', size: 1 },
    { name: 'Appalam', description: 'A fried lentil crisp at the edge of the leaf.', kind: 'appalam', x: -0.3, z: 0.46, color: '#ecd08f', size: 1 },
    { name: 'Sadam with Sambar', description: 'Steamed rice with ghee, then sambar.', kind: 'rice', x: 0.3, z: 0.5, color: '#fbf8ee', size: 1 },
    { name: 'Paal Payasam', description: 'Slow-cooked milk and rice, to end on something sweet.', kind: 'bowl', x: 0.78, z: 0.46, color: '#f6efdc', size: 1 },
  ] as { name: string; description: string; kind: DishKind; x: number; z: number; color: string; size: number }[],

  closing: {
    line: 'Until we meet at N.N Mahal',
    signOff: 'With love — the families of Ashokkumar and Aarnika',
    credits: '',
  },
};

export const chapters = [
  'Lantern Opening',
  'The Gopuram',
  'The Ascent',
  'The Threshold',
  'The Pillar Hall',
  'Our Story',
  'Muhurtham',
  'The Celebrations',
  'The Venue',
  'The Feast',
  'Shower Your Blessings',
  'A Thousand Lamps',
];
