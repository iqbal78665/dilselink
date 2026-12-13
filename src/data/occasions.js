export const GENERATED_IMAGES = {
  birthday: '/src/assets/images/polaroid_birthday_cake_1797097260085.jpg',
  girlfriend: '/src/assets/images/polaroid_couple_sunset_1797097260123.jpg',
  bestfriend: '/src/assets/images/polaroid_bestfriends_coffee_1797097260300.jpg',
  anniversary: '/src/assets/images/polaroid_anniversary_keepsakes_1797097260120.jpg',
  proposal: '/src/assets/images/polaroid_proposal_roses_1797097259647.jpg',
  puzzle: '/src/assets/images/polaroid_puzzle_meadow_1797097260730.jpg',
};

export const OCCASIONS = [
  {
    id: 'birthday',
    label: 'Birthday',
    shortLabel: 'Birthday',
    cardTitle: 'Birthday Keepsake',
    polaroidCaption: 'Make a wish first',
    description: 'A glowing birthday cake candle to blow out, blooming heart tree, and a wax-sealed letter.',
    tapeTint: 'rgba(253, 230, 138, 0.72)',
    tilt: '-2.5deg',
    accent: '#7e1d4b',
    image: GENERATED_IMAGES.birthday,
    defaultStages: ['candle', 'tree', 'letter'],
    defaultMessage:
      "Happy Birthday! Another year of late-night laughs, spontaneous coffee runs, and moments I wouldn't trade for anything. Make a quiet wish before you finish reading—I hope this year brings you everything you've been hoping for.",
    defaultPinHint: 'Your birth year or our lucky 4 digits',
    defaultPhotos: [
      { url: GENERATED_IMAGES.birthday, caption: 'Your birthday wish' },
      { url: GENERATED_IMAGES.bestfriend, caption: 'Afternoon coffee & cake' },
    ],
  },
  {
    id: 'girlfriend',
    label: 'Girlfriend',
    shortLabel: 'Girlfriend',
    cardTitle: 'Museum of Us',
    polaroidCaption: 'Museum of Us',
    description: 'Cupid’s bow mini-game, your favorite polaroid memories, and a keepsake letter.',
    tapeTint: 'rgba(245, 235, 224, 0.85)',
    tilt: '2deg',
    accent: '#7e1d4b',
    image: GENERATED_IMAGES.girlfriend,
    defaultStages: ['bow', 'gallery', 'tree', 'letter'],
    defaultMessage:
      'Every ordinary Tuesday feels softer because you are in it. I tucked a few of my favorite memories of us inside this little link so you always have them in your pocket whenever you need a smile.',
    defaultPinHint: 'The month & day we first met (e.g. 1402)',
    defaultPhotos: [
      { url: GENERATED_IMAGES.girlfriend, caption: 'Sparklers at dusk' },
      { url: GENERATED_IMAGES.proposal, caption: 'Roses on our table' },
      { url: GENERATED_IMAGES.puzzle, caption: 'Sunday meadow picnic' },
    ],
  },
  {
    id: 'bestfriend',
    label: 'Best friend',
    shortLabel: 'Best friend',
    cardTitle: 'Best Friend Capsule',
    polaroidCaption: 'Always in my corner',
    description: 'Bloom a heart-balloon tree, unlock shared Polaroids, and read a real thank-you note.',
    tapeTint: 'rgba(254, 215, 170, 0.75)',
    tilt: '-1.8deg',
    accent: '#d97706',
    image: GENERATED_IMAGES.bestfriend,
    defaultStages: ['tree', 'gallery', 'letter'],
    defaultMessage:
      'To the person who answers every chaotic voice note and knows my coffee order better than I do: thank you for showing up, laughing too loud with me, and making life lighter every single week.',
    defaultPinHint: 'The year we became inseparable',
    defaultPhotos: [
      { url: GENERATED_IMAGES.bestfriend, caption: 'Our weekend ritual' },
      { url: GENERATED_IMAGES.puzzle, caption: 'No plans, just sunshine' },
    ],
  },
  {
    id: 'anniversary',
    label: 'Anniversary',
    shortLabel: 'Anniversary',
    cardTitle: 'Anniversary Archive',
    polaroidCaption: 'Still my favorite',
    description: 'Unlock with a milestone PIN, bloom the keepsake tree, and break the crimson wax seal.',
    tapeTint: 'rgba(253, 230, 138, 0.7)',
    tilt: '2.4deg',
    accent: '#7e1d4b',
    image: GENERATED_IMAGES.anniversary,
    defaultStages: ['bow', 'tree', 'gallery', 'letter'],
    defaultMessage:
      'Happy Anniversary. Looking back at how far we have come, my favorite part is still the quiet moments—morning tea, inside jokes nobody else understands, and building our story one small day at a time.',
    defaultPinHint: 'Our anniversary date (DDMM)',
    defaultPhotos: [
      { url: GENERATED_IMAGES.anniversary, caption: 'Pressed flowers & letters' },
      { url: GENERATED_IMAGES.girlfriend, caption: 'Golden hour together' },
    ],
  },
  {
    id: 'proposal',
    label: 'Proposal',
    shortLabel: 'Proposal',
    cardTitle: 'The Big Question',
    polaroidCaption: 'Say yes?',
    description: 'Shoot Cupid’s golden arrow, bloom the rose-heart tree, and reveal the question inside.',
    tapeTint: 'rgba(245, 235, 224, 0.85)',
    tilt: '-2.2deg',
    accent: '#65143b',
    image: GENERATED_IMAGES.proposal,
    defaultStages: ['bow', 'tree', 'letter'],
    defaultMessage:
      'From the very first walk we took, everything started making sense. I wanted to ask you in a way you can keep forever—will you spend all our tomorrows with me?',
    defaultPinHint: 'Our special 4-digit date',
    defaultPhotos: [
      { url: GENERATED_IMAGES.proposal, caption: 'Candlelight & roses' },
      { url: GENERATED_IMAGES.girlfriend, caption: 'Us, always' },
    ],
  },
  {
    id: 'apology',
    label: 'Apology',
    shortLabel: 'Apology',
    cardTitle: 'Peace Offering',
    polaroidCaption: 'I am really sorry',
    description: 'An origami-inspired honest note with a gentle heart tree and a handwritten apology.',
    tapeTint: 'rgba(245, 235, 224, 0.8)',
    tilt: '1.6deg',
    accent: '#7e1d4b',
    image: GENERATED_IMAGES.anniversary,
    defaultStages: ['tree', 'letter'],
    defaultMessage:
      'I messed up, and I hate that I hurt you. You deserve patience, honesty, and someone who listens before speaking. Take all the time you need—I just wanted you to know how deeply sorry I am.',
    defaultPinHint: 'A number only we know',
    defaultPhotos: [
      { url: GENERATED_IMAGES.anniversary, caption: 'Written with a quiet heart' },
    ],
  },
  {
    id: 'puzzle',
    label: 'Photo puzzle',
    shortLabel: 'Photo puzzle',
    cardTitle: 'Memory Puzzle',
    polaroidCaption: 'Slide to unlock',
    description: 'Turn any favorite photo into a tactile 3×3 sliding tile puzzle before the final letter.',
    tapeTint: 'rgba(209, 250, 229, 0.74)',
    tilt: '-1.5deg',
    accent: '#d97706',
    image: GENERATED_IMAGES.puzzle,
    defaultStages: ['puzzle', 'letter'],
    defaultMessage:
      'You put the pieces back together! Just like this photo, every scattered moment with you turns into my favorite picture once it clicks into place.',
    defaultPinHint: 'Optional 4-digit secret PIN',
    defaultPhotos: [
      { url: GENERATED_IMAGES.puzzle, caption: 'Our meadow afternoon' },
    ],
  },
];

export function getOccasionById(id) {
  return OCCASIONS.find((item) => item.id === id) || OCCASIONS[0];
}
