export const LANGUAGES = ['EN', 'ID'];

export const DRIVER = {
  monogram: 'XD',
  fullName: 'Xavier Dickinson',
  email: 'xavierdickinsonmotorsports@gmail.com',
  primaryCta: 'SCOUT & SPONSOR INQUIRY',
  tagline: 'Chasing consistency, podium pace, and the next step toward',
  scrambleKeyword: 'Indonesian F4',
  heroImage: '/images/xav-10.jpg',
  heroImageAlt: 'Xavier Dickinson accelerating down the Barcode Gokart circuit with headlights illuminated',

  generalInfo: [
    { label: 'Full name', value: 'Xavier Dickinson' },
    { label: 'Base', value: 'Indonesia' },
    { label: 'Target category', value: 'Indonesian F4' },
  ],
  stats: [
    { label: 'SWS Podiums', prefix: '', value: 3 },
    { label: 'Best Qualifying', prefix: 'P', value: 2 },
    { label: 'Best Race Finish', prefix: 'P', value: 2 },
    { label: 'Race Wins', prefix: '', value: 0 },
  ],
  racingTeam: {
    name: 'Barcode Gokart',
    category: 'SWS Group B Senior',
  },
};

export const CHAPTERS = [
  { id: 'chapter-01', index: '01', title: 'THE DRIVER' },
  { id: 'chapter-02', index: '02', title: 'PODIUM ARCHIVE' },
  { id: 'chapter-03', index: '03', title: 'MOTORSPORT VISION' },
  { id: 'chapter-04', index: '04', title: 'THE WORLD OF RACING' },
  { id: 'chapter-05', index: '05', title: 'LIFE AS A DRIVER' },
  { id: 'night-gallery', index: '06', title: 'TRACK GALLERY' },
  { id: 'contact', index: '07', title: 'SCOUT & SPONSOR INQUIRY' },
];

export const HELMETS = [
  {
    id: 'helmet-front',
    label: 'ESWS Senior R17 (Front View)',
    image: '/images/xav-13.jpg',
    alt: 'Front cockpit view of Xavier Dickinson in his black and neon yellow helmet',
  },
  {
    id: 'helmet-side',
    label: 'ESWS Senior R17 (Side Profile)',
    image: '/images/xav-14.jpg',
    alt: 'Side profile close-up of Xavier Dickinson wearing his neon yellow and black helmet',
  },
  {
    id: 'helmet-pits',
    label: 'Grid Preparation (Pit Lane)',
    image: '/images/xav-09.jpg',
    alt: 'Overhead view of Xavier Dickinson preparing in the kart along the pit lane',
  },
];

export const CHAPTER_01 = {
  eyebrow: 'THE DRIVER',
  lead: 'Progression is earned lap by lap. Three SWS Group B Senior Finals podiums at Barcode Gokart show the foundation is built.',
  portrait: '/images/xav-11.jpg',
  portraitAlt: 'Portrait action shot of Xavier Dickinson entering a corner with kart headlights shining',
  paragraphs: [
    'Xavier Dickinson is an Indonesian karter competing in the SWS Group B Senior Finals at Barcode Gokart, focused on sharpening racecraft, overtaking precision, and qualifying consistency.',
    'The objective is clear: transition from competitive senior karting into formula cars, beginning with Indonesian F4.',
  ],
};

export const MARQUEES = {
  first: {
    text: 'THREE PODIUMS BUILT ON RACE PACE AND DISCIPLINE',
    image: '/images/xav-04.jpg',
    alt: 'Panning speed shot of Xavier Dickinson crossing white track markings at Barcode Gokart',
  },
  second: {
    text: 'EYES ON FORMULA MOTORSPORTS AND INDONESIAN F4',
    image: '/images/xav-14.jpg',
    alt: 'Close-up helmet profile of Xavier Dickinson under dark indoor circuit lighting',
  },
};

export const PODIUM_SHOWCASE = [
  {
    id: 'round-15',
    badge: 'Barcode Gokart SWS Group B Senior Final',
    title: 'ROUND 15',
    result: 'Qualifying: P2  /  Race Result: P2 (Podium)',
    location: 'Barcode Gokart',
    image: '/images/xav-06.jpg',
    alt: 'Xavier Dickinson carving through the apex during Barcode Gokart competition',
    summary: 'Front-row qualifying performance converted into a composed P2 podium finish.',
  },
  {
    id: 'round-17',
    badge: 'Barcode Gokart SWS Group B Senior Final',
    title: 'ROUND 17',
    result: 'Qualifying: P4  /  Race Result: P3 (Podium)',
    location: 'Barcode Gokart',
    image: '/images/xav-17.jpg',
    alt: 'Xavier Dickinson leading rival karts down the straight at ESWS Senior Round 17',
    summary: 'Started fourth on the grid and climbed onto the podium through close pack battles.',
  },
  {
    id: 'round-20',
    badge: 'Barcode Gokart SWS Group B Senior Final',
    title: 'ROUND 20',
    result: 'Qualifying: P6  /  Race Result: P3 (Podium, +3 gained)',
    location: 'Barcode Gokart',
    image: '/images/xav-16.jpg',
    alt: 'High-speed panning shot of Xavier Dickinson exiting the bend during Barcode ESWS Round 19 and 20',
    summary: 'Three overtakes from P6 on the grid to secure a third SWS Group B Senior podium.',
  },
];

export const ROAD_TO_F4_MILESTONES = [
  {
    id: 'milestone-r15',
    index: '01',
    kicker: 'VERIFIED PODIUM / STAGE 01',
    title: 'ROUND 15',
    series: 'Barcode Gokart SWS Group B Senior Finals',
    metrics: [
      { label: 'Qualifying', value: 'P2' },
      { label: 'Race Finish', value: 'P2' },
      { label: 'Grid Gain', value: '0 (Held P2)' },
    ],
    description:
      'Locked onto the front row in qualifying and held race pace across the entire final to bring home a clean P2 podium at Barcode Gokart.',
    image: '/images/xav-06.jpg',
    alt: 'Xavier Dickinson carving tightly through an apex during Barcode Gokart SWS Group B Senior Finals',
    caption: 'Barcode Gokart / Qualifying P2 / Race P2',
  },
  {
    id: 'milestone-r17',
    index: '02',
    kicker: 'VERIFIED PODIUM / STAGE 02',
    title: 'ROUND 17',
    series: 'Barcode Gokart SWS Group B Senior Finals',
    metrics: [
      { label: 'Qualifying', value: 'P4' },
      { label: 'Race Finish', value: 'P3' },
      { label: 'Grid Gain', value: '+1', accent: true },
    ],
    description:
      'Started from fourth on the grid, read traffic cleanly through close senior-pack battles, and gained a position to finish P3 on the podium.',
    image: '/images/xav-17.jpg',
    alt: 'Xavier Dickinson leading rival karts down the straight during Barcode Gokart Round 17',
    caption: 'Barcode Gokart / Qualifying P4 / Race P3',
  },
  {
    id: 'milestone-r20',
    index: '03',
    kicker: 'VERIFIED PODIUM / STAGE 03',
    title: 'ROUND 20',
    series: 'Barcode Gokart SWS Group B Senior Finals',
    metrics: [
      { label: 'Qualifying', value: 'P6' },
      { label: 'Race Finish', value: 'P3' },
      { label: 'Grid Gain', value: '+3', accent: true },
    ],
    description:
      'Recovered from sixth on the starting grid with three decisive overtakes under pressure, securing a third verified SWS Group B Senior Finals podium.',
    image: '/images/xav-16.jpg',
    alt: 'High-speed panning shot of Xavier Dickinson exiting the bend during Barcode ESWS Round 20',
    caption: 'Barcode Gokart / Qualifying P6 / Race P3',
  },
  {
    id: 'milestone-f4',
    index: '04',
    kicker: 'NEXT TARGET / SINGLE-SEATER STEP',
    title: 'NEXT TARGET',
    series: 'Formula Motorsports & Indonesian F4',
    metrics: [
      { label: 'Target Category', value: 'Indonesian F4', accent: true },
      { label: 'Foundation', value: '3 SWS Podiums' },
      { label: 'Status', value: 'Scout & Partner Ready' },
    ],
    description:
      'Focused progression from senior karting into single-seater formula racing, aligning physical conditioning, racecraft discipline, and Indonesian F4 test opportunities.',
    image: '/images/xav-10.jpg',
    alt: 'Xavier Dickinson accelerating down the Barcode Gokart circuit with headlights illuminated',
    caption: 'Single-Seater Progression / Indonesian F4',
  },
];

export const SWS_TELEMETRY_ROWS = [
  {
    round: 'Round 15',
    seriesVenue: 'Barcode Gokart SWS Group B Senior Finals',
    qualifying: 'P2',
    raceFinish: 'P2',
    gridGain: '0',
    positive: false,
  },
  {
    round: 'Round 17',
    seriesVenue: 'Barcode Gokart SWS Group B Senior Finals',
    qualifying: 'P4',
    raceFinish: 'P3',
    gridGain: '+1',
    positive: true,
  },
  {
    round: 'Round 20',
    seriesVenue: 'Barcode Gokart SWS Group B Senior Finals',
    qualifying: 'P6',
    raceFinish: 'P3',
    gridGain: '+3',
    positive: true,
  },
];

export const EDITORIAL_INTERLUDES = {
  mid: {
    id: 'interlude-01',
    image: '/images/xav-05.jpg',
    alt: 'High-angle track photograph of Xavier Dickinson holding a clean racing line off the corner',
    indexLabel: 'TRACK FRAME // 01',
    headline: 'BARCODE GOKART SENIOR FINALS',
    subcaption: 'CLEAN LINES, BRAKING DISCIPLINE, AND FORWARD PACE',
  },
  closing: {
    id: 'interlude-02',
    image: '/images/xav-08.jpg',
    alt: 'Spectators gathered behind track barriers as Xavier Dickinson races under night circuit lighting',
    indexLabel: 'TRACK FRAME // 02',
    headline: 'BUILT FOR INDONESIAN F4',
    subcaption: 'READY FOR TEAM EVALUATIONS AND PARTNERSHIPS',
  },
};

export const NAV_ITEMS = [
  {
    id: 'xd',
    label: 'XD',
    children: [
      { label: 'THE DRIVER', href: '/#chapter-01' },
      { label: 'LIFE AS A DRIVER', href: '/#chapter-05' },
    ],
  },
  {
    id: 'racing',
    label: 'RACING',
    children: [
      { label: 'PODIUM ARCHIVE', href: '/#chapter-02' },
      { label: 'TRACK GALLERY', href: '/#night-gallery' },
    ],
  },
  {
    id: 'connect',
    label: 'CONNECT',
    children: [
      { label: 'SCOUT & SPONSOR INQUIRY', href: '/#contact' },
      { label: 'PRIVACY POLICY', href: '/privacy' },
      { label: 'TERMS & CONDITIONS', href: '/terms' },
    ],
  },
];

export const FOOTER_LINKS = {
  primary: [
    { label: 'The Driver', href: '/#chapter-01' },
    { label: 'Podium Archive', href: '/#chapter-02' },
    { label: 'Life as a Driver', href: '/#chapter-05' },
  ],
  secondary: [
    { label: 'The World of Racing', href: '/#chapter-04' },
    { label: 'Track Gallery', href: '/#night-gallery' },
    { label: 'Scout & Sponsor Inquiry', href: '/#contact' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Driver Admin', href: '/admin' },
  ],
};
