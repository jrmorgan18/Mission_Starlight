// Story content shared across the game: chapter list, mystery clues,
// collectible alien cards, and milestone badges.

export const CHAPTERS = [
  { id: 0, key: 'moon',    name: 'The Moon',           sub: 'A mysterious crash site',        planet: 'moon' },
  { id: 1, key: 'mars',    name: 'Mars',               sub: 'The stranded rover',             planet: 'mars' },
  { id: 2, key: 'europa',  name: 'Europa',             sub: 'The ocean under the ice',        planet: 'europa' },
  { id: 3, key: 'saturn',  name: 'Saturn',             sub: 'Surfing the rings',              planet: 'saturn' },
  { id: 4, key: 'pluto',   name: 'Pluto',              sub: 'Warning from the Frost Sprites', planet: 'pluto' },
  { id: 5, key: 'planet9', name: 'The Hunt for Planet Nine', sub: 'The Shadow Planet',        planet: 'earth' },
  { id: 6, key: 'finale',  name: 'The Orion Nebula',   sub: 'Bringing Luma home',             planet: 'nebula' }
];

export const CLUES = {
  c1: { id: 'c1', icon: '📜', title: 'Luma\'s Note', text: 'A "big shadow planet" pulled Luma the baby star off her path and shattered her into 7 shards.' },
  c2: { id: 'c2', icon: '🤖', title: 'Rusty\'s Report', text: 'The shard streaked in over Mars from far beyond Neptune — from the icy edge of the solar system.' },
  c3: { id: 'c3', icon: '🐙', title: 'Pip\'s Song', text: 'Pip\'s family heard Luma singing: "Something huge and dark swung me around with its gravity."' },
  c4: { id: 'c4', icon: '🏄', title: 'Zip\'s Sighting', text: 'Zip watched the shards streak in from the direction of the Kuiper Belt.' },
  c5: { id: 'c5', icon: '❄️', title: 'The Strange Orbits', text: 'The far icy worlds bunch up on one side, like sheep herded by an invisible dog. Something unseen is tugging them — real scientists noticed this too!' },
  c6: { id: 'c6', icon: '🔭', title: 'The Moving Dot', text: 'The Rubin Observatory caught a faint dot MOVING between sky photos. The Shadow Planet is real: it\'s Planet Nine!' },
  c7: { id: 'c7', icon: '🌟', title: 'Mystery Solved', text: 'Planet Nine\'s gravity grabbed Luma as she drifted past and shattered her. Her home is the Orion Nebula — the star nursery where she was born.' }
};

export const CARDS = [
  { id: 'bolt',   face: '🤖', name: 'Bolt',          desc: 'Your loyal robot co-pilot. Knows a fact about everything.' },
  { id: 'luma',   face: '🌟', name: 'Luma',          desc: 'A baby star born in the Orion Nebula. Lost, but brave.' },
  { id: 'rusty',  face: '🛞', name: 'Rusty the Rover', desc: 'A Mars rover who has survived 100 dust storms.' },
  { id: 'pip',    face: '🐙', name: 'Pip',           desc: 'A friendly squid-ling from Europa\'s hidden ocean.' },
  { id: 'zip',    face: '🏄', name: 'Zip',           desc: 'The fastest ring surfer on Saturn. Counts by fives.' },
  { id: 'frost',  face: '❄️', name: 'Frost Sprite',  desc: 'Keeper of Pluto\'s icy secrets. Always a little worried.' },
  { id: 'stella', face: '👩‍🔬', name: 'Dr. Stella',  desc: 'Astronomer at the Rubin Observatory. Hunts moving dots.' },
  { id: 'nine',   face: '🟣', name: 'Planet Nine',   desc: 'The Shadow Planet. Real scientists are still hunting it!' },
  { id: 'comet',  face: '☄️', name: 'Whizzer',       desc: 'A racing comet with a tail 1,000 miles long.' }
];

export const BADGES = [
  { id: 'shards3',   icon: '💎', name: 'Shard Seeker',   test: (s) => s.shards >= 3 },
  { id: 'shards5',   icon: '💠', name: 'Shard Master',   test: (s) => s.shards >= 5 },
  { id: 'journal10', icon: '📔', name: 'Star Scholar',   test: (s) => (s.factsLearned.length + s.journal.length) >= 10 },
  { id: 'planet9',   icon: '🟣', name: 'Planet Hunter',  test: (s) => s.clues.includes('c6') },
  { id: 'finish',    icon: '🌟', name: 'Starlight Hero', test: (s) => s.chapter >= 7 }
];
