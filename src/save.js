// Persistent save data (localStorage). One save slot, autosaved on every change.
const KEY = 'mission-starlight-save-v1';

const DEFAULT_PRIZES = [
  { milestone: 'shards3', label: 'Collect 3 Starlight Shards', reward: '15 minutes later bedtime on weekend' },
  { milestone: 'shards5', label: 'Collect 5 Starlight Shards', reward: 'Extra treat with dinner' },
  { milestone: 'journal10', label: 'Learn 10 Star Journal facts', reward: '15 minutes extra tablet time' },
  { milestone: 'planet9', label: 'Find Planet Nine', reward: '30 minutes extra Roblox time' },
  { milestone: 'finish', label: 'Bring the baby star home', reward: '1 of 5 pieces toward the Grand Prize — see below!' }
];

function defaultSave() {
  return {
    version: 1,
    name: '',
    chapter: 0,          // index of the next chapter to play; 7 = story complete
    shards: 0,
    starBits: 0,
    cards: [],           // collected alien card ids
    clues: [],           // mystery clue ids
    badges: [],          // earned milestone ids
    skills: {},          // skillId -> { level, correct, wrong, streak }
    missCount: 0,        // game-wide wrong-answer tally; at 3 we ease a level back, then reset
    journal: [],         // missed-question memory entries
    factsLearned: [],    // science fact ids seen (right OR wrong) for the databank
    parent: { prizes: DEFAULT_PRIZES, soundOn: true, musicOn: true, difficultyOffset: 0 },
    minutesPlayed: 0,
    seenIntro: false
  };
}

let state = null;

export function loadSave() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? Object.assign(defaultSave(), JSON.parse(raw)) : defaultSave();
  } catch {
    state = defaultSave();
  }
  return state;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full/blocked: play on */ }
}

export function resetSave() {
  state = defaultSave();
  save();
  return state;
}

// Skip the easiest tier for skills a 6-year-old comfortable with simple
// multiplication has likely outgrown — they'll still adapt from here.
const STARTING_LEVEL = { addition: 2, subtraction: 2, multiplication: 2, wordprob: 2 };

export function getSkill(id) {
  const s = loadSave();
  if (!s.skills[id]) s.skills[id] = { level: STARTING_LEVEL[id] || 1, correct: 0, wrong: 0, streak: 0 };
  return s.skills[id];
}
