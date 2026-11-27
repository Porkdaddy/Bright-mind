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
  stories: StoryScenario[];
  wordPuzzles: WordAssociationItem[];
}

export interface DifficultySpec {
  level: number;
  title: string;
  tagline: string;
  pairCount: number;
  previewSeconds: number;
  sequenceLength: number;
  storyQuestionCount: number;
  wordCount: number;
  mosaicGridSize: number;
  mosaicLitCount: number;
  missingTrayCount: number;
  missingHiddenCount: number;
}

export const DIFFICULTY_SPECS: Record<number, DifficultySpec> = {
  1: {
    level: 1,
    title: 'Level 1 · Gentle Start',
    tagline: 'Calm, unhurried pace with 4 pairs and extended preview time.',
    pairCount: 4,
    previewSeconds: 4,
    sequenceLength: 3,
    storyQuestionCount: 2,
    wordCount: 4,
    mosaicGridSize: 3,
    mosaicLitCount: 3,
    missingTrayCount: 4,
    missingHiddenCount: 1,
  },
  2: {
    level: 2,
    title: 'Level 2 · Steady Stride',
    tagline: 'Comfortable daily workout with 6 pairs and 4-step pattern echoes.',
    pairCount: 6,
    previewSeconds: 3.5,
    sequenceLength: 4,
    storyQuestionCount: 3,
    wordCount: 5,
    mosaicGridSize: 3,
    mosaicLitCount: 4,
    missingTrayCount: 5,
    missingHiddenCount: 1,
  },
  3: {
    level: 3,
    title: 'Level 3 · Confident Focus',
    tagline: 'Engaging 8-pair layout and richer story detail associations.',
    pairCount: 8,
    previewSeconds: 3,
    sequenceLength: 5,
    storyQuestionCount: 3,
    wordCount: 6,
    mosaicGridSize: 4,
    mosaicLitCount: 5,
    missingTrayCount: 6,
    missingHiddenCount: 1,
  },
  4: {
    level: 4,
    title: 'Level 4 · Sharp Recall',
    tagline: 'Expanded 10-pair spatial grid and 6-note harmonic sequences.',
    pairCount: 10,
    previewSeconds: 2.5,
    sequenceLength: 6,
    storyQuestionCount: 4,
    wordCount: 7,
    mosaicGridSize: 4,
    mosaicLitCount: 6,
    missingTrayCount: 7,
    missingHiddenCount: 2,
  },
  5: {
    level: 5,
    title: 'Level 5 · Master Sanctuary',
    tagline: 'Full 12-pair challenge with 7-step sequences and deep story recall.',
    pairCount: 12,
    previewSeconds: 2,
    sequenceLength: 7,
    storyQuestionCount: 4,
    wordCount: 8,
    mosaicGridSize: 5,
    mosaicLitCount: 7,
    missingTrayCount: 8,
    missingHiddenCount: 2,
  },
};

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
      { id: 'sunflower', label: 'Golden Sunflower', category: 'Blossom', symbol: '🌻', clue: 'Tall yellow flower that turns toward the morning sun', accentHex: '#D97706' },
      { id: 'monarch', label: 'Monarch Butterfly', category: 'Pollinator', symbol: '🦋', clue: 'Orange-winged visitor resting on purple lavender', accentHex: '#EA580C' },
      { id: 'lavender', label: 'Sweet Lavender', category: 'Herb', symbol: '🌿', clue: 'Fragrant purple herb lining the stone garden path', accentHex: '#7C3AED' },
      { id: 'honeybee', label: 'Garden Honeybee', category: 'Pollinator', symbol: '🐝', clue: 'Busyhummer gathering nectar from spring blossoms', accentHex: '#CA8A04' },
      { id: 'rose', label: 'Climbing Rose', category: 'Blossom', symbol: '🌹', clue: 'Crimson petals blooming over the wooden garden arch', accentHex: '#E11D48' },
      { id: 'watering_can', label: 'Copper Watering Can', category: 'Garden Tool', symbol: '🚿', clue: 'Kept beside the wooden bench to nourish seedlings', accentHex: '#0284C7' },
      { id: 'robin', label: 'Songbird Robin', category: 'Bird', symbol: '🐦', clue: 'Chirps a cheerful morning tune from the oak branch', accentHex: '#2563EB' },
      { id: 'tulip', label: 'Spring Tulip', category: 'Blossom', symbol: '🌷', clue: 'Cup-shaped pink flower opening after april rain', accentHex: '#DB2777' },
      { id: 'acorn', label: 'Oak Acorn', category: 'Tree Seed', symbol: '🌰', clue: 'Dropped from the ancient shade tree near the cottage gate', accentHex: '#92400E' },
      { id: 'ladybug', label: 'Spotted Ladybug', category: 'Garden Friend', symbol: '🐞', clue: 'Tiny red beetle bringing good luck on a green leaf', accentHex: '#DC2626' },
      { id: 'chamomile', label: 'White Daisy', category: 'Blossom', symbol: '🌼', clue: 'Bright white petals with a sunny yellow center', accentHex: '#65A30D' },
      { id: 'strawberry', label: 'Wild Strawberry', category: 'Fruit', symbol: '🍓', clue: 'Sweet red berry ripening in the warm garden border', accentHex: '#B91C1C' },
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
            options: ['A blue ceramic mug', 'A wicker picnic basket', 'A brass lantern', 'A leather notebook'],
            correctAnswer: 'A blue ceramic mug',
            gentleHint: 'She was enjoying a warm morning drink at 8:00 AM.',
          },
          {
            id: 'q2',
            prompt: 'Where did the two monarch butterflies land?',
            options: ['On the purple lavender', 'On the oak tree branch', 'On the garden gate', 'On a red apple'],
            correctAnswer: 'On the purple lavender',
            gentleHint: 'Think of the fragrant purple herb lining the stone path.',
          },
          {
            id: 'q3',
            prompt: 'Where did Clara sit to enjoy the morning sunshine?',
            options: ['On the cedar bench beneath the archway', 'On a porch rocking chair', 'By the harbor dock', 'Inside the greenhouse'],
            correctAnswer: 'On the cedar bench beneath the archway',
            gentleHint: 'It was tucked right under the flower-covered garden arch.',
          },
          {
            id: 'q4',
            prompt: 'Which bird was singing from the oak tree?',
            options: ['A robin', 'A seagull', 'An owl', 'A swan'],
            correctAnswer: 'A robin',
            gentleHint: 'A classic cheerful garden songbird known for its red breast.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'SUNFLOWER', category: 'Golden Tall Blossom', clue: 'Turns its bright yellow petals toward the sun', relatedWords: ['Petals', 'Sunshine', 'Seeds'], distractors: ['Snowflake', 'Submarine', 'Anvil'] },
      { word: 'LAVENDER', category: 'Fragrant Purple Herb', clue: 'Calming purple plant loved by butterflies and bees', relatedWords: ['Aroma', 'Purple', 'Soothing'], distractors: ['Glacier', 'Trombone', 'Concrete'] },
      { word: 'MONARCH', category: 'Garden Pollinator', clue: 'Graceful orange-and-black butterfly in the meadow', relatedWords: ['Wings', 'Flutter', 'Nectar'], distractors: ['Anchor', 'Furnace', 'Typewriter'] },
      { word: 'TRELLIS', category: 'Garden Structure', clue: 'Wooden archway supporting climbing roses and vines', relatedWords: ['Archway', 'Climbing', 'Vines'], distractors: ['Propeller', 'Telescope', 'Compass'] },
      { word: 'HONEYBEE', category: 'Meadow Pollinator', clue: 'Gathers golden nectar to make sweet comb honey', relatedWords: ['Hive', 'Pollen', 'Blossom'], distractors: ['Iceberg', 'kettle', 'Violin'] },
      { word: 'ROBIN', category: 'Morning Songbird', clue: 'Friendly garden bird that sings at daybreak', relatedWords: ['Nest', 'Melody', 'Branch'], distractors: ['Hammer', 'Sailboat', 'Candle'] },
      { word: 'DEWDROP', category: 'Morning Moisture', clue: 'Sparkles like a tiny diamond on morning grass', relatedWords: ['Sunrise', 'Leaf', 'Fresh'], distractors: ['Bookcase', 'Firewood', 'Curtain'] },
      { word: 'MEADOW', category: 'Open Wildflower Field', clue: 'Sunny green pasture filled with wildflowers', relatedWords: ['Clover', 'Breeze', 'Grasses'], distractors: ['Basement', 'Traffic', 'Keyboard'] },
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
      { id: 'teapot', label: 'Floral Teapot', category: 'Tableware', symbol: '🫖', clue: 'Warm yellow porcelain pot painted with cottage roses', accentHex: '#D97706' },
      { id: 'retriever', label: 'Golden Retriever', category: 'Companion', symbol: '🐕', clue: 'Friendly dog napping peacefully on the woven parlor rug', accentHex: '#B45309' },
      { id: 'bookshelf', label: 'Storybook Volumes', category: 'Library', symbol: '📚', clue: 'Leather-bound classics lined up on the oak bookcase', accentHex: '#7C2D12' },
      { id: 'quilt', label: 'Patchwork Quilt', category: 'Comfort', symbol: '🧶', clue: 'Soft plaid blanket draped over the armchair', accentHex: '#0F766E' },
      { id: 'clock', label: 'Mantle Clock', category: 'Keepsake', symbol: '🕰️', clue: 'Wooden chime clock ticking gently on the wall shelf', accentHex: '#92400E' },
      { id: 'hearth', label: 'Crackling Hearth', category: 'Warmth', symbol: '🔥', clue: 'Stone fireplace warming the room on a crisp morning', accentHex: '#EA580C' },
      { id: 'kitten', label: 'Tabby Kitten', category: 'Companion', symbol: '🐱', clue: 'Curled up contentedly on the warm stone hearth', accentHex: '#64748B' },
      { id: 'teacup', label: 'Chamomile Cup', category: 'Tableware', symbol: '🍵', clue: 'Porcelain cup and saucer beside a folded linen napkin', accentHex: '#15803D' },
      { id: 'yarn', label: 'Knitting Basket', category: 'Craft', symbol: '🧺', clue: 'Wicker basket holding red, blue, and golden wool yarn', accentHex: '#BE123C' },
      { id: 'glasses', label: 'Reading Glasses', category: 'Study', symbol: '👓', clue: 'Resting on top of the poetry book on the side table', accentHex: '#1D4ED8' },
      { id: 'bouquet', label: 'Vase of Roses', category: 'Blossom', symbol: '💐', clue: 'Fresh pink garden roses arranged by the sunlit window', accentHex: '#DB2777' },
      { id: 'cookie', label: 'Shortbread Biscuit', category: 'Treat', symbol: '🍪', clue: 'Baked with butter and vanilla to enjoy with afternoon tea', accentHex: '#A16207' },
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
            options: ['A yellow floral teapot', 'A silver tall coffee pot', 'A cast-iron kettle', 'A glass pitcher'],
            correctAnswer: 'A yellow floral teapot',
            gentleHint: 'It was painted with cheerful cottage flowers on warm yellow porcelain.',
          },
          {
            id: 'q2',
            prompt: 'What was the name of the golden retriever napping on the rug?',
            options: ['Barnaby', 'Captain', 'Winston', 'Chester'],
            correctAnswer: 'Barnaby',
            gentleHint: 'Starts with the letter B — a warm, classic companion name.',
          },
          {
            id: 'q3',
            prompt: 'What was sitting in the wicker basket near the stone fireplace?',
            options: ['Colorful knitting yarn', 'Fresh orchard apples', 'Pinecones and kindling', 'Rolled maps'],
            correctAnswer: 'Colorful knitting yarn',
            gentleHint: 'Used with knitting needles to craft cozy scarves and blankets.',
          },
          {
            id: 'q4',
            prompt: 'Where was Barnaby sleeping during tea time?',
            options: ['On the patterned woven rug', 'Upstairs in the bedroom', 'Out in the boat', 'Under the dining table'],
            correctAnswer: 'On the patterned woven rug',
            gentleHint: 'Right in the center of the parlor floor where the sun hits.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'TEAPOT', category: 'Parlor Tableware', clue: 'Porcelain vessel for steeping warm afternoon tea', relatedWords: ['Saucer', 'Kettle', 'Herbal'], distractors: ['Compass', 'Tractor', 'Anchor'] },
      { word: 'HEARTH', category: 'Cottage Warmth', clue: 'Stone fireplace floor where embers glow', relatedWords: ['Mantle', 'Crackling', 'Cozy'], distractors: ['Iceberg', 'Runway', 'Subway'] },
      { word: 'QUILT', category: 'Handcrafted Blanket', clue: 'Stitched patchwork coverlet draped on the armchair', relatedWords: ['Patchwork', 'Stitches', 'Warmth'], distractors: ['Anvil', 'Propeller', 'Radar'] },
      { word: 'BOOKCASE', category: 'Parlor Furniture', clue: 'Wooden shelves filled with beloved novels and albums', relatedWords: ['Chapters', 'Reading', 'Library'], distractors: ['Oarlock', 'Snowplow', 'Turbine'] },
      { word: 'RETRIEVER', category: 'Loyal Companion', clue: 'Gentle golden dog napping on the parlor rug', relatedWords: ['Faithful', 'Golden', 'Paws'], distractors: ['Telescope', 'Hurricane', 'Violin'] },
      { word: 'CHAMOMILE', category: 'Soothing Tea Herb', clue: 'Daisy-like flower brewed for a relaxing evening cup', relatedWords: ['Honey', 'Calming', 'Teacup'], distractors: ['Concrete', 'Magnet', 'Wrench'] },
      { word: 'MANTLE', category: 'Fireplace Shelf', clue: 'Wooden beam above the hearth holding the chime clock', relatedWords: ['Clock', 'Portraits', 'Hearth'], distractors: ['Submarine', 'Parachute', 'Sailboat'] },
      { word: 'CUSHION', category: 'Armchair Comfort', clue: 'Soft embroidered pillow supporting your back', relatedWords: ['Velvet', 'Armchair', 'Plush'], distractors: ['Anchor', 'Trombone', 'Glacier'] },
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
      { id: 'lighthouse', label: 'Harbor Lighthouse', category: 'Landmark', symbol: '🗼', clue: 'Red-and-white striped beacon guiding boats safely home', accentHex: '#DC2626' },
      { id: 'sailboat', label: 'Wooden Sailboat', category: 'Vessel', symbol: '⛵', clue: 'Gliding across the calm turquoise bay with canvas sails', accentHex: '#0284C7' },
      { id: 'seashell', label: 'Spiral Conch Shell', category: 'Shore Treasure', symbol: '🐚', clue: 'Pink-and-gold shell resting on the warm sandy beach', accentHex: '#EC4899' },
      { id: 'compass', label: 'Brass Compass', category: 'Navigation', symbol: '🧭', clue: 'Points faithfully north for the harbor captain', accentHex: '#D97706' },
      { id: 'anchor', label: 'Mariner Anchor', category: 'Harbor Gear', symbol: '⚓', clue: 'Keeps the wooden schooner steady by the pier', accentHex: '#334155' },
      { id: 'starfish', label: 'Tidepool Starfish', category: 'Marine Life', symbol: '⭐', clue: 'Five-pointed coastal friend resting near smooth pebbles', accentHex: '#F59E0B' },
      { id: 'dolphin', label: 'Bay Dolphin', category: 'Marine Life', symbol: '🐬', clue: 'Leaps playfully alongside the morning ferry', accentHex: '#0EA5E9' },
      { id: 'seagull', label: 'Coastal Gull', category: 'Seabird', symbol: '🕊️', clue: 'Soars gracefully on the warm sea breeze above the cliffs', accentHex: '#64748B' },
      { id: 'lifebuoy', label: 'Harbor Lifebuoy', category: 'Safety', symbol: '🛟', clue: 'Bright red-and-white ring hanging on the wooden dock', accentHex: '#E11D48' },
      { id: 'crab', label: 'Sandy Shore Crab', category: 'Marine Life', symbol: '🦀', clue: 'Scuttles sideways across the wet tide-line sand', accentHex: '#EA580C' },
      { id: 'spyglass', label: 'Captain Spyglass', category: 'Navigation', symbol: '🔭', clue: 'Brass telescope used to spot sails on the horizon', accentHex: '#B45309' },
      { id: 'wave', label: 'Turquoise Wave', category: 'Ocean', symbol: '🌊', clue: 'Gentle foaming tide lapping against the sandy cove', accentHex: '#0284C7' },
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
            options: ['Red and white stripes', 'Blue and silver checks', 'Solid forest green', 'Purple and gold'],
            correctAnswer: 'Red and white stripes',
            gentleHint: 'Look at the tall beacon on the rocky point in the harbor scene.',
          },
          {
            id: 'q2',
            prompt: 'How many wooden sailboats did Captain Thomas count in the bay?',
            options: ['Four wooden sailboats', 'Ten steamships', 'One canoe', 'Seven submarines'],
            correctAnswer: 'Four wooden sailboats',
            gentleHint: 'An even number between three and five.',
          },
          {
            id: 'q3',
            prompt: 'What treasure did he pick up on the sandy shore?',
            options: ['A pink spiral conch shell', 'A pocket watch', 'A pinecone', 'A porcelain teacup'],
            correctAnswer: 'A pink spiral conch shell',
            gentleHint: 'A classic seashell where you can hear the sound of the ocean.',
          },
          {
            id: 'q4',
            prompt: 'What color was the rowboat resting on the beach?',
            options: ['Painted blue', 'Bright neon green', 'Polished chrome', 'Checkered red'],
            correctAnswer: 'Painted blue',
            gentleHint: 'Matches the calm color of the sky and sea.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'LIGHTHOUSE', category: 'Coastal Beacon', clue: 'Tall striped tower shining a guiding light over the harbor', relatedWords: ['Beacon', 'Coastline', 'Lantern'], distractors: ['Bookcase', 'Tractor', 'Fireplace'] },
      { word: 'SAILBOAT', category: 'Harbor Vessel', clue: 'Catches the coastal breeze in its white canvas sails', relatedWords: ['Breeze', 'Harbor', 'Rudder'], distractors: ['Anvil', 'Typewriter', 'Quilt'] },
      { word: 'SEASHELL', category: 'Beach Keepsake', clue: 'Smooth spiral treasure left behind by the gentle tide', relatedWords: ['Shoreline', 'Sand', 'Tidepool'], distractors: ['Bookshelf', 'Kettle', 'Violin'] },
      { word: 'COMPASS', category: 'Mariner Tool', clue: 'Brass instrument whose needle always points north', relatedWords: ['North', 'Voyage', 'Direction'], distractors: ['Teapot', 'Pillow', 'Strawberry'] },
      { word: 'HARBOR', category: 'Sheltered Bay', clue: 'Calm coastal inlet where boats moor safely by the dock', relatedWords: ['Pier', 'Mooring', 'Cove'], distractors: ['Desert', 'Attic', 'Orchard'] },
      { word: 'STARFISH', category: 'Tidepool Friend', clue: 'Five-armed sea creature resting in clear shallow water', relatedWords: ['Tidepool', 'Coastal', 'Ocean'], distractors: ['Chimney', 'Wrench', 'Curtain'] },
      { word: 'ANCHOR', category: 'Ship Equipment', clue: 'Heavy iron hook that holds a boat steady in the cove', relatedWords: ['Chain', 'Seabed', 'Steady'], distractors: ['Feather', 'Daisy', 'Violin'] },
      { word: 'HORIZON', category: 'Ocean View', clue: 'Distant line where the turquoise sea meets the morning sky', relatedWords: ['Sunrise', 'Vista', 'Ocean'], distractors: ['Drawer', 'Carpet', 'Thimble'] },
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
      { id: 'piano', label: 'Grand Piano', category: 'Keyboard', symbol: '🎹', clue: 'Polished concert piano at the center of the wooden stage', accentHex: '#4F46E5' },
      { id: 'violin', label: 'Acoustic Violin', category: 'Strings', symbol: '🎻', clue: 'Carved wooden instrument played with a horsehair bow', accentHex: '#B45309' },
      { id: 'lantern', label: 'Golden Lantern', category: 'Illumination', symbol: '🏮', clue: 'Warm glowing lights strung across the pavilion rafters', accentHex: '#D97706' },
      { id: 'sheet_music', label: 'Melody Score', category: 'Composition', symbol: '🎼', clue: 'Pages of musical notes resting on the conductor stand', accentHex: '#0284C7' },
      { id: 'moon', label: 'Crescent Moon', category: 'Twilight Sky', symbol: '🌙', clue: 'Silver moon shining above the pine trees at dusk', accentHex: '#7C3AED' },
      { id: 'trumpet', label: 'Brass Horn', category: 'Brass', symbol: '🎺', clue: 'Golden wind instrument with three smooth valves', accentHex: '#CA8A04' },
      { id: 'guitar', label: 'Classical Guitar', category: 'Strings', symbol: '🎸', clue: 'Six-stringed acoustic instrument with a warm cedar tone', accentHex: '#9A3412' },
      { id: 'bell', label: 'Chime Bell', category: 'Percussion', symbol: '🔔', clue: 'Rings a clear golden note at the start of the concert', accentHex: '#EAB308' },
      { id: 'flute', label: 'Silver Flute', category: 'Woodwind', symbol: '🪈', clue: 'Plays airy bird-like trills in the evening symphony', accentHex: '#0EA5E9' },
      { id: 'star', label: 'Evening Star', category: 'Twilight Sky', symbol: '🌟', clue: 'First bright star twinkling above the concert pavilion', accentHex: '#F59E0B' },
      { id: 'bouquet_stage', label: 'Stage Flowers', category: 'Tribute', symbol: '🌺', clue: 'Colorful blossoms placed beside the piano bench', accentHex: '#E11D48' },
      { id: 'harp', label: 'Concert Harp', category: 'Strings', symbol: '🎵', clue: 'Graceful plucked strings that sound like a gentle waterfall', accentHex: '#6D28D9' },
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
            options: ['The ebony grand piano', 'The brass Sousaphone', 'The snare drum', 'The accordion'],
            correctAnswer: 'The ebony grand piano',
            gentleHint: 'It sits right in the center of the wooden stage with 88 keys.',
          },
          {
            id: 'q2',
            prompt: 'What instrument did her brother Julian play alongside her?',
            options: ['A carved wooden violin', 'An electric bass', 'A bagpipe', 'A xylophone'],
            correctAnswer: 'A carved wooden violin',
            gentleHint: 'A classic bowed string instrument tucked under the chin.',
          },
          {
            id: 'q3',
            prompt: 'What illuminated the woodland pavilion rafters above the musicians?',
            options: ['Golden string lanterns', 'Fluorescent office tubes', 'Car headlights', 'Campfire flares'],
            correctAnswer: 'Golden string lanterns',
            gentleHint: 'Warm hanging lights strung through the trees and rafters.',
          },
          {
            id: 'q4',
            prompt: 'What phase of the moon was shining in the twilight sky?',
            options: ['A silver crescent moon', 'A blood eclipse', 'Midday sun', 'No moon at all'],
            correctAnswer: 'A silver crescent moon',
            gentleHint: 'Shaped like a gentle curved silver smile in the night sky.',
          },
        ],
      },
    ],
    wordPuzzles: [
      { word: 'SYMPHONY', category: 'Orchestral Music', clue: 'Rich musical work played by strings, woodwinds, and piano', relatedWords: ['Harmony', 'Orchestra', 'Concert'], distractors: ['Wrench', 'Snowplow', 'Concrete'] },
      { word: 'VIOLIN', category: 'Bowed String Instrument', clue: 'Four-stringed wooden instrument played with a horsehair bow', relatedWords: ['Strings', 'Melody', 'Bow'], distractors: ['Anchor', 'Toaster', 'Shovel'] },
      { word: 'LANTERN', category: 'Pavilion Light', clue: 'Warm glowing lamp hanging from the wooden rafters', relatedWords: ['Glow', 'Twilight', 'Warmth'], distractors: ['Iceberg', 'Propeller', 'Submarine'] },
      { word: 'MELODY', category: 'Musical Tune', clue: 'A memorable sequence of notes that you can hum along to', relatedWords: ['Rhythm', 'Song', 'Notes'], distractors: ['Gravel', 'Hammer', 'Traffic'] },
      { word: 'PAVILION', category: 'Woodland Stage', clue: 'Open-air timber shelter where the community gathers for music', relatedWords: ['Stage', 'Benches', 'Gathering'], distractors: ['Freezer', 'Tunnel', 'Furnace'] },
      { word: 'HARMONY', category: 'Blended Chords', clue: 'Two or more musical notes sounding pleasant together', relatedWords: ['Chord', 'Duet', 'Resonance'], distractors: ['Scissors', 'Cactus', 'Kettle'] },
      { word: 'PIANO', category: 'Concert Instrument', clue: 'Has ivory and ebony keys that strike felt hammers on strings', relatedWords: ['Keys', 'Sonata', 'Grand'], distractors: ['Anchor', 'Compass', 'Sailboat'] },
      { word: 'CRESCENT', category: 'Evening Moon Shape', clue: 'Curved silver shape of the young moon at twilight', relatedWords: ['Starlight', 'Moon', 'Evening'], distractors: ['Anvil', 'Radiator', 'Pickaxe'] },
    ],
  },
};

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
