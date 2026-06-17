import type { ImageSourcePropType } from 'react-native';

export interface ArticleSection {
  heading?: string;
  body: string;
}

export interface Article {
  id: string;
  categoryId: number;
  title: string;
  tag: string;
  date: string;
  readTime: string;
  image: ImageSourcePropType;
  intro: string;
  sections: ArticleSection[];
  tips?: string[];
  hasAudio?: boolean;
  kidFriendly?: boolean;
}

export interface ArticleCategory {
  id: number;
  title: string;
  subtitle: string;
  image: ImageSourcePropType;
  accent: string;
}

const remoteImage = (photo: string): ImageSourcePropType => ({
  uri: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=80`,
});

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  {
    id: 1,
    title: 'Daily Dental Care',
    subtitle: 'Habits that keep your smile strong',
    image: remoteImage('photo-1606811971618-4486d14f3f99'),
    accent: '#0EA5E9',
  },
  {
    id: 2,
    title: 'Kids',
    subtitle: 'Fun dental care for little smiles',
    image: remoteImage('photo-1503454537195-1dcabb73ffb9'),
    accent: '#F59E0B',
  },
  {
    id: 3,
    title: 'Dental Protection',
    subtitle: 'Shield your teeth from damage',
    image: remoteImage('photo-1526232761682-d26e03ac148e'),
    accent: '#10B981',
  },
  {
    id: 4,
    title: 'Orthodontics',
    subtitle: 'Straighter teeth, healthier bite',
    image: remoteImage('photo-1609840114035-3c981b782dfe'),
    accent: '#8B5CF6',
  },
  {
    id: 5,
    title: 'Cosmetic Dentistry',
    subtitle: 'The science behind a brighter smile',
    image: remoteImage('photo-1524504388940-b1c1722653e1'),
    accent: '#EC4899',
  },
  {
    id: 6,
    title: 'Deep Cleaning',
    subtitle: 'Beyond the toothbrush',
    image: remoteImage('photo-1588776814546-1ffcf47267a5'),
    accent: '#06B6D4',
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'daily-healthy-teeth',
    categoryId: 1,
    title: 'How to Maintain Healthy Teeth Every Day',
    tag: 'Daily Routine',
    date: 'May 14, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1606811841689-23dfddce3e95'),
    intro:
      'Strong teeth are built on small habits repeated every single day. You do not need expensive products or complicated routines, just consistency and the right technique.',
    sections: [
      {
        heading: 'The two-minute rule',
        body: 'Brush twice a day for a full two minutes. Split your mouth into four zones and give each one 30 seconds so the back teeth and gum line get the same attention as the front teeth.',
      },
      {
        heading: 'Angle matters more than pressure',
        body: 'Hold the brush at 45 degrees toward the gum line and use short, gentle strokes. Hard scrubbing wears enamel and pushes gums back, while soft bristles remove plaque safely.',
      },
      {
        heading: 'Protect the hours between brushing',
        body: 'Every sweet snack or sugary drink starts an acid attack that lasts about 30 minutes. Water, cheese, nuts, and crunchy vegetables help neutralize acid between meals.',
      },
    ],
    tips: [
      'Brush twice daily for two full minutes',
      'Use fluoride toothpaste, spit but do not rinse',
      'Wait 30 minutes to brush after acidic food',
      'Drink water after every meal or snack',
    ],
    hasAudio: true,
  },
  {
    id: 'daily-brushing-technique',
    categoryId: 1,
    title: 'The Right Way to Brush Your Teeth',
    tag: 'Technique',
    date: 'May 2, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1588776814546-1ffcf47267a5'),
    intro:
      'Most people brush every day and still develop cavities. The problem is rarely effort, it is technique. A few small corrections can remove far more plaque.',
    sections: [
      {
        heading: 'Start where you usually finish',
        body: 'Everyone has a favorite starting corner, and the final teeth often get rushed. Begin on the opposite side tomorrow so the neglected areas get your freshest attention.',
      },
      {
        heading: 'Clean the gum line',
        body: 'Plaque hides where teeth meet gums. Aim the bristles slightly under the edge of the gum and move in small circles instead of wide scrubbing strokes.',
      },
      {
        heading: 'Do not forget the tongue',
        body: 'The tongue holds many odor-causing bacteria. Finish with a few gentle sweeps from back to front using your brush or a scraper.',
      },
    ],
    tips: [
      'Replace your brush every 3 months',
      'Use soft bristles and light pressure',
      'Spit, do not rinse after brushing',
      'Brush your tongue every time',
    ],
  },
  {
    id: 'daily-flossing-gums',
    categoryId: 1,
    title: 'Why Flossing Is Essential for Gum Health',
    tag: 'Gum Care',
    date: 'Apr 18, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1606811971618-4486d14f3f99'),
    intro:
      'A toothbrush cleans only the open surfaces of teeth. The tight spaces between teeth are exactly where gum irritation and hidden cavities often begin.',
    sections: [
      {
        heading: 'Bleeding is a signal',
        body: 'If gums bleed when you start flossing, inflammation is already present. Gentle daily cleaning usually helps bleeding fade within one to two weeks.',
      },
      {
        heading: 'Use the C-shape technique',
        body: 'Slide floss gently between teeth, curve it around one tooth, and wipe up and down. Repeat against the neighbor before moving forward.',
      },
      {
        heading: 'Pick a tool you will use',
        body: 'String floss, floss picks, and water flossers can all help. The best choice is the one you can repeat every night without skipping.',
      },
    ],
    tips: [
      'Floss once daily, ideally before brushing',
      'Curve the floss around each tooth',
      'Try a water flosser around braces or bridges',
      'Ask your dentist if bleeding lasts beyond two weeks',
    ],
  },
  {
    id: 'daily-morning-night-routine',
    categoryId: 1,
    title: 'Morning vs Night: Building a Routine That Sticks',
    tag: 'Habit Building',
    date: 'Jun 1, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1530026186672-2cd00ffc50fe'),
    intro:
      'A good routine removes decisions. When brushing, flossing, and rinsing live in the same order each day, healthy teeth become the default.',
    sections: [
      {
        heading: 'Make night the non-negotiable session',
        body: 'Night brushing removes the day of plaque and food before saliva slows during sleep. If you only floss once, do it before the bedtime brush.',
      },
      {
        heading: 'Keep mornings simple',
        body: 'Morning brushing refreshes breath and adds fluoride before breakfast or after it. If you eat acidic foods, wait 30 minutes before brushing.',
      },
      {
        heading: 'Use visible cues',
        body: 'Keep floss beside the toothbrush, not hidden in a drawer. A visible cue turns an intention into an automatic step.',
      },
    ],
    tips: [
      'Brush before bed every night',
      'Floss before the bedtime brush',
      'Keep supplies visible on the sink',
      'Connect brushing to a routine you already do',
    ],
  },
  {
    id: 'daily-toothpaste-fluoride',
    categoryId: 1,
    title: 'Choosing Toothpaste Without Falling for Hype',
    tag: 'Products',
    date: 'Jun 3, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1559757148-5c350d0d3c56'),
    intro:
      'The toothpaste aisle is crowded, but the most important ingredient is simple. Fluoride protects enamel better than trendy additives or dramatic packaging.',
    sections: [
      {
        heading: 'Look for fluoride first',
        body: 'Fluoride helps repair early mineral loss before it becomes a cavity. For most people, a standard fluoride toothpaste is the best daily choice.',
      },
      {
        heading: 'Match special needs carefully',
        body: 'Sensitive teeth may benefit from potassium nitrate or stannous fluoride. Whitening pastes can lift surface stains, but rough formulas can be too abrasive for daily use.',
      },
      {
        heading: 'Avoid overpromising products',
        body: 'Charcoal powders and very abrasive pastes can scratch enamel. If a product promises instant transformation, ask your dentist before making it a habit.',
      },
    ],
    tips: [
      'Choose fluoride toothpaste for daily use',
      'Use sensitive formulas consistently for two weeks',
      'Avoid abrasive charcoal powders',
      'Children need age-appropriate toothpaste amounts',
    ],
  },
  {
    id: 'daily-mouthwash-smart',
    categoryId: 1,
    title: 'Mouthwash: Helpful Add-On or False Security?',
    tag: 'Fresh Breath',
    date: 'Jun 5, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1551190822-a9333d879b1f'),
    intro:
      'Mouthwash can support a good routine, but it cannot replace brushing or cleaning between teeth. Used correctly, it adds protection without washing fluoride away.',
    sections: [
      {
        heading: 'Use it at the right time',
        body: 'Avoid rinsing right after brushing because it can remove concentrated fluoride. Use mouthwash after lunch or at another separate time of day.',
      },
      {
        heading: 'Pick the purpose',
        body: 'Fluoride rinses help cavity risk, antiseptic rinses help gum inflammation, and alcohol-free fresh breath rinses are gentler for dry mouth.',
      },
      {
        heading: 'Know what it cannot do',
        body: 'Rinse cannot remove sticky plaque that needs bristles or floss. Think of it as support, not the main cleaning step.',
      },
    ],
    tips: [
      'Use mouthwash away from brushing time',
      'Choose alcohol-free if your mouth feels dry',
      'Do not use rinse to replace flossing',
      'Ask about prescription rinse for gum problems',
    ],
  },
  {
    id: 'daily-diet-smile',
    categoryId: 1,
    title: 'Foods That Help Your Teeth Between Brushings',
    tag: 'Nutrition',
    date: 'Jun 7, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1498837167922-ddd27525d352'),
    intro:
      'What you snack on matters because teeth spend hours recovering from meals. Smart choices can reduce acid, support saliva, and protect enamel.',
    sections: [
      {
        heading: 'Choose tooth-friendly snacks',
        body: 'Cheese, plain yogurt, nuts, and crunchy vegetables are better for enamel than sticky sweets or frequent crackers. They help keep the mouth less acidic.',
      },
      {
        heading: 'Limit sipping and grazing',
        body: 'Frequency matters more than the size of a treat. Constant sips of sweet drinks keep teeth under acid attack for much of the day.',
      },
      {
        heading: 'Use water as a reset',
        body: 'Water rinses away sugar and acids while supporting saliva. It is the easiest upgrade after coffee, juice, snacks, or meals.',
      },
    ],
    tips: [
      'Choose cheese, nuts, yogurt, and vegetables',
      'Keep sweet drinks with meals, not all day',
      'Drink water after coffee or juice',
      'Avoid sticky snacks that cling to grooves',
    ],
  },
  {
    id: 'kids-baby-teeth',
    categoryId: 2,
    title: 'Why Baby Teeth Matter More Than You Think',
    tag: 'Parents Guide',
    date: 'May 20, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1503454537195-1dcabb73ffb9'),
    intro:
      'Baby teeth fall out, but they are not disposable. They hold space, support speech, and help children chew comfortably while adult teeth develop.',
    sections: [
      {
        heading: 'They guide adult teeth',
        body: 'Each baby tooth reserves room for the adult tooth beneath it. Losing one too early can let nearby teeth drift and block the adult tooth from coming in straight.',
      },
      {
        heading: 'Decay moves quickly',
        body: 'Baby teeth have thinner enamel, so small cavities can become painful faster. Early care prevents infection and protects eating, sleep, and school focus.',
      },
      {
        heading: 'Start before the first tooth',
        body: 'Wipe gums after feeds, then switch to a soft baby brush when the first tooth appears. The first dental visit should happen by the first birthday.',
      },
    ],
    tips: [
      'First dental visit by the first birthday',
      'Use a rice-grain smear of toothpaste under age 3',
      'Never send a child to bed with a milk bottle',
      'Brush for kids until they have strong hand skills',
    ],
    kidFriendly: true,
  },
  {
    id: 'kids-sugar-bugs',
    categoryId: 2,
    title: 'The Sugar Bug Story: Explaining Cavities to Kids',
    tag: 'Story Time',
    date: 'May 8, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1516627145497-ae6968895b74'),
    intro:
      'Children cooperate more when brushing has a story. Turning plaque into sugar bugs gives kids a clear villain and a reason to help.',
    sections: [
      {
        heading: 'Meet the sugar bugs',
        body: 'Explain that tiny sugar bugs party on teeth after snacks and leave sticky footprints. The toothbrush is the superhero broom that sweeps them away.',
      },
      {
        heading: 'Make brushing interactive',
        body: 'Narrate the chase while you brush: bugs behind the back teeth, bugs hiding near the gums, bugs running from the minty bubbles.',
      },
      {
        heading: 'Make the dentist the helper',
        body: 'Describe checkups as visits to the sugar bug expert. Avoid scary words and keep your own tone calm and confident.',
      },
    ],
    tips: [
      'Turn brushing into a two-minute bug chase',
      'Use a sticker chart for brushing streaks',
      'Let kids pick a toothbrush color',
      'Keep dental words positive and simple',
    ],
    kidFriendly: true,
  },
  {
    id: 'kids-first-visit',
    categoryId: 2,
    title: "Your Child's First Dental Visit: A Parent's Playbook",
    tag: 'First Visit',
    date: 'Apr 25, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1540479859555-17af45c78602'),
    intro:
      'A calm first visit shapes how a child feels about dental care for years. Preparation at home makes the office feel familiar instead of surprising.',
    sections: [
      {
        heading: 'Practice before the appointment',
        body: 'Count teeth in a teddy bear mouth, read a dentist story, and let your child open wide in the mirror. Keep the activity playful and short.',
      },
      {
        heading: 'What usually happens',
        body: 'A first visit is often a ride in the chair, tooth counting, gentle cleaning, and parent coaching about brushing, fluoride, and snacks.',
      },
      {
        heading: 'If tears happen',
        body: 'Stay relaxed and let the dental team lead. A simple celebration afterward helps the day end with a win, even if the visit was emotional.',
      },
    ],
    tips: [
      'Book morning appointments for young kids',
      'Play dentist at home first',
      'Avoid words like pain, shot, or drill',
      'Celebrate every visit calmly',
    ],
    kidFriendly: true,
  },
  {
    id: 'kids-brushing-games',
    categoryId: 2,
    title: 'Brushing Games That Make Two Minutes Fly',
    tag: 'Fun Habits',
    date: 'Jun 2, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1523240795612-9a054b0db644'),
    intro:
      'Kids do not need lectures to brush longer. They need a clear game, a timer, and an adult who keeps the routine predictable.',
    sections: [
      {
        heading: 'Use a mission timer',
        body: 'Pick a two-minute song or timer and divide the mouth into four zones. Each zone gets one verse, one color, or one mission level.',
      },
      {
        heading: 'Let kids lead, then finish',
        body: 'Give children a turn first so they feel ownership. An adult should finish the brushing until the child can clean thoroughly on their own.',
      },
      {
        heading: 'Reward consistency, not perfection',
        body: 'Sticker charts work best when they celebrate showing up. Keep rewards small and avoid making brushing feel like a negotiation.',
      },
    ],
    tips: [
      'Use a favorite two-minute song',
      'Divide the mouth into four zones',
      'Let kids brush first, then parents finish',
      'Reward streaks with simple stickers',
    ],
    kidFriendly: true,
  },
  {
    id: 'kids-teen-braces',
    categoryId: 2,
    title: 'Teen Braces: Helping Kids Stay Clean and Confident',
    tag: 'Teen Care',
    date: 'Jun 4, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1609840114035-3c981b782dfe'),
    intro:
      'Braces add new hiding places for food and plaque. Teens do best when they have the right tools and a routine that fits school days.',
    sections: [
      {
        heading: 'Pack a braces kit',
        body: 'A travel brush, interdental brushes, wax, and floss picks can save a school day. Keeping tools in a bag removes embarrassment and excuses.',
      },
      {
        heading: 'Watch for white spots',
        body: 'Chalky white marks around brackets are early enamel damage. Better cleaning and fluoride can stop them before they become permanent scars.',
      },
      {
        heading: 'Keep food rules practical',
        body: 'Hard candy, ice, sticky sweets, and popcorn kernels cause many broken brackets. Softer swaps keep treatment moving without constant repairs.',
      },
    ],
    tips: [
      'Keep a small braces kit at school',
      'Use interdental brushes around brackets',
      'Avoid sticky and hard snacks',
      'Call the orthodontist for loose brackets',
    ],
    kidFriendly: true,
  },
  {
    id: 'kids-snack-swaps',
    categoryId: 2,
    title: 'Smart Snack Swaps for Cavity-Prone Kids',
    tag: 'Nutrition',
    date: 'Jun 6, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1512621776951-a57141f2eefd'),
    intro:
      'Kids can enjoy snacks without bathing teeth in sugar all afternoon. The biggest win is changing frequency and choosing foods that do not stick.',
    sections: [
      {
        heading: 'Sticky snacks are the problem',
        body: 'Fruit snacks, gummies, caramel, and chewy bars cling to grooves for a long time. Fresh fruit, cheese, yogurt, and nuts clear faster.',
      },
      {
        heading: 'Juice counts as sugar',
        body: 'Even natural juice feeds cavity-causing bacteria. Keep juice with meals, use small portions, and make water the everyday drink.',
      },
      {
        heading: 'Make swaps visible',
        body: 'Keep tooth-friendly snacks easy to reach. Children pick better options when the healthy choice is already washed, packed, and visible.',
      },
    ],
    tips: [
      'Choose fresh fruit over sticky fruit snacks',
      'Serve juice with meals only',
      'Offer cheese or yogurt after sweets',
      'Send water as the default school drink',
    ],
    kidFriendly: true,
  },
  {
    id: 'kids-dental-anxiety',
    categoryId: 2,
    title: 'How to Calm Dental Anxiety Before It Starts',
    tag: 'Confidence',
    date: 'Jun 8, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1540569014015-19a7be504e3a'),
    intro:
      'A child learns how to feel about the dentist from the adults around them. Calm language and predictable visits build trust early.',
    sections: [
      {
        heading: 'Keep explanations short',
        body: 'Say the dentist will count teeth, clean them, and help keep them strong. Too many details can create worry where none existed.',
      },
      {
        heading: 'Avoid transferring adult fear',
        body: 'Even reassuring phrases like it will not hurt can make a child focus on pain. Use positive, neutral words and let the dental team explain tools.',
      },
      {
        heading: 'Create predictable wins',
        body: 'Regular checkups feel easier than emergency visits. Familiarity builds confidence because children know what will happen next.',
      },
    ],
    tips: [
      'Use calm, simple dental language',
      'Do not share scary dental stories',
      'Bring a comfort item if allowed',
      'Schedule regular checkups before problems appear',
    ],
    kidFriendly: true,
  },
  {
    id: 'protection-mouthguards',
    categoryId: 3,
    title: 'Mouthguards: The Cheapest Dental Insurance in Sports',
    tag: 'Sports Safety',
    date: 'May 17, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1526232761682-d26e03ac148e'),
    intro:
      'A knocked-out tooth costs far more to restore than a properly fitted mouthguard. Any sport with impact, speed, or falls deserves protection.',
    sections: [
      {
        heading: 'Who needs one',
        body: 'Football and boxing are obvious, but many dental injuries happen in basketball, skating, cycling, and playground sports. Braces make protection even more important.',
      },
      {
        heading: 'Fit decides protection',
        body: 'Stock guards are loose, boil-and-bite guards are better, and custom guards fit best. A guard that stays in place protects better and is easier to breathe through.',
      },
      {
        heading: 'Act quickly after trauma',
        body: 'If a permanent tooth is knocked out, hold it by the crown, rinse gently, store it in milk, and reach a dentist urgently.',
      },
    ],
    tips: [
      'Use a guard for contact and fall-risk sports',
      'Custom guards protect best',
      'Replace growing kids guards regularly',
      'A knocked-out tooth needs urgent dental care',
    ],
  },
  {
    id: 'protection-fluoride',
    categoryId: 3,
    title: 'Fluoride, Explained Without the Myths',
    tag: 'Prevention',
    date: 'May 5, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1576091160550-2173dba999ef'),
    intro:
      'Fluoride is one of dentistrys most proven prevention tools. It helps enamel recover from daily acid attacks before damage needs a filling.',
    sections: [
      {
        heading: 'How fluoride protects enamel',
        body: 'Enamel loses and regains minerals every day. Fluoride speeds the repair phase and makes the rebuilt surface more resistant to future acid.',
      },
      {
        heading: 'Dose matters',
        body: 'Adults can use a normal ribbon of fluoride toothpaste. Young children need much smaller amounts because they are more likely to swallow toothpaste.',
      },
      {
        heading: 'High-risk mouths need more help',
        body: 'Dry mouth, braces, gum recession, and frequent cavities may call for fluoride varnish, prescription paste, or extra rinses.',
      },
    ],
    tips: [
      'Spit, do not rinse after brushing',
      'Ask about varnish if cavities repeat',
      'Use age-appropriate toothpaste amounts for kids',
      'Fluoride can stop early enamel damage',
    ],
  },
  {
    id: 'protection-grinding',
    categoryId: 3,
    title: 'Grinding Your Teeth at Night? Your Jaw Is Telling You',
    tag: 'Bruxism',
    date: 'Apr 12, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1606206873764-fd15e242df52'),
    intro:
      'Night grinding can flatten enamel before you notice pain. Morning jaw soreness, headaches, and chipped edges are clues worth taking seriously.',
    sections: [
      {
        heading: 'Watch for the signs',
        body: 'Flattened teeth, tooth sensitivity, jaw tightness, temple headaches, and a partner hearing grinding can all point to bruxism.',
      },
      {
        heading: 'Stress and sleep play a role',
        body: 'Grinding often increases during stressful seasons or poor sleep. Alcohol and late caffeine can make clenching worse for some people.',
      },
      {
        heading: 'Protect the enamel',
        body: 'A custom night guard does not stop grinding, but it absorbs force so the guard wears down instead of your teeth.',
      },
    ],
    tips: [
      'Morning jaw pain is a common clue',
      'Ask about a custom night guard',
      'Reduce late caffeine and alcohol',
      'Keep lips together and teeth apart at rest',
    ],
  },
  {
    id: 'protection-sensitive-teeth',
    categoryId: 3,
    title: 'Sensitive Teeth: When Cold Drinks Send a Warning',
    tag: 'Sensitivity',
    date: 'Jun 1, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1550831107-1553da8c8464'),
    intro:
      'Sensitivity is common, but it is not random. Exposed dentin, worn enamel, gum recession, cracks, and cavities can all make cold feel sharp.',
    sections: [
      {
        heading: 'Find the pattern',
        body: 'Brief cold sensitivity across many teeth often points to enamel wear or gum recession. Pain that lingers in one tooth needs a dental exam.',
      },
      {
        heading: 'Protect exposed dentin',
        body: 'Sensitive toothpaste can block tiny channels inside dentin when used daily. It works gradually, so give it at least two weeks.',
      },
      {
        heading: 'Stop the triggers',
        body: 'Hard brushing, acidic drinks, whitening overuse, and grinding can worsen sensitivity. Fixing the cause matters more than masking the symptom.',
      },
    ],
    tips: [
      'Use sensitive toothpaste every day',
      'Switch to a soft brush',
      'Limit acidic drinks and whitening overuse',
      'See a dentist for lingering one-tooth pain',
    ],
  },
  {
    id: 'protection-cracked-tooth',
    categoryId: 3,
    title: 'Cracked Tooth Warning Signs You Should Not Ignore',
    tag: 'Tooth Injury',
    date: 'Jun 3, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1582719471384-894fbb16e074'),
    intro:
      'Cracks can be hard to see but easy to feel. Pain on biting, sudden temperature sensitivity, or a sharp edge deserves attention before the crack spreads.',
    sections: [
      {
        heading: 'Pain on release is a clue',
        body: 'A cracked tooth often hurts when you release a bite rather than when you bite down. The tiny movement irritates the nerve inside.',
      },
      {
        heading: 'Small cracks can become big breaks',
        body: 'Chewing ice, hard candy, popcorn kernels, or pens can extend a crack. Early treatment may save tooth structure.',
      },
      {
        heading: 'Treatment depends on depth',
        body: 'Minor cracks may need bonding or a crown. Deeper cracks reaching the nerve may need root canal treatment or more complex care.',
      },
    ],
    tips: [
      'Do not chew ice or hard candy',
      'Call for pain when biting or releasing',
      'Avoid chewing on the sore side',
      'Wear a guard if grinding caused the crack',
    ],
  },
  {
    id: 'protection-dry-mouth',
    categoryId: 3,
    title: 'Dry Mouth: Why Saliva Is Your Natural Shield',
    tag: 'Saliva Care',
    date: 'Jun 5, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1584515933487-779824d29309'),
    intro:
      'Saliva rinses food, buffers acids, and brings minerals back to enamel. When your mouth stays dry, cavity risk can rise quickly.',
    sections: [
      {
        heading: 'Common causes',
        body: 'Many medications, mouth breathing, dehydration, smoking, and some medical conditions reduce saliva. The cause is often hidden in a daily routine.',
      },
      {
        heading: 'Small habits help',
        body: 'Sip water often, chew sugar-free gum, avoid alcohol-based rinses, and use a humidifier if nighttime dryness is severe.',
      },
      {
        heading: 'Extra prevention matters',
        body: 'Dry mouth may require fluoride varnish, prescription toothpaste, or more frequent cleanings because plaque becomes more damaging.',
      },
    ],
    tips: [
      'Sip water through the day',
      'Chew sugar-free xylitol gum after meals',
      'Avoid alcohol-based mouthwash',
      'Ask your dentist about extra fluoride',
    ],
  },
  {
    id: 'protection-emergency-kit',
    categoryId: 3,
    title: 'What to Keep in a Dental Emergency Kit',
    tag: 'Emergency',
    date: 'Jun 7, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1585435557343-3b092031a831'),
    intro:
      'A small dental kit can make the first minutes after a chip, lost filling, or knocked-out tooth much calmer while you contact a dentist.',
    sections: [
      {
        heading: 'Build the basics',
        body: 'Keep gauze, orthodontic wax, a small container with a lid, pain relief, and your dentists phone number together in one pouch.',
      },
      {
        heading: 'Know what is urgent',
        body: 'Facial swelling, fever, uncontrolled bleeding, trauma, or a knocked-out permanent tooth should be treated urgently.',
      },
      {
        heading: 'Temporary means temporary',
        body: 'Drugstore repair materials can cover a sharp edge or lost filling briefly, but they are not a substitute for professional treatment.',
      },
    ],
    tips: [
      'Store your dentist number in the kit',
      'Use milk for a knocked-out permanent tooth',
      'Use wax for poking braces wires',
      'Seek urgent help for swelling or fever',
    ],
  },
  {
    id: 'ortho-braces-basics',
    categoryId: 4,
    title: 'How Braces Actually Move Your Teeth',
    tag: 'Braces',
    date: 'May 11, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1629909613654-28e377c37b09'),
    intro:
      'Braces move teeth through gentle, constant pressure. The process looks simple from the outside, but it depends on careful bone remodeling.',
    sections: [
      {
        heading: 'Bone adapts to pressure',
        body: 'On one side of the tooth, bone slowly dissolves. On the other, new bone forms. This controlled remodeling lets teeth move safely over time.',
      },
      {
        heading: 'Rushing has risks',
        body: 'Teeth move gradually for a reason. Excessive force can damage roots or supporting bone, so steady appointments matter.',
      },
      {
        heading: 'Soreness is normal',
        body: 'Mild pressure after adjustments usually fades in a few days. Sharp pain, poking wires, or loose brackets should be checked.',
      },
    ],
    tips: [
      'Soft foods help after adjustments',
      'Use orthodontic wax for poking wires',
      'Call for loose brackets',
      'Expect progress to be gradual',
    ],
  },
  {
    id: 'ortho-aligners',
    categoryId: 4,
    title: 'Clear Aligners: Honest Answers Before You Start',
    tag: 'Aligners',
    date: 'Apr 28, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1638202993928-7267aad84c31'),
    intro:
      'Clear aligners can be nearly invisible and very effective, but they only work when worn as prescribed. Discipline is part of the treatment.',
    sections: [
      {
        heading: 'The 22-hour rule',
        body: 'Aligners need to stay on teeth around 22 hours a day. Frequent breaks for coffee, snacks, or forgotten afternoons can delay results.',
      },
      {
        heading: 'Know their limits',
        body: 'Aligners handle many gaps, crowding, and mild bite issues. Severe movements may still need braces or a hybrid plan.',
      },
      {
        heading: 'Keep trays clear',
        body: 'Only water should pass while trays are in. Hot drinks warp plastic and colored drinks can stain both trays and teeth.',
      },
    ],
    tips: [
      'Wear aligners 22 hours daily',
      'Remove trays for all food and drinks except water',
      'Clean trays with cool water and clear soap',
      'Change trays at night to sleep through pressure',
    ],
  },
  {
    id: 'ortho-retainers',
    categoryId: 4,
    title: 'Retainers: Why the Last Step Never Really Ends',
    tag: 'After Braces',
    date: 'Apr 5, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1551076805-e1869033e561'),
    intro:
      'After braces or aligners, teeth can drift. Retainers protect the result you worked for and keep small shifts from becoming a second treatment.',
    sections: [
      {
        heading: 'Teeth keep moving',
        body: 'Ligaments around teeth stay responsive to pressure from chewing, growth, and aging. Retainers hold the new position while tissues settle.',
      },
      {
        heading: 'Removable or fixed',
        body: 'Clear removable retainers are easy to clean but only work when worn. Fixed wires are always active but require careful flossing.',
      },
      {
        heading: 'Tight means drifting',
        body: 'If a retainer feels tight after a break, teeth may have moved. Wear it as directed and call your orthodontist if it will not seat fully.',
      },
    ],
    tips: [
      'Keep retainers in the case, never a napkin',
      'Clean removable retainers daily',
      'Wear them exactly as instructed',
      'A tight retainer is a warning sign',
    ],
  },
  {
    id: 'ortho-braces-foods',
    categoryId: 4,
    title: 'Foods to Love and Avoid With Braces',
    tag: 'Food Guide',
    date: 'Jun 2, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1540420773420-3366772f4999'),
    intro:
      'Eating with braces is not about giving up everything. It is about avoiding the few textures that break brackets and trap sugar.',
    sections: [
      {
        heading: 'Soft foods are easiest after adjustments',
        body: 'Soup, eggs, yogurt, pasta, smoothies, and soft fruit are gentle when teeth feel sore after tightening or a new wire.',
      },
      {
        heading: 'Hard and sticky foods cause repairs',
        body: 'Caramel, gum, hard candy, popcorn kernels, ice, and whole apples can bend wires or pop brackets loose.',
      },
      {
        heading: 'Cut instead of bite',
        body: 'Foods like apples, carrots, and sandwiches can still work when cut into smaller pieces and chewed on back teeth.',
      },
    ],
    tips: [
      'Choose soft foods after appointments',
      'Avoid gum, caramel, ice, and hard candy',
      'Cut crunchy foods into small pieces',
      'Brush after sticky or starchy snacks',
    ],
  },
  {
    id: 'ortho-cleaning-braces',
    categoryId: 4,
    title: 'Cleaning Around Brackets Without Missing Spots',
    tag: 'Braces Hygiene',
    date: 'Jun 4, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1582750433449-648ed127bb54'),
    intro:
      'Brackets create ledges where plaque can hide. A few extra tools make braces cleaning faster, cleaner, and less frustrating.',
    sections: [
      {
        heading: 'Brush above and below brackets',
        body: 'Angle the brush down toward the top of brackets, then up toward the bottom. This reaches plaque that a straight-on brush misses.',
      },
      {
        heading: 'Use interdental brushes',
        body: 'Tiny proxy brushes slide under wires and around brackets. They are especially useful after meals when floss is not practical.',
      },
      {
        heading: 'Floss with helpers',
        body: 'Threaders, orthodontic floss, or water flossers make daily cleaning between teeth possible even with wires in the way.',
      },
    ],
    tips: [
      'Brush above and below each bracket',
      'Carry interdental brushes for school or work',
      'Use floss threaders or a water flosser',
      'Look for white spots around brackets',
    ],
  },
  {
    id: 'ortho-bite-problems',
    categoryId: 4,
    title: 'Overbite, Underbite, Crossbite: What the Terms Mean',
    tag: 'Bite Basics',
    date: 'Jun 6, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1587351021759-3e566b6af7cc'),
    intro:
      'Orthodontics is not only about straight front teeth. The way upper and lower teeth meet affects chewing, jaw comfort, and tooth wear.',
    sections: [
      {
        heading: 'Overbite and overjet are different',
        body: 'Overbite describes vertical overlap of front teeth. Overjet describes how far upper front teeth stick forward.',
      },
      {
        heading: 'Underbite and crossbite need timing',
        body: 'Some bite problems are easier to guide while children are still growing. Early assessment can simplify future treatment.',
      },
      {
        heading: 'Function matters',
        body: 'A balanced bite spreads chewing forces evenly. Poor bite contact can contribute to chips, gum stress, or uneven wear.',
      },
    ],
    tips: [
      'Ask what bite issue is being corrected',
      'Children should have an orthodontic check by age 7',
      'Jaw pain or uneven wear deserves evaluation',
      'Treatment timing depends on growth and severity',
    ],
  },
  {
    id: 'ortho-adult-treatment',
    categoryId: 4,
    title: 'Adult Orthodontics: It Is Not Too Late',
    tag: 'Adult Care',
    date: 'Jun 8, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1494790108377-be9c29b29330'),
    intro:
      'Adults can move teeth safely when gums and bone are healthy. Treatment may improve cleaning, bite comfort, and confidence at any age.',
    sections: [
      {
        heading: 'Healthy gums come first',
        body: 'Active gum disease must be controlled before moving teeth. Orthodontic force needs stable bone and gums to be safe.',
      },
      {
        heading: 'Options can be discreet',
        body: 'Clear aligners, ceramic brackets, and limited treatment plans can fit adult schedules and appearance goals.',
      },
      {
        heading: 'Treatment goals differ',
        body: 'Some adults want a full bite correction, while others need targeted movement before crowns, implants, or cosmetic work.',
      },
    ],
    tips: [
      'Get gum health checked before starting',
      'Ask about aligners or ceramic braces',
      'Plan orthodontics before major cosmetic work',
      'Retainers are still required afterward',
    ],
  },
  {
    id: 'cosmetic-whitening',
    categoryId: 5,
    title: 'Teeth Whitening: What Works and What Wastes Money',
    tag: 'Whitening',
    date: 'May 19, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1524504388940-b1c1722653e1'),
    intro:
      'Whitening has more marketing than most dental topics. Real whitening depends on peroxide, healthy enamel, and realistic expectations.',
    sections: [
      {
        heading: 'Only peroxide changes tooth color',
        body: 'Hydrogen peroxide or carbamide peroxide breaks down stain molecules inside enamel. Whitening toothpaste mainly polishes surface stain.',
      },
      {
        heading: 'Dental trays protect gums better',
        body: 'Custom trays hold gel where it belongs and reduce gum irritation. Store strips can help mild staining but fit less precisely.',
      },
      {
        heading: 'Sensitivity is usually temporary',
        body: 'Cold sensitivity can happen during whitening and usually fades. Sensitive toothpaste before and during treatment can help.',
      },
    ],
    tips: [
      'No peroxide means no true whitening',
      'Crowns and fillings do not bleach',
      'Use sensitive toothpaste before whitening',
      'Rinse with water after coffee or tea',
    ],
  },
  {
    id: 'cosmetic-veneers',
    categoryId: 5,
    title: 'Veneers: The Commitment Behind the Perfect Smile',
    tag: 'Veneers',
    date: 'May 1, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1508214751196-bcfd4ca60f91'),
    intro:
      'Veneers can transform chipped, stained, or uneven front teeth. They also require a long-term commitment that should be understood before treatment.',
    sections: [
      {
        heading: 'What a veneer is',
        body: 'A veneer is a thin porcelain or composite shell bonded to the front of a tooth. Porcelain often requires removing a small amount of enamel.',
      },
      {
        heading: 'Material affects longevity',
        body: 'Porcelain resists stains and lasts longer, while composite costs less and is easier to repair but stains and chips sooner.',
      },
      {
        heading: 'Plan the lifetime cost',
        body: 'Veneers eventually need replacement. Ask about maintenance, night guards, and what happens when the first set reaches the end of its life.',
      },
    ],
    tips: [
      'Veneers are often irreversible',
      'Whiten neighboring teeth before shade matching',
      'Use a night guard if you grind',
      'Budget for future replacement',
    ],
  },
  {
    id: 'cosmetic-bonding',
    categoryId: 5,
    title: 'Dental Bonding: Small Fixes, Same-Day Results',
    tag: 'Bonding',
    date: 'Apr 15, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1544005313-94ddf0286df2'),
    intro:
      'Bonding can repair chipped corners, small gaps, and minor shape issues in one visit. It is conservative, affordable, and very useful for front teeth.',
    sections: [
      {
        heading: 'How bonding works',
        body: 'Tooth-colored resin is sculpted onto enamel and hardened with a curing light. Little or no drilling is usually needed.',
      },
      {
        heading: 'Where it works best',
        body: 'Bonding shines for small chips, narrow gaps, exposed roots, and one or two teeth that need subtle reshaping.',
      },
      {
        heading: 'Know the limits',
        body: 'Composite can stain faster than porcelain and may chip if you bite nails, pens, or ice. Touch-ups are part of long-term care.',
      },
    ],
    tips: [
      'Bonding is often completed in one visit',
      'Avoid biting hard objects with bonded edges',
      'Coffee and wine can stain composite',
      'It can be a preview before veneers',
    ],
  },
  {
    id: 'cosmetic-smile-design',
    categoryId: 5,
    title: 'Smile Design: How Dentists Plan Natural Results',
    tag: 'Smile Design',
    date: 'Jun 2, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1531746020798-e6953c6e8e04'),
    intro:
      'The best cosmetic dentistry does not look copied and pasted. Smile design balances tooth shape, face shape, gum line, color, and personality.',
    sections: [
      {
        heading: 'Photos guide the plan',
        body: 'Dentists study smiles at rest, during speech, and in full expression. The goal is harmony, not simply making every tooth bright and square.',
      },
      {
        heading: 'Mockups reduce surprises',
        body: 'Digital previews or temporary mockups let you see proposed changes before committing to veneers, bonding, or crowns.',
      },
      {
        heading: 'Natural color matters',
        body: 'A believable shade usually matches the eyes and face better than the brightest option on a chart.',
      },
    ],
    tips: [
      'Ask for a preview or mockup',
      'Bring photos of smiles you like',
      'Choose natural harmony over maximum whiteness',
      'Discuss gum shape as well as tooth shape',
    ],
  },
  {
    id: 'cosmetic-gum-contouring',
    categoryId: 5,
    title: 'Gum Contouring: When the Frame Changes the Smile',
    tag: 'Gum Line',
    date: 'Jun 4, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1464863979621-258859e62245'),
    intro:
      'Sometimes teeth look short or uneven because of the gum line, not the teeth themselves. Gum contouring can refine the frame of a smile.',
    sections: [
      {
        heading: 'Why gums look uneven',
        body: 'Genetics, tooth eruption, gum overgrowth, or recession can make one tooth look shorter or longer than its neighbor.',
      },
      {
        heading: 'Contouring must respect biology',
        body: 'A dentist measures gum and bone levels before reshaping. Removing too much tissue can cause sensitivity or unstable results.',
      },
      {
        heading: 'It often pairs with other care',
        body: 'Whitening, bonding, veneers, or orthodontics may be part of the plan when tooth position or color also affects the smile.',
      },
    ],
    tips: [
      'Ask if bone levels need evaluation first',
      'Review before-and-after photos',
      'Expect healing time before final cosmetic work',
      'Treat gum inflammation before contouring',
    ],
  },
  {
    id: 'cosmetic-crowns-front-teeth',
    categoryId: 5,
    title: 'Front Tooth Crowns That Still Look Like You',
    tag: 'Crowns',
    date: 'Jun 6, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1529626455594-4ff0802cfb7e'),
    intro:
      'A front tooth crown needs strength and artistry. Shape, translucency, and gum fit all decide whether it disappears into the smile.',
    sections: [
      {
        heading: 'Color is not one flat shade',
        body: 'Natural teeth have gradients, translucency, and tiny surface details. Good crowns copy those features instead of using one solid color.',
      },
      {
        heading: 'Gums reveal poor fit',
        body: 'A crown margin should be smooth and cleanable. Irritated gums around a crown can signal fit, cement, or hygiene problems.',
      },
      {
        heading: 'Photos help the lab',
        body: 'Close-up photos and shade tabs help technicians match the neighboring teeth, especially for a single front tooth.',
      },
    ],
    tips: [
      'Whiten first if you plan to whiten later',
      'Ask for custom shade matching',
      'Keep crown edges clean with floss',
      'Report gum irritation around crowns',
    ],
  },
  {
    id: 'cosmetic-stain-prevention',
    categoryId: 5,
    title: 'Keeping a Bright Smile After Whitening',
    tag: 'Maintenance',
    date: 'Jun 8, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1484723091739-30a097e8f929'),
    intro:
      'Whitening results last longer when daily habits change. You do not need to avoid every favorite drink, but timing and rinsing matter.',
    sections: [
      {
        heading: 'The first days matter most',
        body: 'Teeth can be more prone to new stains right after whitening. Follow your dentists guidance about coffee, tea, wine, and colorful sauces.',
      },
      {
        heading: 'Rinse after dark drinks',
        body: 'Water after coffee or tea reduces how long pigments sit on enamel. A straw can help with iced drinks.',
      },
      {
        heading: 'Touch-ups beat overuse',
        body: 'Planned touch-ups are safer than frequent random whitening. Too much whitening can increase sensitivity without improving the result.',
      },
    ],
    tips: [
      'Rinse with water after coffee or tea',
      'Use a straw for iced dark drinks',
      'Keep regular cleanings for surface stains',
      'Do not overuse whitening products',
    ],
  },
  {
    id: 'cleaning-scaling',
    categoryId: 6,
    title: 'Scaling and Root Planing: The Deep Clean Explained',
    tag: 'Deep Clean',
    date: 'May 22, 2026',
    readTime: '5 min read',
    image: remoteImage('photo-1588776814546-1ffcf47267a5'),
    intro:
      'When gum pockets deepen, a normal polish is not enough. Scaling and root planing removes tartar below the gum line so tissue can heal.',
    sections: [
      {
        heading: 'Why regular cleaning falls short',
        body: 'Tartar below the gums cannot be reached with a toothbrush. Bacteria in those pockets can damage bone that holds teeth in place.',
      },
      {
        heading: 'What happens in the chair',
        body: 'The area is usually numbed, then ultrasonic and hand instruments clean and smooth root surfaces. Treatment may be split across visits.',
      },
      {
        heading: 'Healing takes consistency',
        body: 'Gums tighten over the next weeks. Maintenance visits are important because bacteria can return quickly in deeper pockets.',
      },
    ],
    tips: [
      'Deep cleaning treats below the gum line',
      'Mild soreness afterward is normal',
      'Use gentle brushing while gums heal',
      'Maintenance visits protect the result',
    ],
  },
  {
    id: 'cleaning-tartar',
    categoryId: 6,
    title: 'Plaque vs Tartar: Why Timing Is Everything',
    tag: 'Prevention',
    date: 'May 9, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1551601651-2a8555f1a136'),
    intro:
      'Plaque is soft and removable. Tartar is hardened plaque that needs professional tools. Understanding the difference explains why daily care matters.',
    sections: [
      {
        heading: 'Plaque hardens quickly',
        body: 'Soft plaque can begin mineralizing into tartar in about two days. Brushing and flossing reset the clock before it hardens.',
      },
      {
        heading: 'Tartar creates a rough surface',
        body: 'Once tartar forms, plaque sticks to it more easily. That rough ledge keeps gums inflamed until a hygienist removes it.',
      },
      {
        heading: 'Some areas build faster',
        body: 'Behind lower front teeth and near upper molars are common tartar zones because saliva glands sit nearby.',
      },
    ],
    tips: [
      'Plaque can harden in about 48 hours',
      'Check behind lower front teeth',
      'Only professional tools remove tartar safely',
      'Daily flossing slows buildup between teeth',
    ],
  },
  {
    id: 'cleaning-bad-breath',
    categoryId: 6,
    title: 'The Real Causes of Bad Breath, and Real Fixes',
    tag: 'Fresh Breath',
    date: 'Apr 21, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1579154204601-01588f351e67'),
    intro:
      'Mints cover odor briefly. Lasting fresh breath comes from cleaning the areas where bacteria produce sulfur odors.',
    sections: [
      {
        heading: 'The tongue matters most',
        body: 'The back of the tongue holds many odor-producing bacteria. Gentle daily scraping often helps more than strong mouthwash.',
      },
      {
        heading: 'Floss reveals hidden odor',
        body: 'Food and plaque between teeth can smell long before they hurt. Nightly flossing removes a common source of bad breath.',
      },
      {
        heading: 'Persistent odor needs a check',
        body: 'Breath that does not improve after two weeks of good home care may point to gum disease, decay, tonsil stones, or dry mouth.',
      },
    ],
    tips: [
      'Scrape or brush the tongue daily',
      'Floss every night',
      'Choose alcohol-free mouthwash',
      'Seek a dental exam if odor persists',
    ],
  },
  {
    id: 'cleaning-gum-disease-signs',
    categoryId: 6,
    title: 'Early Gum Disease Signs You Can Spot at Home',
    tag: 'Gum Health',
    date: 'Jun 1, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1519494026892-80bbd2d6fd0d'),
    intro:
      'Gum disease often starts quietly. Bleeding, swelling, bad breath, and gum changes are early clues that the support around teeth needs care.',
    sections: [
      {
        heading: 'Bleeding is not normal',
        body: 'Gums that bleed during brushing or flossing are usually inflamed. Gentle cleaning should continue, not stop.',
      },
      {
        heading: 'Look for shape changes',
        body: 'Puffy edges, gums pulling back, spaces opening, or teeth looking longer can all point to gum problems.',
      },
      {
        heading: 'Do not wait for pain',
        body: 'Gum disease can damage bone without toothache. Regular measurements at dental visits catch problems early.',
      },
    ],
    tips: [
      'Bleeding gums need attention',
      'Brush gently along the gum line',
      'Floss daily even if gums bleed at first',
      'Schedule care for swelling or loose teeth',
    ],
  },
  {
    id: 'cleaning-after-deep-cleaning',
    categoryId: 6,
    title: 'After a Deep Cleaning: What Is Normal and What Is Not',
    tag: 'Aftercare',
    date: 'Jun 3, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1538108149393-fbbd81895907'),
    intro:
      'A deep cleaning can leave gums tender for a short time. Knowing what to expect helps you heal comfortably and protect the result.',
    sections: [
      {
        heading: 'Temporary tenderness is common',
        body: 'Mild soreness, slight bleeding, and cold sensitivity can happen for a few days. Soft foods and gentle brushing usually help.',
      },
      {
        heading: 'Follow home instructions',
        body: 'Use any prescribed rinse or medication exactly as directed. Skipping home care lets bacteria return before gums can tighten.',
      },
      {
        heading: 'Know when to call',
        body: 'Severe pain, swelling, fever, or bleeding that will not slow should be reported promptly.',
      },
    ],
    tips: [
      'Eat soft foods for the first day if sore',
      'Brush gently but do not skip cleaning',
      'Use prescribed rinses as directed',
      'Call for swelling, fever, or severe pain',
    ],
  },
  {
    id: 'cleaning-maintenance-visits',
    categoryId: 6,
    title: 'Why Gum Maintenance Visits Are More Than Cleanings',
    tag: 'Maintenance',
    date: 'Jun 5, 2026',
    readTime: '4 min read',
    image: remoteImage('photo-1516549655169-df83a0774514'),
    intro:
      'After gum disease treatment, maintenance visits keep bacteria from rebuilding in pockets. They are prevention, monitoring, and treatment together.',
    sections: [
      {
        heading: 'The schedule is shorter for a reason',
        body: 'Three or four month visits interrupt bacteria before they mature enough to restart active gum damage.',
      },
      {
        heading: 'Measurements track stability',
        body: 'Pocket depths, bleeding points, and mobility show whether gums are healing, stable, or worsening.',
      },
      {
        heading: 'Home care gets adjusted',
        body: 'Hygienists can spot missed areas and recommend specific brushes, floss aids, or rinses for your mouth.',
      },
    ],
    tips: [
      'Do not skip three or four month recalls',
      'Ask which pockets are improving',
      'Use the tools your hygienist recommends',
      'Smoking makes gum stability harder',
    ],
  },
  {
    id: 'cleaning-tools-hygienist',
    categoryId: 6,
    title: 'The Tools Hygienists Use and Why They Matter',
    tag: 'Dental Tools',
    date: 'Jun 7, 2026',
    readTime: '3 min read',
    image: remoteImage('photo-1551884170-09fb70a3a2ed'),
    intro:
      'Dental cleaning tools can sound intimidating, but each one has a specific job: remove tartar, polish stains, and check gum health safely.',
    sections: [
      {
        heading: 'Ultrasonic scalers loosen tartar',
        body: 'Fast vibration and water help break tartar away from teeth. The water also keeps the tip cool and rinses debris.',
      },
      {
        heading: 'Hand instruments refine details',
        body: 'Curved scalers and curettes let hygienists feel tiny deposits and smooth root surfaces in precise areas.',
      },
      {
        heading: 'Polish is the final touch',
        body: 'Polishing removes light surface stain and leaves teeth smooth, but the most important health step is tartar removal.',
      },
    ],
    tips: [
      'Tell your hygienist about sensitive areas',
      'Water and vibration are normal with ultrasonic tools',
      'Polishing does not replace tartar removal',
      'Regular cleanings make visits easier over time',
    ],
  },
];

export const getArticlesByCategory = (categoryId: number): Article[] =>
  ARTICLES.filter((a) => a.categoryId === categoryId);

export const getArticleById = (id: string): Article | undefined =>
  ARTICLES.find((a) => a.id === id);

export const getCategoryById = (id: number): ArticleCategory | undefined =>
  ARTICLE_CATEGORIES.find((c) => c.id === id);

export const FEATURED_ARTICLE_IDS = ['daily-healthy-teeth', 'protection-fluoride'];
