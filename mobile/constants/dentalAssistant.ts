export interface AssistantAction {
  label: string;
  type: 'scan' | 'book' | 'guide';
}

export interface AssistantReply {
  text: string;
  urgency: 'low' | 'medium' | 'high';
  actions: AssistantAction[];
}

interface KnowledgeEntry {
  keywords: string[];
  reply: AssistantReply;
}

const SCAN_ACTION: AssistantAction = { label: 'Run AI Photo Check', type: 'scan' };
const BOOK_ACTION: AssistantAction = { label: 'Book a Doctor', type: 'book' };
const GUIDE_ACTION: AssistantAction = { label: 'Read Care Guide', type: 'guide' };

export const QUICK_SYMPTOMS = [
  'Toothache',
  'Bleeding gums',
  'Sensitivity',
  'Bad breath',
  'Swollen face',
  'White spots',
  'Broken tooth',
  'Wisdom tooth',
];

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: [
      'toothache',
      'tooth ache',
      'tooth pain',
      'hurts',
      'hurting',
      'pain in my tooth',
      'aching',
    ],
    reply: {
      text: 'I understand tooth pain can be really uncomfortable. A persistent toothache often points to decay reaching the inner tooth, a cracked tooth, or gum infection.\n\nWhat you can do right now: rinse with warm salt water, use over-the-counter pain relief if needed, and avoid very hot, cold, or sweet food on that side.\n\nIf the pain lasts more than 1-2 days, wakes you at night, or comes with swelling or fever, please see a dentist promptly — pain that severe rarely resolves on its own.',
      urgency: 'medium',
      actions: [SCAN_ACTION, BOOK_ACTION],
    },
  },
  {
    keywords: ['bleeding', 'blood', 'gums bleed', 'bleeding gums'],
    reply: {
      text: 'Bleeding gums are most often an early sign of gum inflammation (gingivitis) caused by plaque along the gum line — the good news is this stage is fully reversible.\n\nKeep brushing gently twice a day with a soft brush and floss daily, even if it bleeds at first. The bleeding typically settles within two weeks as your gums heal.\n\nIf bleeding continues beyond two weeks, happens spontaneously, or your gums look swollen and receding, book a cleaning — you may need tartar removed professionally.',
      urgency: 'medium',
      actions: [BOOK_ACTION, GUIDE_ACTION],
    },
  },
  {
    keywords: ['sensitive', 'sensitivity', 'cold hurts', 'hot hurts', 'sharp pain when'],
    reply: {
      text: 'Tooth sensitivity to hot, cold, or sweet things usually means the protective enamel has worn thin or gums have receded, exposing the softer layer underneath.\n\nTry a toothpaste made for sensitive teeth (containing potassium nitrate) for two weeks, brush gently with a soft brush, and avoid acidic drinks.\n\nIf sensitivity is getting worse, lingers for more than 30 seconds after the trigger, or is focused on one tooth, that can signal a cavity or crack worth examining.',
      urgency: 'low',
      actions: [SCAN_ACTION, GUIDE_ACTION],
    },
  },
  {
    keywords: ['bad breath', 'breath smells', 'halitosis', 'mouth smells'],
    reply: {
      text: 'Persistent bad breath usually starts in the mouth: bacteria on the back of the tongue, food trapped between teeth, dry mouth, or early gum disease.\n\nThe most effective fixes: clean your tongue daily (a scraper works best), floss every night, drink water regularly, and choose an alcohol-free mouthwash.\n\nIf two weeks of consistent care does not improve it, a dental check is the right next step to rule out gum pockets or a decaying tooth.',
      urgency: 'low',
      actions: [GUIDE_ACTION, BOOK_ACTION],
    },
  },
  {
    keywords: ['swollen', 'swelling', 'abscess', 'pus', 'face swollen', 'cheek swollen', 'fever'],
    reply: {
      text: 'Swelling in the face, jaw, or gums — especially with pain or fever — can mean a dental infection (abscess) that needs professional treatment soon. This is not something to wait out.\n\nUntil you are seen: rinse with warm salt water, use a cold compress on the outside of your cheek, and keep your head elevated when lying down.\n\nPlease book the earliest available appointment. If swelling spreads toward your eye or neck, or you have trouble swallowing or breathing, seek emergency care immediately.',
      urgency: 'high',
      actions: [BOOK_ACTION],
    },
  },
  {
    keywords: ['white spot', 'white spots', 'stain', 'stains', 'discolor', 'yellow', 'brown spot'],
    reply: {
      text: 'Spots and discoloration have several possible causes: white chalky spots can be the earliest stage of decay or enamel changes, while yellow and brown staining is usually from coffee, tea, smoking, or tartar buildup.\n\nSurface stains respond well to a professional cleaning and better daily care. White spots near the gum line deserve more attention — caught early, they can be reversed with fluoride before becoming cavities.\n\nA quick AI photo check can give you an early read on what you are seeing.',
      urgency: 'low',
      actions: [SCAN_ACTION, BOOK_ACTION],
    },
  },
  {
    keywords: ['broken', 'chipped', 'cracked', 'fell out', 'knocked out', 'fractured'],
    reply: {
      text: 'For a chipped or broken tooth: save any pieces, rinse your mouth with warm water, and cover sharp edges with sugar-free gum or dental wax until you are seen.\n\nIf a whole tooth was knocked out: hold it by the crown (never the root), rinse it briefly with milk, and try to place it back in the socket or keep it in milk — then get to a dentist within 60 minutes for the best chance of saving it.\n\nEither way, this needs a dentist soon: even painless chips can expose the inner tooth to infection.',
      urgency: 'high',
      actions: [BOOK_ACTION],
    },
  },
  {
    keywords: ['wisdom', 'back tooth coming', 'third molar'],
    reply: {
      text: 'Wisdom teeth usually appear between ages 17 and 25, and some discomfort while they erupt is normal. Rinsing with warm salt water and keeping the area extra clean helps a lot.\n\nThey become a problem when there is no room: pain that keeps returning, swelling of the gum flap, bad taste, or pressure on neighboring teeth are the classic signs of an impacted wisdom tooth.\n\nIf your symptoms repeat or worsen, a dentist can take a panoramic X-ray and tell you whether removal is the right call.',
      urgency: 'medium',
      actions: [BOOK_ACTION, GUIDE_ACTION],
    },
  },
  {
    keywords: ['cavity', 'cavities', 'decay', 'hole in', 'black spot'],
    reply: {
      text: 'A visible hole or dark spot suggests decay that has already broken through the enamel — at that stage a filling is the standard fix, and sooner is genuinely better (and cheaper) than later.\n\nUntil your visit: keep the area clean, avoid sticky sweets, and do not chew hard things on that side.\n\nYou can also run an AI photo check now for an instant first assessment of how it looks.',
      urgency: 'medium',
      actions: [SCAN_ACTION, BOOK_ACTION],
    },
  },
  {
    keywords: ['braces', 'aligner', 'crooked', 'straighten', 'orthodont'],
    reply: {
      text: 'Straightening options today range from modern small brackets to nearly invisible clear aligners — the right one depends on how much movement your teeth need.\n\nMild crowding and gaps often suit aligners; complex bites usually still do best with braces. Treatment typically takes 12 to 24 months either way.\n\nOur Orthodontics guide covers what to expect, and a consultation with one of our doctors can map your specific case.',
      urgency: 'low',
      actions: [GUIDE_ACTION, BOOK_ACTION],
    },
  },
  {
    keywords: ['whiten', 'whitening', 'brighter', 'bleach'],
    reply: {
      text: 'For real whitening results, peroxide-based treatments are the only proven route — whitening toothpastes only polish surface stains, and charcoal products can actually damage enamel.\n\nIn-office whitening gives the fastest jump; custom take-home trays from a dentist reach similar results over two weeks. Mild temporary sensitivity is normal.\n\nOne important note: crowns, veneers, and fillings do not bleach, so it is worth planning with a dentist if you have any visible dental work.',
      urgency: 'low',
      actions: [GUIDE_ACTION, BOOK_ACTION],
    },
  },
  {
    keywords: ['grind', 'grinding', 'clench', 'jaw pain', 'jaw click', 'headache morning'],
    reply: {
      text: 'Morning jaw soreness, temple headaches, or flattened tooth edges are classic signs of nighttime grinding (bruxism) — many people have no idea they do it.\n\nA custom night guard protects your enamel from the force, and cutting late-day caffeine plus a relaxing wind-down routine reduces the grinding itself. During the day, check yourself: lips together, teeth apart.\n\nA dentist can confirm the wear pattern and fit a guard — your teeth will thank you in ten years.',
      urgency: 'medium',
      actions: [BOOK_ACTION, GUIDE_ACTION],
    },
  },
  {
    keywords: ['kid', 'child', 'baby', 'son', 'daughter', 'toddler'],
    reply: {
      text: 'For children: start cleaning at the very first tooth with a rice-grain smear of fluoride toothpaste, book the first dental visit by their first birthday, and never send a little one to bed with a milk bottle.\n\nBaby teeth matter more than most parents expect — they hold the space that guides adult teeth into place.\n\nOur Kids Corner has stories, a brushing timer, and guides that make dental care fun for little ones.',
      urgency: 'low',
      actions: [GUIDE_ACTION, BOOK_ACTION],
    },
  },
];

const GREETING_KEYWORDS = ['hi', 'hello', 'hey', 'salam', 'good morning', 'good evening'];
const THANKS_KEYWORDS = ['thank', 'thanks', 'great', 'perfect', 'awesome'];

export const buildWelcomeMessage = (firstName?: string | null): string => {
  const name = firstName ? ` ${firstName}` : '';
  return `Hello${name}! I'm your DentAI assistant. 🦷\n\nDescribe what you're feeling — a toothache, bleeding gums, sensitivity, anything — and I'll give you guidance right away. You can also tap a symptom below, send a photo through the AI scanner, or record a voice note.`;
};

export const getAssistantReply = (input: string): AssistantReply => {
  const text = input.toLowerCase();

  if (THANKS_KEYWORDS.some((k) => text.includes(k)) && text.length < 40) {
    return {
      text: 'You are very welcome! Is there anything else bothering you? I am here whenever you need dental guidance. 😊',
      urgency: 'low',
      actions: [SCAN_ACTION, BOOK_ACTION],
    };
  }

  if (GREETING_KEYWORDS.some((k) => text.startsWith(k)) && text.length < 25) {
    return {
      text: 'Hello! How can I help your smile today? Describe a symptom, or tap one of the quick options below.',
      urgency: 'low',
      actions: [SCAN_ACTION],
    };
  }

  let bestMatch: KnowledgeEntry | null = null;
  let bestScore = 0;
  for (const entry of KNOWLEDGE_BASE) {
    const score = entry.keywords.reduce((acc, k) => (text.includes(k) ? acc + k.length : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  if (bestMatch) return bestMatch.reply;

  return {
    text: 'Thanks for sharing that. I want to make sure you get accurate guidance, and your description could fit a few different conditions.\n\nThe fastest way to a clear answer: run a quick AI photo check of the area, or book a short consultation with one of our verified dentists.\n\nYou can also try describing it differently — for example "sharp pain when I drink something cold" or "my gums bleed when brushing".',
    urgency: 'low',
    actions: [SCAN_ACTION, BOOK_ACTION],
  };
};

export const VOICE_REPLY: AssistantReply = {
  text: 'I received your voice note! 🎤 Voice analysis is coming soon — for now, could you type your main symptom in a few words? Or jump straight to a photo check for an instant AI assessment.',
  urgency: 'low',
  actions: [SCAN_ACTION],
};
