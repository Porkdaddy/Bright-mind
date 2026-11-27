export type ThemeId = 'botanical' | 'cottage' | 'ocean' | 'symphony';
export type GameType = 'pairs' | 'sequence' | 'story' | 'words' | 'mosaic' | 'missing';
export type MemoryDomain = 'short-term' | 'long-term';
export type ConfidenceRating = 'supported' | 'steady' | 'confident' | 'thriving';

export interface ThemeCardItem {
  id: string;
  label: string;
  category: string;
  symbol: string;
  clue: string;
  accentHex: string;
  /** Cards sharing the same similarGroup are visually similar look-alike cousins introduced on higher levels */
  similarGroup?: string;
  /** Subtle distinguishing badge shown on look-alike cards so keen observers can differentiate them */
  detailTag?: string;
}

export interface StoryRecallQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  gentleHint: string;
}

export interface StoryScenario {
  id: string;
  title: string;
  setting: string;
  narrative: string;
  keepsakes: string[];
  questions: StoryRecallQuestion[];
}

export interface WordAssociationItem {
  word: string;
  category: string;
  clue: string;
  relatedWords: string[];
  distractors: string[];
  /** Closer, trickier semantic distractors swapped in at Levels 3–5 */
  hardDistractors?: string[];
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  subtitle: string;
  description: string;
  heroImage: string;
  arenaBgLight: string;
  arenaBgDark: string;
  accentColor: string;
  badgeText: string;
  cards: ThemeCardItem[];
  /** Look-alike cousin cards introduced on Levels 3–5 to elevate visual discrimination */
  lookAlikeCards: ThemeCardItem[];
  stories: StoryScenario[];
  wordPuzzles: WordAssociationItem[];
}

export interface DifficultySpec {
  level: number;
  title: string;
  tagline: string;
  pairCount: number;
  lookAlikePairCount: number;
  previewSeconds: number;
  sequenceLength: number;
  sequenceSpeedMs: number;
  storyQuestionCount: number;
  wordCount: number;
  mosaicGridSize: number;
  mosaicLitCount: number;
  mosaicRounds: number;
  missingTrayCount: number;
  missingHiddenCount: number;
  useLookAlikes: boolean;
}

export const DIFFICULTY_SPECS: Record<number, DifficultySpec> = {
  1: {
    level: 1,
    title: 'Level 1 · Gentle Start',
    tagline: 'Calm, distinct cards with 4 pairs and generous preview time.',
    pairCount: 4,
    lookAlikePairCount: 0,
    previewSeconds: 4.5,
    sequenceLength: 3,
    sequenceSpeedMs: 850,
    storyQuestionCount: 2,
    wordCount: 4,
    mosaicGridSize: 3,
    mosaicLitCount: 3,
    mosaicRounds: 3,
    missingTrayCount: 4,
    missingHiddenCount: 1,
    useLookAlikes: false,
  },
  2: {
    level: 2,
    title: 'Level 2 · Steady Stride',
    tagline: '6 pairs with 1 gentle look-alike cousin pair to sharpen your eye.',
    pairCount: 6,
    lookAlikePairCount: 1,
    previewSeconds: 3.5,
    sequenceLength: 4,
    sequenceSpeedMs: 760,
    storyQuestionCount: 3,
    wordCount: 5,
    mosaicGridSize: 3,
    mosaicLitCount: 4,
    mosaicRounds: 3,
    missingTrayCount: 5,
    missingHiddenCount: 1,
    useLookAlikes: true,
  },
  3: {
    level: 3,
    title: 'Level 3 · Confident Focus',
    tagline: '8 pairs with 3 look-alike card families, quicker rhythm & trickier words.',
    pairCount: 8,
    lookAlikePairCount: 3,
    previewSeconds: 2.6,
    sequenceLength: 5,
    sequenceSpeedMs: 650,
    storyQuestionCount: 3,
    wordCount: 6,
    mosaicGridSize: 4,
    mosaicLitCount: 6,
    mosaicRounds: 3,
    missingTrayCount: 6,
    missingHiddenCount: 1,
    useLookAlikes: true,
  },
  4: {
    level: 4,
    title: 'Level 4 · Sharp Recall',
    tagline: '10 pairs packed with look-alike cousins, 7-step sequences & 2 missing items.',
    pairCount: 10,
    lookAlikePairCount: 4,
    previewSeconds: 2.0,
    sequenceLength: 7,
    sequenceSpeedMs: 560,
    storyQuestionCount: 4,
    wordCount: 7,
    mosaicGridSize: 4,
    mosaicLitCount: 7,
    mosaicRounds: 4,
    missingTrayCount: 7,
    missingHiddenCount: 2,
    useLookAlikes: true,
  },
  5: {
    level: 5,
    title: 'Level 5 · Master Sanctuary',
    tagline: '12 pairs featuring dense look-alike twins, 8-note melodies & 5×5 mosaics.',
    pairCount: 12,
    lookAlikePairCount: 6,
    previewSeconds: 1.5,
    sequenceLength: 8,
    sequenceSpeedMs: 490,
    storyQuestionCount: 4,
    wordCount: 8,
    mosaicGridSize: 5,
    mosaicLitCount: 9,
    mosaicRounds: 4,
    missingTrayCount: 8,
    missingHiddenCount: 2,
    useLookAlikes: true,
  },
};

/**
 * Selects a balanced deck of cards for a given difficulty level.
 * At Level 1, all cards are visually distinct.
 * As levels increase (2–5), visually similar look-alike cousin pairs are progressively woven in!
 */
export function buildDifficultyCardPool(theme: ThemeConfig, count: number, lookAlikePairs: number): ThemeCardItem[] {
  const chosen: ThemeCardItem[] = [];
  const usedIds = new Set<string>();

  // Step 1: Add requested look-alike pairs (each pair adds 1 base card + 1 look-alike cousin sharing similarGroup)
  const maxPairs = Math.min(lookAlikePairs, theme.lookAlikeCards.length, Math.floor(count / 2));
  for (let i = 0; i < maxPairs; i++) {
    const cousin = theme.lookAlikeCards[i];
    const baseMatch = theme.cards.find((c) => c.similarGroup && c.similarGroup === cousin.similarGroup && !usedIds.has(c.id));
    if (baseMatch && !usedIds.has(cousin.id) && chosen.length + 2 <= count) {
      chosen.push(baseMatch, cousin);
      usedIds.add(baseMatch.id);
      usedIds.add(cousin.id);
    }
  }

  // Step 2: Fill remaining slots with distinct cards from theme.cards
  for (const card of theme.cards) {
    if (chosen.length >= count) break;
    if (!usedIds.has(card.id)) {
      chosen.push(card);
      usedIds.add(card.id);
    }
  }

  // Step 3: Fallback from lookAlikeCards if still needed
  for (const card of theme.lookAlikeCards) {
    if (chosen.length >= count) break;
    if (!usedIds.has(card.id)) {
      chosen.push(card);
      usedIds.add(card.id);
    }
  }

  return chosen.slice(0, count);
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  botanical: {
    id: 'botanical',
    name: 'Sunlit Botanical Garden',
    subtitle: 'Wildflowers, Monarchs & Golden Morning Light',
    description:
      'Stroll along a warm stone garden path surrounded by golden sunflowers, fragrant lavender, and gentle monarch butterflies.',
    heroImage: '/src/assets/images/theme_botanical_garden_1794444503298.jpg',
    arenaBgLight: 'bg-[#F4F8F4]',
    arenaBgDark: 'dark:bg-[#0D2118]',
    accentColor: '#0F5132',
    badgeText: 'Nature & Calm',
    cards: [
      { id: 'sunflower', label: 'Golden Sunflower', category: 'Yellow Blossom', symbol: '🌻', clue: 'Tall yellow flower with a dark brown seed center', accentHex: '#D97706', similarGroup: 'yellow-flower', detailTag: 'Dark Center' },
      { id: 'rose', label: 'Climbing Rose', category: 'Red Blossom', symbol: '🌹', clue: 'Deep red layered petals blooming over the wooden arch', accentHex: '#E11D48', similarGroup: 'red-flower', detailTag: 'Layered Petals' },
      { id: 'lavender', label: 'Sweet Lavender', category: 'Garden Herb', symbol: '🌿', clue: 'Slender green sprig with fragrant meadow leaves', accentHex: '#15803D', similarGroup: 'green-leaf', detailTag: 'Tall Sprig' },
      { id: 'strawberry', label: 'Wild Strawberry', category: 'Garden Berry', symbol: '🍓', clue: 'Single heart-shaped red berry with tiny seeds', accentHex: '#DC2626', similarGroup: 'red-fruit', detailTag: 'Spotted Berry' },
      { id: 'monarch', label: 'Monarch Butterfly', category: 'Pollinator', symbol: '🦋', clue: 'Graceful wide wings resting on meadow flowers', accentHex: '#2563EB', similarGroup: 'winged-friend', detailTag: 'Wide Wings' },
      { id: 'robin', label: 'Songbird Robin', category: 'Garden Bird', symbol: '🐦', clue: 'Chirps a cheerful morning tune from the oak branch', accentHex: '#0284C7', similarGroup: 'garden-bird', detailTag: 'Blue Feather' },
      { id: 'watering_can', label: 'Copper Watering Can', category: 'Garden Tool', symbol: '🚿', clue: 'Kept beside the wooden bench to nourish seedlings', accentHex: '#0284C7' },
      { id: 'acorn', label: 'Oak Acorn', category: 'Tree Seed', symbol: '🌰', clue: 'Dropped from the ancient shade tree near the cottage gate', accentHex: '#92400E' },
      { id: 'honeybee', label: 'Garden Honeybee', category: 'Pollinator', symbol: '🐝', clue: 'Striped hummer gathering nectar from spring blossoms', accentHex: '#CA8A04' },
      { id: 'ladybug', label: 'Spotted Ladybug', category: 'Garden Friend', symbol: '🐞', clue: 'Tiny red beetle bringing good luck on a green leaf', accentHex: '#DC2626' },
      { id: 'tulip', label: 'Spring Tulip', category: 'Pink Blossom', symbol: '🌷', clue: 'Cup-shaped pink flower opening after April rain', accentHex: '#DB2777' },
      { id: 'chamomile', label: 'White Daisy', category: 'Meadow Blossom', symbol: '🌼', clue: 'Bright daisy petals with a sunny yellow heart', accentHex: '#65A30D' },
    ],
    lookAlikeCards: [
      { id: 'meadow_daisy', label: 'Meadow Daisy', category: 'Yellow Blossom', symbol: '🌼', clue: 'Smaller yellow-and-white blossom — look-alike cousin to Sunflower', accentHex: '#EAB308', similarGroup: 'yellow-flower', detailTag: 'Bright Center' },
      { id: 'hibiscus', label: 'Coral Hibiscus', category: 'Red Blossom', symbol: '🌺', clue: 'Wide open crimson bloom — look-alike cousin to Climbing Rose', accentHex: '#F43F5E', similarGroup: 'red-flower', detailTag: 'Open Bloom' },
      { id: 'clover', label: 'Four-Leaf Clover', category: 'Garden Herb', symbol: '🍀', clue: 'Lucky four-petaled green leaf — look-alike cousin to Lavender', accentHex: '#16A34A', similarGroup: 'green-leaf', detailTag: 'Four Leaves' },
      { id: 'cherries', label: 'Orchard Cherries', category: 'Garden Berry', symbol: '🍒', clue: 'Twin glossy red cherries on stems — look-alike cousin to Strawberry', accentHex: '#B91C1C', similarGroup: 'red-fruit', detailTag: 'Twin Stems' },
      { id: 'bumblebee', label: 'Meadow Bee', category: 'Pollinator', symbol: '🐝', clue: 'Striped pollinator — look-alike cousin to Monarch Butterfly', accentHex: '#D97706', similarGroup: 'winged-friend', detailTag: 'Striped Wings' },
      { id: 'dove', label: 'Garden Dove', category: 'Garden Bird', symbol: '🕊️', clue: 'Peaceful white bird — look-alike cousin to Songbird Robin', accentHex: '#64748B', similarGroup: 'garden-bird', detailTag: 'White Wing' },
    ],
    stories: [
      {
        id: 'botanical_story_1',
        title: 'Morning Tea by the Sunflower Arch',
        setting: 'Sunrise in the Botanical Sanctuary',
        narrative:
          'At 8:00 in the morning, Clara carried her **blue ceramic mug** down the **stone garden path**. She sat on the **cedar bench** beneath the blooming archway and watched **two monarch butterflies** land gently on the fragrant **purple lavender** while a **robin** sang from the oak tree.',
        keepsakes: ['Blue Ceramic Mug', 'Cedar Bench', 'Two Monarch Butterflies', 'Purple Lavender'],
        questions: [
          {
            id: 'q1',
            prompt: 'What did Clara carry with her down the stone garden path?',
            options: ['A blue ceramic mug', 'A yellow porcelain teapot', 'A green glass tumbler', 'A copper watering can'],
            correctAnswer: 'A blue ceramic mug',
            gentleHint: 'She was enjoying a warm morning drink at 8:00 AM.',
          },
          {
            id: 'q2',
            prompt: 'Where did the two monarch butterflies land?',
            options: ['On the purple lavender', 'On the climbing red roses', 'On the tall yellow sunflowers', 'On the oak tree branch'],
            correctAnswer: 'On the purple lavender',
            gentleHint: 'Think of the fragrant purple herb lining the stone path.',
          },
          {
            id: 'q3',
            prompt: 'Where did Clara sit to enjoy the morning sunshine?',
            options: ['On the cedar bench beneath the archway', 'On the stone steps by the gate', 'On a wicker chair on the porch', 'Inside the sunny greenhouse'],
            correctAnswer: 'On the cedar bench beneath the archway',
            gentleHint: 'It was tucked right under the flower-covered garden arch.',
          },
          {
            id: 'q4',
            prompt: 'Which bird was singing from the oak tree?',
            options: ['A robin', 'A white garden dove', 'A blue jay', 'A coastal gull'],
            correctAnswer: 'A robin',
            gentleHint: 'A classic cheerful garden songbird known for its red breast.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'SUNFLOWER', category: 'Golden Tall Blossom', clue: 'Turns its bright yellow petals toward the sun', relatedWords: ['Petals', 'Sunshine', 'Seeds'], distractors: ['Snowflake', 'Submarine', 'Anvil'], hardDistractors: ['Mushroom', 'Pinecone', 'Pebble'] },
      { word: 'LAVENDER', category: 'Fragrant Purple Herb', clue: 'Calming purple plant loved by butterflies and bees', relatedWords: ['Aroma', 'Purple', 'Soothing'], distractors: ['Glacier', 'Trombone', 'Concrete'], hardDistractors: ['Cactus', 'Acorn', 'Bramble'] },
      { word: 'MONARCH', category: 'Garden Pollinator', clue: 'Graceful orange-and-black butterfly in the meadow', relatedWords: ['Wings', 'Flutter', 'Nectar'], distractors: ['Anchor', 'Furnace', 'Typewriter'], hardDistractors: ['Squirrel', 'Tortoise', 'Pebble'] },
      { word: 'TRELLIS', category: 'Garden Structure', clue: 'Wooden archway supporting climbing roses and vines', relatedWords: ['Archway', 'Climbing', 'Vines'], distractors: ['Propeller', 'Telescope', 'Compass'], hardDistractors: ['Shovel', 'Bucket', 'Wheelbarrow'] },
      { word: 'HONEYBEE', category: 'Meadow Pollinator', clue: 'Gathers golden nectar to make sweet comb honey', relatedWords: ['Hive', 'Pollen', 'Blossom'], distractors: ['Iceberg', 'Kettle', 'Violin'], hardDistractors: ['Cricket', 'Snail', 'Earthworm'] },
      { word: 'ROBIN', category: 'Morning Songbird', clue: 'Friendly garden bird that sings at daybreak', relatedWords: ['Nest', 'Melody', 'Branch'], distractors: ['Hammer', 'Sailboat', 'Candle'], hardDistractors: ['Rabbit', 'Hedgehog', 'Frog'] },
      { word: 'DEWDROP', category: 'Morning Moisture', clue: 'Sparkles like a tiny diamond on morning grass', relatedWords: ['Sunrise', 'Leaf', 'Fresh'], distractors: ['Bookcase', 'Firewood', 'Curtain'], hardDistractors: ['Shadow', 'Breeze', 'Soil'] },
      { word: 'MEADOW', category: 'Open Wildflower Field', clue: 'Sunny green pasture filled with wildflowers', relatedWords: ['Clover', 'Breeze', 'Grasses'], distractors: ['Basement', 'Traffic', 'Keyboard'], hardDistractors: ['Cavern', 'Glacier', 'Harbor'] },
    ],
  },

  cottage: {
    id: 'cottage',
    name: 'Cozy Cottage Parlor',
    subtitle: 'Floral Teapot, Sleeping Retriever & Warm Hearth',
    description:
      'Relax in a sunlit country parlor with a floral porcelain teapot, a sleeping golden retriever on a woven rug, and shelves of treasured books.',
    heroImage: '/src/assets/images/theme_cozy_cottage_1794444504675.jpg',
    arenaBgLight: 'bg-[#FDF8F2]',
    arenaBgDark: 'dark:bg-[#231914]',
    accentColor: '#9A3412',
    badgeText: 'Home & Nostalgia',
    cards: [
      { id: 'teapot', label: 'Floral Teapot', category: 'Warm Tea', symbol: '🫖', clue: 'Porcelain pot with a pouring spout for cottage tea', accentHex: '#D97706', similarGroup: 'tea-ware', detailTag: 'Pour Spout' },
      { id: 'retriever', label: 'Golden Retriever', category: 'Parlor Dog', symbol: '🐕', clue: 'Friendly golden dog resting on the woven rug', accentHex: '#B45309', similarGroup: 'dog-friend', detailTag: 'Golden Coat' },
      { id: 'bookshelf', label: 'Storybook Stack', category: 'Library', symbol: '📚', clue: 'Three stacked hardcover classics on the oak bookcase', accentHex: '#7C2D12', similarGroup: 'books', detailTag: 'Stacked Set' },
      { id: 'kitten', label: 'Tabby Kitten', category: 'Parlor Cat', symbol: '🐱', clue: 'Smiling kitten face cozying up by the warm hearth', accentHex: '#64748B', similarGroup: 'cat-friend', detailTag: 'Close Portrait' },
      { id: 'cookie', label: 'Shortbread Biscuit', category: 'Tea Treat', symbol: '🍪', clue: 'Round chocolate-chip biscuit baked for afternoon tea', accentHex: '#A16207', similarGroup: 'baked-treat', detailTag: 'Round Biscuit' },
      { id: 'clock', label: 'Mantle Clock', category: 'Timepiece', symbol: '🕰️', clue: 'Vintage wooden chime clock ticking on the shelf', accentHex: '#92400E', similarGroup: 'timepiece', detailTag: 'Wooden Arch' },
      { id: 'quilt', label: 'Patchwork Yarn', category: 'Comfort', symbol: '🧶', clue: 'Soft wool yarn used to knit the armchair throw', accentHex: '#0F766E' },
      { id: 'hearth', label: 'Crackling Hearth', category: 'Warmth', symbol: '🔥', clue: 'Stone fireplace warming the room on a crisp morning', accentHex: '#EA580C' },
      { id: 'yarn', label: 'Wicker Basket', category: 'Craft', symbol: '🧺', clue: 'Woven basket holding knitting needles and wool', accentHex: '#BE123C' },
      { id: 'glasses', label: 'Reading Glasses', category: 'Study', symbol: '👓', clue: 'Resting on top of the poetry book on the side table', accentHex: '#1D4ED8' },
      { id: 'bouquet', label: 'Vase of Roses', category: 'Blossom', symbol: '💐', clue: 'Fresh pink garden roses arranged by the sunlit window', accentHex: '#DB2777' },
      { id: 'teacup', label: 'Green Teacup', category: 'Tableware', symbol: '🍵', clue: 'Soothing cup of herbal tea without a handle', accentHex: '#15803D' },
    ],
    lookAlikeCards: [
      { id: 'coffee_mug', label: 'Steaming Tea Mug', category: 'Warm Tea', symbol: '☕', clue: 'White steaming cup on a saucer — look-alike cousin to Floral Teapot', accentHex: '#92400E', similarGroup: 'tea-ware', detailTag: 'Cup & Saucer' },
      { id: 'cottage_poodle', label: 'Fluffy Spaniel', category: 'Parlor Dog', symbol: '🐩', clue: 'Curly-coated pup — look-alike cousin to Golden Retriever', accentHex: '#A16207', similarGroup: 'dog-friend', detailTag: 'Curly Coat' },
      { id: 'open_diary', label: 'Open Poetry Book', category: 'Library', symbol: '📖', clue: 'Single open book laid flat — look-alike cousin to Storybook Stack', accentHex: '#B45309', similarGroup: 'books', detailTag: 'Open Pages' },
      { id: 'housecat', label: 'Strolling Housecat', category: 'Parlor Cat', symbol: '🐈', clue: 'Full-body orange tabby — look-alike cousin to Tabby Kitten', accentHex: '#EA580C', similarGroup: 'cat-friend', detailTag: 'Full Silhouette' },
      { id: 'honey_waffle', label: 'Honey Waffle', category: 'Tea Treat', symbol: '🧇', clue: 'Golden grid pastry — look-alike cousin to Shortbread Biscuit', accentHex: '#CA8A04', similarGroup: 'baked-treat', detailTag: 'Square Grid' },
      { id: 'pocket_watch', label: 'Alarm Bell Clock', category: 'Timepiece', symbol: '⏰', clue: 'Twin-bell bedside clock — look-alike cousin to Mantle Clock', accentHex: '#DC2626', similarGroup: 'timepiece', detailTag: 'Twin Bells' },
    ],
    stories: [
      {
        id: 'cottage_story_1',
        title: 'Afternoon Tea in the Sunlit Parlor',
        setting: 'Cozy Cottage Living Room',
        narrative:
          'As afternoon sunlight streamed through the **casement window**, Arthur poured herbal tea from the **yellow floral teapot**. His loyal **golden retriever, Barnaby**, snoozed on the **patterned woven rug**, while a **basket of colorful knitting yarn** sat beside the **warm stone fireplace**.',
        keepsakes: ['Yellow Floral Teapot', 'Barnaby the Golden Retriever', 'Patterned Woven Rug', 'Knitting Yarn Basket'],
        questions: [
          {
            id: 'q1',
            prompt: 'What color and style was the teapot Arthur used?',
            options: ['A yellow floral teapot', 'A blue striped porcelain kettle', 'A silver tall coffee pot', 'A green ceramic pitcher'],
            correctAnswer: 'A yellow floral teapot',
            gentleHint: 'It was painted with cheerful cottage flowers on warm yellow porcelain.',
          },
          {
            id: 'q2',
            prompt: 'What was the name of the golden retriever napping on the rug?',
            options: ['Barnaby', 'Bartholomew', 'Winston', 'Baxter'],
            correctAnswer: 'Barnaby',
            gentleHint: 'Starts with the letter B and ends with -by — a warm, classic companion name.',
          },
          {
            id: 'q3',
            prompt: 'What was sitting in the wicker basket near the stone fireplace?',
            options: ['Colorful knitting yarn', 'Folded patchwork quilts', 'Fresh orchard apples', 'Pinecones and kindling'],
            correctAnswer: 'Colorful knitting yarn',
            gentleHint: 'Used with knitting needles to craft cozy scarves and blankets.',
          },
          {
            id: 'q4',
            prompt: 'Where was Barnaby sleeping during tea time?',
            options: ['On the patterned woven rug', 'In the plaid armchair', 'On the sunlit window seat', 'Under the wooden tea table'],
            correctAnswer: 'On the patterned woven rug',
            gentleHint: 'Right in the center of the parlor floor where the sun hits.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'TEAPOT', category: 'Parlor Tableware', clue: 'Porcelain vessel for steeping warm afternoon tea', relatedWords: ['Saucer', 'Kettle', 'Herbal'], distractors: ['Compass', 'Tractor', 'Anchor'], hardDistractors: ['Skillet', 'Colander', 'Ladle'] },
      { word: 'HEARTH', category: 'Cottage Warmth', clue: 'Stone fireplace floor where embers glow', relatedWords: ['Mantle', 'Crackling', 'Cozy'], distractors: ['Iceberg', 'Runway', 'Subway'], hardDistractors: ['Balcony', 'Pantry', 'Porch'] },
      { word: 'QUILT', category: 'Handcrafted Blanket', clue: 'Stitched patchwork coverlet draped on the armchair', relatedWords: ['Patchwork', 'Stitches', 'Warmth'], distractors: ['Anvil', 'Propeller', 'Radar'], hardDistractors: ['Curtain', 'Napkin', 'Apron'] },
      { word: 'BOOKCASE', category: 'Parlor Furniture', clue: 'Wooden shelves filled with beloved novels and albums', relatedWords: ['Chapters', 'Reading', 'Library'], distractors: ['Oarlock', 'Snowplow', 'Turbine'], hardDistractors: ['Cabinet', 'Wardrobe', 'Dresser'] },
      { word: 'RETRIEVER', category: 'Loyal Companion', clue: 'Gentle golden dog napping on the parlor rug', relatedWords: ['Faithful', 'Golden', 'Paws'], distractors: ['Telescope', 'Hurricane', 'Violin'], hardDistractors: ['Canary', 'Goldfish', 'Hamster'] },
      { word: 'CHAMOMILE', category: 'Soothing Tea Herb', clue: 'Daisy-like flower brewed for a relaxing evening cup', relatedWords: ['Honey', 'Calming', 'Teacup'], distractors: ['Concrete', 'Magnet', 'Wrench'], hardDistractors: ['Mustard', 'Pepper', 'Vinegar'] },
      { word: 'MANTLE', category: 'Fireplace Shelf', clue: 'Wooden beam above the hearth holding the chime clock', relatedWords: ['Clock', 'Portraits', 'Hearth'], distractors: ['Submarine', 'Parachute', 'Sailboat'], hardDistractors: ['Staircase', 'Railing', 'Doorbell'] },
      { word: 'CUSHION', category: 'Armchair Comfort', clue: 'Soft embroidered pillow supporting your back', relatedWords: ['Velvet', 'Armchair', 'Plush'], distractors: ['Anchor', 'Trombone', 'Glacier'], hardDistractors: ['Coaster', 'Placemat', 'Doily'] },
    ],
  },

  ocean: {
    id: 'ocean',
    name: 'Ocean Breeze Harbor',
    subtitle: 'Sailboats, Red Lighthouse & Sandy Seashells',
    description:
      'Breathe in the fresh coastal air as wooden sailboats glide across turquoise bay waters beneath a red-and-white striped lighthouse.',
    heroImage: '/src/assets/images/theme_ocean_breeze_1794444506679.jpg',
    arenaBgLight: 'bg-[#F0F9FF]',
    arenaBgDark: 'dark:bg-[#0C1E2E]',
    accentColor: '#0369A1',
    badgeText: 'Coastal & Bright',
    cards: [
      { id: 'sailboat', label: 'Wooden Sailboat', category: 'Bay Vessel', symbol: '⛵', clue: 'Classic wind-powered boat with tall white canvas sails', accentHex: '#0284C7', similarGroup: 'bay-boat', detailTag: 'White Sails' },
      { id: 'seashell', label: 'Spiral Conch', category: 'Beach Shell', symbol: '🐚', clue: 'Curled spiral shell resting on warm golden sand', accentHex: '#EC4899', similarGroup: 'shore-shell', detailTag: 'Spiral Swirl' },
      { id: 'dolphin', label: 'Bay Dolphin', category: 'Sea Mammal', symbol: '🐬', clue: 'Sleek leaping dolphin gliding beside the morning ferry', accentHex: '#0EA5E9', similarGroup: 'sea-mammal', detailTag: 'Leaping Arc' },
      { id: 'crab', label: 'Shore Crab', category: 'Tidepool Life', symbol: '🦀', clue: 'Round red crab scuttling sideways across wet sand', accentHex: '#EA580C', similarGroup: 'red-crustacean', detailTag: 'Round Shell' },
      { id: 'lighthouse', label: 'Harbor Lighthouse', category: 'Coastal Beacon', symbol: '🗼', clue: 'Tall striped tower guiding vessels safely home', accentHex: '#DC2626', similarGroup: 'harbor-safety', detailTag: 'Tall Tower' },
      { id: 'compass', label: 'Brass Compass', category: 'Mariner Gear', symbol: '🧭', clue: 'Round brass dial pointing faithfully toward north', accentHex: '#D97706', similarGroup: 'mariner-tool', detailTag: 'North Dial' },
      { id: 'anchor', label: 'Mariner Anchor', category: 'Harbor Gear', symbol: '⚓', clue: 'Keeps the wooden schooner steady by the pier', accentHex: '#334155' },
      { id: 'starfish', label: 'Tidepool Star', category: 'Marine Life', symbol: '⭐', clue: 'Five-pointed coastal friend resting near smooth pebbles', accentHex: '#F59E0B' },
      { id: 'seagull', label: 'Coastal Gull', category: 'Seabird', symbol: '🕊️', clue: 'Soars gracefully on the warm sea breeze above the cliffs', accentHex: '#64748B' },
      { id: 'spyglass', label: 'Captain Spyglass', category: 'Navigation', symbol: '🔭', clue: 'Brass telescope used to spot sails on the horizon', accentHex: '#B45309' },
      { id: 'wave', label: 'Turquoise Wave', category: 'Ocean', symbol: '🌊', clue: 'Gentle foaming tide lapping against the sandy cove', accentHex: '#0284C7' },
      { id: 'lifebuoy', label: 'Harbor Lifebuoy', category: 'Safety', symbol: '🛟', clue: 'Bright red-and-white ring hanging on the wooden dock', accentHex: '#E11D48' },
    ],
    lookAlikeCards: [
      { id: 'speed_cruiser', label: 'Harbor Cruiser', category: 'Bay Vessel', symbol: '🚤', clue: 'Sleek motor cruiser — look-alike cousin to Wooden Sailboat', accentHex: '#0369A1', similarGroup: 'bay-boat', detailTag: 'Motor Hull' },
      { id: 'oyster_pearl', label: 'Pearl Oyster', category: 'Beach Shell', symbol: '🦪', clue: 'Open shell holding a gleaming pearl — look-alike cousin to Spiral Conch', accentHex: '#64748B', similarGroup: 'shore-shell', detailTag: 'Open Pearl' },
      { id: 'spouting_whale', label: 'Harbor Whale', category: 'Sea Mammal', symbol: '🐳', clue: 'Gentle blue whale with a water spout — look-alike cousin to Bay Dolphin', accentHex: '#2563EB', similarGroup: 'sea-mammal', detailTag: 'Water Spout' },
      { id: 'harbor_lobster', label: 'Coastal Lobster', category: 'Tidepool Life', symbol: '🦞', clue: 'Long-tailed red lobster — look-alike cousin to Shore Crab', accentHex: '#DC2626', similarGroup: 'red-crustacean', detailTag: 'Long Tail' },
      { id: 'safety_ring', label: 'Dock Lifebuoy', category: 'Coastal Beacon', symbol: '🛟', clue: 'Red-and-white floating safety ring — look-alike cousin to Lighthouse', accentHex: '#E11D48', similarGroup: 'harbor-safety', detailTag: 'Floating Ring' },
      { id: 'iron_anchor', label: 'Ship Anchor', category: 'Mariner Gear', symbol: '⚓', clue: 'Heavy iron mooring hook — look-alike cousin to Brass Compass', accentHex: '#475569', similarGroup: 'mariner-tool', detailTag: 'Iron Hook' },
    ],
    stories: [
      {
        id: 'ocean_story_1',
        title: 'Sunrise Walk Along Lighthouse Cove',
        setting: 'Ocean Breeze Harbor at Dawn',
        narrative:
          'At sunrise, Captain Thomas walked out onto the **wooden pier** while the **red-and-white lighthouse** shone across the bay. He counted **four wooden sailboats** catching the gentle breeze and picked up a **pink spiral conch shell** resting beside a **painted blue rowboat** on the sand.',
        keepsakes: ['Red-and-White Lighthouse', 'Four Wooden Sailboats', 'Pink Spiral Conch Shell', 'Painted Blue Rowboat'],
        questions: [
          {
            id: 'q1',
            prompt: 'What colors were painted on the harbor lighthouse?',
            options: ['Red and white stripes', 'Blue and white stripes', 'Red and yellow checks', 'Solid seafoam green'],
            correctAnswer: 'Red and white stripes',
            gentleHint: 'Look at the tall beacon on the rocky point in the harbor scene.',
          },
          {
            id: 'q2',
            prompt: 'How many wooden sailboats did Captain Thomas count in the bay?',
            options: ['Four wooden sailboats', 'Three wooden sailboats', 'Six wooden sailboats', 'Two fishing trawlers'],
            correctAnswer: 'Four wooden sailboats',
            gentleHint: 'An even number between three and five.',
          },
          {
            id: 'q3',
            prompt: 'What treasure did he pick up on the sandy shore?',
            options: ['A pink spiral conch shell', 'A shiny oyster pearl', 'A smooth sea-glass bottle', 'A brass compass'],
            correctAnswer: 'A pink spiral conch shell',
            gentleHint: 'A classic spiral seashell where you can hear the ocean.',
          },
          {
            id: 'q4',
            prompt: 'What color was the rowboat resting on the beach?',
            options: ['Painted blue', 'Painted red', 'Natural cedar wood', 'Sunny yellow'],
            correctAnswer: 'Painted blue',
            gentleHint: 'Matches the calm color of the sky and sea.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'LIGHTHOUSE', category: 'Coastal Beacon', clue: 'Tall striped tower shining a guiding light over the harbor', relatedWords: ['Beacon', 'Coastline', 'Lantern'], distractors: ['Bookcase', 'Tractor', 'Fireplace'], hardDistractors: ['Windmill', 'Bridge', 'Cabin'] },
      { word: 'SAILBOAT', category: 'Harbor Vessel', clue: 'Catches the coastal breeze in its white canvas sails', relatedWords: ['Breeze', 'Harbor', 'Rudder'], distractors: ['Anvil', 'Typewriter', 'Quilt'], hardDistractors: ['Bicycle', 'Trolley', 'Wagon'] },
      { word: 'SEASHELL', category: 'Beach Keepsake', clue: 'Smooth spiral treasure left behind by the gentle tide', relatedWords: ['Shoreline', 'Sand', 'Tidepool'], distractors: ['Bookshelf', 'Kettle', 'Violin'], hardDistractors: ['Driftwood', 'Seagull', 'Lighthouse'] },
      { word: 'COMPASS', category: 'Mariner Tool', clue: 'Brass instrument whose needle always points north', relatedWords: ['North', 'Voyage', 'Direction'], distractors: ['Teapot', 'Pillow', 'Strawberry'], hardDistractors: ['Hourglass', 'Thermometer', 'Scale'] },
      { word: 'HARBOR', category: 'Sheltered Bay', clue: 'Calm coastal inlet where boats moor safely by the dock', relatedWords: ['Pier', 'Mooring', 'Cove'], distractors: ['Desert', 'Attic', 'Orchard'], hardDistractors: ['Canyon', 'Meadow', 'Summit'] },
      { word: 'STARFISH', category: 'Tidepool Friend', clue: 'Five-armed sea creature resting in clear shallow water', relatedWords: ['Tidepool', 'Coastal', 'Ocean'], distractors: ['Chimney', 'Wrench', 'Curtain'], hardDistractors: ['Pelican', 'Osprey', 'Sandpiper'] },
      { word: 'ANCHOR', category: 'Ship Equipment', clue: 'Heavy iron hook that holds a boat steady in the cove', relatedWords: ['Chain', 'Seabed', 'Steady'], distractors: ['Feather', 'Daisy', 'Violin'], hardDistractors: ['Paddle', 'Sail', 'Lifejacket'] },
      { word: 'HORIZON', category: 'Ocean View', clue: 'Distant line where the turquoise sea meets the morning sky', relatedWords: ['Sunrise', 'Vista', 'Ocean'], distractors: ['Drawer', 'Carpet', 'Thimble'], hardDistractors: ['Boardwalk', 'Harbor', 'Sandbar'] },
    ],
  },

  symphony: {
    id: 'symphony',
    name: 'Starlight Symphony',
    subtitle: 'Grand Piano, Violin & Warm Lantern Pavilion',
    description:
      'Gather under a wooden woodland pavilion lit by golden string lanterns as a grand piano and violin fill the twilight air with melody.',
    heroImage: '/src/assets/images/theme_starlight_symphony_1794444506552.jpg',
    arenaBgLight: 'bg-[#FAF5FF]',
    arenaBgDark: 'dark:bg-[#19142A]',
    accentColor: '#6D28D9',
    badgeText: 'Music & Harmony',
    cards: [
      { id: 'violin', label: 'Acoustic Violin', category: 'Strings', symbol: '🎻', clue: 'Carved wooden instrument played with a horsehair bow', accentHex: '#B45309', similarGroup: 'wood-strings', detailTag: 'With Bow' },
      { id: 'trumpet', label: 'Brass Trumpet', category: 'Brass Section', symbol: '🎺', clue: 'Straight golden horn with three smooth valves', accentHex: '#CA8A04', similarGroup: 'brass-horn', detailTag: 'Straight Bell' },
      { id: 'sheet_music', label: 'Melody Score', category: 'Music Notation', symbol: '🎼', clue: 'Treble clef resting on five musical staff lines', accentHex: '#0284C7', similarGroup: 'music-notes', detailTag: 'Staff Lines' },
      { id: 'lantern', label: 'Pavilion Lantern', category: 'Warm Glow', symbol: '🏮', clue: 'Hanging red-and-gold lantern strung along the rafters', accentHex: '#D97706', similarGroup: 'stage-light', detailTag: 'Hanging Lamp' },
      { id: 'moon', label: 'Crescent Moon', category: 'Twilight Sky', symbol: '🌙', clue: 'Curved silver-gold moon above the woodland stage', accentHex: '#7C3AED', similarGroup: 'night-sky', detailTag: 'Curved Moon' },
      { id: 'piano', label: 'Grand Piano', category: 'Keyboard', symbol: '🎹', clue: 'Polished concert piano keys at center stage', accentHex: '#4F46E5', similarGroup: 'stage-keys', detailTag: 'Ivory Keys' },
      { id: 'bell', label: 'Chime Bell', category: 'Percussion', symbol: '🔔', clue: 'Rings a clear golden note at the start of the concert', accentHex: '#EAB308' },
      { id: 'flute', label: 'Silver Flute', category: 'Woodwind', symbol: '🪈', clue: 'Plays airy bird-like trills in the evening symphony', accentHex: '#0EA5E9' },
      { id: 'bouquet_stage', label: 'Stage Flowers', category: 'Tribute', symbol: '🌺', clue: 'Colorful blossoms placed beside the piano bench', accentHex: '#E11D48' },
      { id: 'guitar', label: 'Classical Guitar', category: 'Strings', symbol: '🎸', clue: 'Six-stringed instrument with a warm cedar body', accentHex: '#9A3412' },
      { id: 'star', label: 'Evening Star', category: 'Twilight Sky', symbol: '🌟', clue: 'First bright star twinkling above the concert pavilion', accentHex: '#F59E0B' },
      { id: 'harp', label: 'Concert Notes', category: 'Harmony', symbol: '🎵', clue: 'Single floating musical note drifting on the breeze', accentHex: '#6D28D9' },
    ],
    lookAlikeCards: [
      { id: 'banjo_strings', label: 'Woodland Banjo', category: 'Strings', symbol: '🪕', clue: 'Round-bodied plucked string instrument — look-alike cousin to Violin', accentHex: '#9A3412', similarGroup: 'wood-strings', detailTag: 'Round Body' },
      { id: 'golden_sax', label: 'Golden Saxophone', category: 'Brass Section', symbol: '🎷', clue: 'Curved brass reed horn — look-alike cousin to Brass Trumpet', accentHex: '#EAB308', similarGroup: 'brass-horn', detailTag: 'Curved Bell' },
      { id: 'harmony_notes', label: 'Harmony Triad', category: 'Music Notation', symbol: '🎶', clue: 'Cluster of three rising notes — look-alike cousin to Melody Score', accentHex: '#6366F1', similarGroup: 'music-notes', detailTag: 'Three Notes' },
      { id: 'stage_candle', label: 'Stage Candle', category: 'Warm Glow', symbol: '🕯️', clue: 'Wax taper glowing beside the sheet music — look-alike cousin to Lantern', accentHex: '#F59E0B', similarGroup: 'stage-light', detailTag: 'Wax Taper' },
      { id: 'twilight_star', label: 'Glowing Star', category: 'Twilight Sky', symbol: '🌟', clue: 'Radiant golden twilight star — look-alike cousin to Crescent Moon', accentHex: '#F59E0B', similarGroup: 'night-sky', detailTag: 'Five Points' },
      { id: 'accordion_keys', label: 'Folk Accordion', category: 'Keyboard', symbol: '🪗', clue: 'Pleated bellows keyboard — look-alike cousin to Grand Piano', accentHex: '#7C3AED', similarGroup: 'stage-keys', detailTag: 'Pleated Bellows' },
    ],
    stories: [
      {
        id: 'symphony_story_1',
        title: 'Twilight Concert in the Woodland Pavilion',
        setting: 'Music in the Woods Stage at Dusk',
        narrative:
          'Under a **silver crescent moon**, Elena sat at the **ebony grand piano** while her brother Julian played his **carved wooden violin**. Above the wooden pavilion stage, **golden string lanterns** glowed warmly as neighbors clapped from the **cedar benches**.',
        keepsakes: ['Silver Crescent Moon', 'Ebony Grand Piano', 'Carved Wooden Violin', 'Golden String Lanterns'],
        questions: [
          {
            id: 'q1',
            prompt: 'Which instrument did Elena play on the pavilion stage?',
            options: ['The ebony grand piano', 'The folk accordion', 'The concert harp', 'The wooden violin'],
            correctAnswer: 'The ebony grand piano',
            gentleHint: 'It sits right in the center of the wooden stage with 88 keys.',
          },
          {
            id: 'q2',
            prompt: 'What instrument did her brother Julian play alongside her?',
            options: ['A carved wooden violin', 'A classical acoustic guitar', 'A brass trumpet', 'A woodland banjo'],
            correctAnswer: 'A carved wooden violin',
            gentleHint: 'A classic bowed string instrument tucked under the chin.',
          },
          {
            id: 'q3',
            prompt: 'What illuminated the woodland pavilion rafters above the musicians?',
            options: ['Golden string lanterns', 'Rows of wax stage candles', 'Spotlights from the trees', 'A crackling bonfire'],
            correctAnswer: 'Golden string lanterns',
            gentleHint: 'Warm hanging lights strung through the trees and rafters.',
          },
          {
            id: 'q4',
            prompt: 'What phase of the moon was shining in the twilight sky?',
            options: ['A silver crescent moon', 'A bright full harvest moon', 'A faint half moon', 'Only evening stars'],
            correctAnswer: 'A silver crescent moon',
            gentleHint: 'Shaped like a gentle curved silver smile in the night sky.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'SYMPHONY', category: 'Orchestral Music', clue: 'Rich musical work played by strings, woodwinds, and piano', relatedWords: ['Harmony', 'Orchestra', 'Concert'], distractors: ['Wrench', 'Snowplow', 'Concrete'], hardDistractors: ['Painting', 'Sculpture', 'Theater'] },
      { word: 'VIOLIN', category: 'Bowed String Instrument', clue: 'Four-stringed wooden instrument played with a horsehair bow', relatedWords: ['Strings', 'Melody', 'Bow'], distractors: ['Anchor', 'Toaster', 'Shovel'], hardDistractors: ['Cymbal', 'Drumstick', 'Tambourine'] },
      { word: 'LANTERN', category: 'Pavilion Light', clue: 'Warm glowing lamp hanging from the wooden rafters', relatedWords: ['Glow', 'Twilight', 'Warmth'], distractors: ['Iceberg', 'Propeller', 'Submarine'], hardDistractors: ['Curtain', 'Banner', 'Podium'] },
      { word: 'MELODY', category: 'Musical Tune', clue: 'A memorable sequence of notes that you can hum along to', relatedWords: ['Rhythm', 'Song', 'Notes'], distractors: ['Gravel', 'Hammer', 'Traffic'], hardDistractors: ['Ticket', 'Program', 'Curtain'] },
      { word: 'PAVILION', category: 'Woodland Stage', clue: 'Open-air timber shelter where the community gathers for music', relatedWords: ['Stage', 'Benches', 'Gathering'], distractors: ['Freezer', 'Tunnel', 'Furnace'], hardDistractors: ['Library', 'Bakery', 'Museum'] },
      { word: 'HARMONY', category: 'Blended Chords', clue: 'Two or more musical notes sounding pleasant together', relatedWords: ['Chord', 'Duet', 'Resonance'], distractors: ['Scissors', 'Cactus', 'Kettle'], hardDistractors: ['Silence', 'Applause', 'Intermission'] },
      { word: 'PIANO', category: 'Concert Instrument', clue: 'Has ivory and ebony keys that strike felt hammers on strings', relatedWords: ['Keys', 'Sonata', 'Grand'], distractors: ['Anchor', 'Compass', 'Sailboat'], hardDistractors: ['Reed', 'Valves', 'Mouthpiece'] },
      { word: 'CRESCENT', category: 'Evening Moon Shape', clue: 'Curved silver shape of the young moon at twilight', relatedWords: ['Starlight', 'Moon', 'Evening'], distractors: ['Anvil', 'Radiator', 'Pickaxe'], hardDistractors: ['Noon', 'Sunrise', 'Rainbow'] },
    ],
  },
};

export interface RecoveryJournalPrompt {
  id: string;
  category: string;
  question: string;
  helperTip: string;
}

export const RECOVERY_JOURNAL_PROMPTS: RecoveryJournalPrompt[] = [
  {
    id: 'prompt-progress',
    category: 'Progress Check-In',
    question: 'How much progress do you feel you are making with your memory this week?',
    helperTip: 'Celebrate even small wins — remembering a song, a name, or completing a puzzle level!',
  },
  {
    id: 'prompt-bright-moment',
    category: 'Short-Term Victory',
    question: 'What is one detail, name, or moment you remembered clearly today that made you smile?',
    helperTip: 'Writing down successful recall moments helps reinforce positive neural pathways.',
  },
  {
    id: 'prompt-recovery-helper',
    category: 'Recovery Toolkit',
    question: 'What daily habit (like music, pictures, routines, or puzzles) has helped your memory recovery the most?',
    helperTip: 'Noting what works best helps you and your care partners build a stronger daily rhythm.',
  },
  {
    id: 'prompt-cherished-memory',
    category: 'Long-Term Keepsake',
    question: 'Describe a favorite memory from years ago — who was with you, and what details stand out?',
    helperTip: 'Sensory details like colors, music, scents, or laughter bring long-term memories vividly to life.',
  },
  {
    id: 'prompt-challenge',
    category: 'Gentle Growth',
    question: 'Which puzzle stretched your focus today (like spotting look-alike cards), and how did it feel?',
    helperTip: 'A gentle stretch means your mind is actively building new connections.',
  },
  {
    id: 'prompt-self-kindness',
    category: 'Confidence & Support',
    question: 'What kind, encouraging reminder would you like to read on days when remembering feels slower?',
    helperTip: 'Remember: Great job! You have got this — you are doing wonderful.',
  },
  {
    id: 'prompt-gratitude',
    category: 'Circle of Care',
    question: 'Who has supported your memory journey lately, and what moment with them are you thankful for?',
    helperTip: 'Connection and warmth are powerful allies in cognitive wellness.',
  },
  {
    id: 'prompt-next-goal',
    category: 'Looking Ahead',
    question: 'What is one joyful memory milestone you would love to reach over the next month?',
    helperTip: 'It could be reaching Level 4, keeping a 7-day streak, or writing in your journal each morning.',
  },
];

export const FREE_WRITE_STARTERS: string[] = [
  'Today I noticed my memory felt...',
  'I am proud of the progress I am making because...',
  'A happy memory that came back to me today was...',
  'Something that helped me stay calm and focused today was...',
];

export const INITIAL_DEMO_SESSIONS = [
  {
    id: 'demo-1',
    gameType: 'pairs' as GameType,
    memoryDomain: 'short-term' as MemoryDomain,
    themeId: 'botanical' as ThemeId,
    difficultyLevel: 2,
    accuracy: 92,
    durationSeconds: 78,
    hintsUsed: 0,
    confidenceRating: 'thriving' as ConfidenceRating,
    dateLabel: '3 days ago · Morning',
  },
  {
    id: 'demo-2',
    gameType: 'story' as GameType,
    memoryDomain: 'long-term' as MemoryDomain,
    themeId: 'cottage' as ThemeId,
    difficultyLevel: 2,
    accuracy: 88,
    durationSeconds: 95,
    hintsUsed: 1,
    confidenceRating: 'confident' as ConfidenceRating,
    dateLabel: '2 days ago · Morning',
  },
  {
    id: 'demo-3',
    gameType: 'sequence' as GameType,
    memoryDomain: 'short-term' as MemoryDomain,
    themeId: 'ocean' as ThemeId,
    difficultyLevel: 2,
    accuracy: 90,
    durationSeconds: 64,
    hintsUsed: 0,
    confidenceRating: 'thriving' as ConfidenceRating,
    dateLabel: 'Yesterday · Afternoon',
  },
  {
    id: 'demo-4',
    gameType: 'words' as GameType,
    memoryDomain: 'long-term' as MemoryDomain,
    themeId: 'symphony' as ThemeId,
    difficultyLevel: 3,
    accuracy: 95,
    durationSeconds: 82,
    hintsUsed: 0,
    confidenceRating: 'thriving' as ConfidenceRating,
    dateLabel: 'Yesterday · Evening',
  },
];
