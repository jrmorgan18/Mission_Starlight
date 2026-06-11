// Curated space & cosmology questions. Accurate, kid-friendly, with explanations
// that become "Space Facts" in Bolt's databank. Planet Nine is framed honestly:
// a real scientific hypothesis that nobody has confirmed yet.

function s(id, topic, prompt, options, answer, explain) {
  return { kind: 'science', skill: 'science', concept: id, id, topic, prompt, options, answer, explain };
}

export const SCIENCE_BANK = [
  // ---- Moon ----
  s('moon-craters', 'moon', 'What made most of the craters on the Moon?', ['Space rocks crashing into it', 'Volcanoes', 'Moon ants digging'], 'Space rocks crashing into it', 'Asteroids and meteoroids smashed into the Moon long ago. With no wind or rain to wear them away, the craters stay for billions of years!'),
  s('moon-air', 'moon', 'Why can\'t you breathe on the Moon without a helmet?', ['The Moon has almost no air', 'The air is too cold', 'The air smells like cheese'], 'The Moon has almost no air', 'The Moon has almost no atmosphere — no air to breathe, which is why astronauts wear space suits with air tanks.'),
  s('moon-jump', 'moon', 'Why can you jump higher on the Moon than on Earth?', ['The Moon\'s gravity is weaker', 'The Moon is bouncy', 'Your legs get stronger there'], 'The Moon\'s gravity is weaker', 'The Moon is much smaller than Earth, so its gravity pulls about 6 times less. Astronauts bounced like kangaroos!'),
  s('moon-light', 'moon', 'Where does moonlight really come from?', ['The Moon reflects the Sun\'s light', 'The Moon makes its own light', 'City lights from Earth'], 'The Moon reflects the Sun\'s light', 'The Moon doesn\'t glow on its own — it works like a giant mirror bouncing sunlight down to us.'),
  s('moon-footprints', 'moon', 'Astronaut footprints on the Moon will...', ['Last for millions of years', 'Wash away next time it rains', 'Get swept away by wind'], 'Last for millions of years', 'No wind and no rain means nothing erases the footprints. They could last longer than the pyramids!'),
  s('moon-day', 'moon', 'How long does daytime last on the Moon?', ['About 2 Earth weeks', 'One hour', 'Same as Earth'], 'About 2 Earth weeks', 'The Moon spins very slowly, so one day of sunshine there lasts about 14 Earth days — followed by 14 days of night!'),

  // ---- Mars ----
  s('mars-red', 'mars', 'Why is Mars red?', ['Its dirt has rust in it', 'It is very hot', 'Aliens painted it'], 'Its dirt has rust in it', 'Mars dirt is full of iron, and that iron rusted — just like an old bike left in the rain. Rusty dust covers the whole planet!'),
  s('mars-volcano', 'mars', 'Mars has the biggest volcano in the whole solar system. What is it called?', ['Olympus Mons', 'Mount Everest', 'Crater Lake'], 'Olympus Mons', 'Olympus Mons is about 3 times taller than Mount Everest — the biggest volcano we have ever found!'),
  s('mars-rovers', 'mars', 'What do we send to explore Mars right now?', ['Robot rovers', 'Astronauts', 'Submarines'], 'Robot rovers', 'Robot rovers like Curiosity and Perseverance drive around Mars taking pictures and studying rocks for us.'),
  s('mars-moons', 'mars', 'How many moons does Mars have?', ['2', '1', '0'], '2', 'Mars has two tiny lumpy moons named Phobos and Deimos. They look more like potatoes than our round Moon!'),
  s('mars-dust', 'mars', 'What kind of giant storms happen on Mars?', ['Dust storms', 'Snow storms', 'Thunderstorms with rain'], 'Dust storms', 'Mars has dust storms so big they can cover the entire planet for weeks!'),
  s('mars-cold', 'mars', 'Is Mars hotter or colder than Earth?', ['Colder', 'Hotter', 'Exactly the same'], 'Colder', 'Mars is farther from the Sun and has thin air, so it\'s usually way below freezing — colder than Antarctica.'),
  s('mars-water', 'mars', 'What did Mars probably have long ago?', ['Rivers and lakes of water', 'Shopping malls', 'Forests of pine trees'], 'Rivers and lakes of water', 'Scientists found dried-up riverbeds and lake bottoms on Mars. Long ago it was wetter and warmer!'),

  // ---- Jupiter & Europa ----
  s('jupiter-biggest', 'jupiter', 'Which planet is the biggest in our solar system?', ['Jupiter', 'Earth', 'Saturn'], 'Jupiter', 'Jupiter is a giant! More than 1,000 Earths could fit inside it.'),
  s('jupiter-spot', 'jupiter', 'What is Jupiter\'s Great Red Spot?', ['A giant storm', 'A big mountain', 'A red ocean'], 'A giant storm', 'The Great Red Spot is a storm bigger than the whole Earth that has been spinning for hundreds of years!'),
  s('jupiter-gas', 'jupiter', 'Could you stand on Jupiter\'s surface?', ['No — it\'s made of gas', 'Yes, it\'s rocky', 'Only with snow boots'], 'No — it\'s made of gas', 'Jupiter is a gas giant — mostly swirling clouds of hydrogen and helium with no ground to stand on.'),
  s('europa-ice', 'europa', 'What covers Europa, one of Jupiter\'s moons?', ['A shell of ice', 'Hot lava', 'Purple grass'], 'A shell of ice', 'Europa is wrapped in a thick shell of ice, criss-crossed with cracks like a cosmic egg.'),
  s('europa-ocean', 'europa', 'What do scientists think hides UNDER Europa\'s ice?', ['A huge ocean of water', 'A ball of cheese', 'Empty space'], 'A huge ocean of water', 'Under the ice, Europa may hide an ocean with more water than all of Earth\'s oceans combined — a great place to look for alien life!'),
  s('europa-life', 'europa', 'Why do scientists want to explore Europa\'s hidden ocean?', ['Tiny living things might be there', 'To go surfing', 'To find sunken pirate ships'], 'Tiny living things might be there', 'Where there is water, there could be life! NASA\'s Europa Clipper spacecraft is on its way to find out more.'),

  // ---- Saturn ----
  s('saturn-rings', 'saturn', 'What are Saturn\'s rings made of?', ['Ice and rock pieces', 'Solid gold', 'One big hula hoop'], 'Ice and rock pieces', 'The rings are billions of chunks of ice and rock — some tiny as dust, some big as houses — all circling Saturn together.'),
  s('saturn-float', 'saturn', 'What would Saturn do if you had a bathtub big enough?', ['Float', 'Sink', 'Melt'], 'Float', 'Saturn is so light and puffy for its size that it would float in water — the only planet that would!'),
  s('saturn-moons', 'saturn', 'Saturn has more moons than any other planet. About how many?', ['More than 100', 'Exactly 2', 'Zero'], 'More than 100', 'Saturn has over 100 moons! The biggest, Titan, even has orange clouds and lakes.'),
  s('saturn-titan', 'saturn', 'What is special about Titan, Saturn\'s biggest moon?', ['It has thick air and lakes', 'It is made of rings', 'It is hotter than the Sun'], 'It has thick air and lakes', 'Titan is the only moon with thick air, and it has lakes — but they\'re made of super-cold liquid methane, not water!'),

  // ---- Pluto, Kuiper Belt & comets ----
  s('pluto-dwarf', 'pluto', 'What kind of planet is Pluto called now?', ['A dwarf planet', 'A giant planet', 'A star'], 'A dwarf planet', 'Pluto is a dwarf planet — round like a planet but small, sharing its neighborhood with lots of other icy objects.'),
  s('pluto-heart', 'pluto', 'What surprising shape is on Pluto\'s surface?', ['A giant heart', 'A smiley face', 'A square'], 'A giant heart', 'When the New Horizons spacecraft flew by in 2015, it photographed a huge heart shape made of nitrogen ice!'),
  s('kuiper-belt', 'kuiper', 'What is the Kuiper Belt?', ['A ring of icy worlds past Neptune', 'A belt astronauts wear', 'A ring around Saturn'], 'A ring of icy worlds past Neptune', 'Past Neptune lies the Kuiper Belt — a huge ring of frozen worlds, including Pluto. It\'s like the solar system\'s icy attic.'),
  s('comet-tail', 'comets', 'What makes a comet grow a glowing tail?', ['The Sun warms its ice', 'It is going super fast', 'It is on fire'], 'The Sun warms its ice', 'A comet is a dirty snowball. When it swings near the Sun, its ice turns to glowing gas and dust streaming behind it.'),
  s('comet-home', 'comets', 'Where do many comets come from?', ['The icy edges of the solar system', 'Inside the Sun', 'Earth\'s oceans'], 'The icy edges of the solar system', 'Comets fall in from the cold, far edges of the solar system — the Kuiper Belt and the even farther Oort Cloud.'),
  s('neptune-discovery', 'kuiper', 'How did scientists find Neptune before any telescope saw it?', ['Math! Its gravity tugged another planet', 'A lucky photograph', 'A message from aliens'], 'Math! Its gravity tugged another planet', 'Astronomers noticed Uranus being tugged by something unseen, did the math, and pointed their telescopes right at brand-new Neptune. Gravity gave it away!'),

  // ---- Planet Nine & the Vera Rubin Observatory ----
  s('p9-evidence', 'planet9', 'Why do some scientists think Planet Nine might exist?', ['Far icy worlds bunch up strangely, like something is tugging them', 'Someone took its picture', 'It sent a radio message'], 'Far icy worlds bunch up strangely, like something is tugging them', 'Icy worlds in the far Kuiper Belt follow strangely bunched-up paths — as if a big hidden planet\'s gravity is herding them. That\'s the clue!'),
  s('p9-seen', 'planet9', 'Has anyone ever actually SEEN Planet Nine?', ['Not yet — it\'s still a mystery', 'Yes, lots of times', 'Only on Tuesdays'], 'Not yet — it\'s still a mystery', 'Nobody has spotted Planet Nine yet! It\'s a real unsolved mystery — scientists are hunting for it right now, just like you.'),
  s('p9-size', 'planet9', 'If Planet Nine is real, how big do scientists think it is?', ['Bigger than Earth', 'Smaller than the Moon', 'The size of a school bus'], 'Bigger than Earth', 'The math says Planet Nine could be around 5 to 10 times heavier than Earth — a big world hiding in the dark!'),
  s('p9-dark', 'planet9', 'Why is Planet Nine so hard to find?', ['It\'s incredibly far away and dim', 'It keeps moving behind the Moon', 'It\'s invisible like a ghost'], 'It\'s incredibly far away and dim', 'It would be hundreds of times farther from the Sun than Earth. So little sunlight reaches it that even our best telescopes could barely see it.'),
  s('rubin-job', 'rubin', 'What does the Vera Rubin Observatory do?', ['Photographs the whole sky again and again to catch things that move', 'Launches rockets', 'Listens for alien music'], 'Photographs the whole sky again and again to catch things that move', 'The Rubin Observatory in Chile photographs the entire sky every few nights. Compare tonight\'s picture to last night\'s, and anything that moved — asteroid, comet, maybe Planet Nine — gives itself away!'),
  s('rubin-camera', 'rubin', 'What is special about the Rubin Observatory\'s camera?', ['It\'s the biggest digital camera ever built', 'It fits in your pocket', 'It only takes selfies'], 'It\'s the biggest digital camera ever built', 'Its camera is about the size of a small car — the largest digital camera ever made, with 3,200 megapixels!'),
  s('rubin-vera', 'rubin', 'Who was Vera Rubin, the observatory\'s namesake?', ['An astronomer who found clues about invisible dark matter', 'The first person on the Moon', 'A famous chef'], 'An astronomer who found clues about invisible dark matter', 'Vera Rubin studied how galaxies spin and found they must hold invisible "dark matter." The new sky-scanning telescope honors her.'),
  s('p9-hunt', 'rubin', 'How could the Rubin Observatory help find Planet Nine?', ['By spotting a faint dot that slowly moves between photos', 'By flying out to it', 'By making it glow brighter'], 'By spotting a faint dot that slowly moves between photos', 'Planet Nine would look like a super-faint dot creeping across the sky. Comparing photos night after night could finally catch it moving!'),

  // ---- Stars, nebulae & cosmology ----
  s('star-nursery', 'nebula', 'Where are baby stars born?', ['In giant clouds called nebulas', 'In bird nests', 'Inside planets'], 'In giant clouds called nebulas', 'Stars are born inside huge clouds of gas and dust called nebulas. Gravity squeezes the cloud until a new star lights up!'),
  s('orion-nebula', 'nebula', 'What is the Orion Nebula?', ['A star nursery you can see from Earth', 'A black hole', 'A planet near Mars'], 'A star nursery you can see from Earth', 'The Orion Nebula is a giant star nursery in the constellation Orion. On a dark night it looks like a fuzzy patch below Orion\'s belt!'),
  s('sun-star', 'sun', 'What is the Sun?', ['A star', 'A planet', 'A giant light bulb'], 'A star', 'The Sun is a star — just like the tiny stars at night, only MUCH closer to us.'),
  s('sun-hot', 'sun', 'Why does the Sun shine?', ['It squeezes atoms together, making energy', 'It is covered in fire ants', 'It runs on batteries'], 'It squeezes atoms together, making energy', 'Deep inside, the Sun smashes hydrogen atoms together (called fusion), releasing enormous energy as light and heat.'),
  s('star-colors', 'stars', 'Which stars are the HOTTEST?', ['Blue stars', 'Red stars', 'They\'re all the same'], 'Blue stars', 'Blue stars burn hottest, red stars are coolest. It\'s the opposite of faucet handles!'),
  s('star-count', 'stars', 'How many stars are in our Milky Way galaxy?', ['More than 100 billion', 'Exactly 1,000', 'Seven'], 'More than 100 billion', 'Our galaxy holds over 100 billion stars — more stars than every grain of sand on a beach!'),
  s('star-twinkle', 'stars', 'Why do stars seem to twinkle?', ['Earth\'s moving air wiggles their light', 'They blink on and off', 'They are winking at you'], 'Earth\'s moving air wiggles their light', 'Starlight wiggles as it passes through Earth\'s moving air, making stars seem to twinkle. In space they shine steadily!'),
  s('lightyear', 'cosmology', 'What does a telescope really show us when we look far into space?', ['The past', 'The future', 'Tomorrow\'s weather'], 'The past', 'Light takes time to travel. Light from far stars left long ago, so telescopes are time machines showing us the past!'),
  s('blackhole', 'cosmology', 'What is a black hole?', ['A place where gravity is too strong for even light to escape', 'A hole in your sock', 'A very dark cave'], 'A place where gravity is too strong for even light to escape', 'When a giant star collapses, its gravity becomes so strong that nothing — not even light — can escape. That\'s a black hole!'),
  s('bigbang', 'cosmology', 'What do scientists call the beginning of the whole universe?', ['The Big Bang', 'The Great Sneeze', 'Opening Day'], 'The Big Bang', 'About 13.8 billion years ago the universe began expanding from a tiny, hot point. We call that the Big Bang — and it\'s still expanding today!'),
  s('galaxy-name', 'cosmology', 'What is the name of our galaxy?', ['The Milky Way', 'The Cookie Crumble', 'Andromeda'], 'The Milky Way', 'We live in the Milky Way galaxy. On dark nights you can see it as a milky band of stars across the sky.'),
  s('star-dust', 'cosmology', 'What amazing thing are YOU partly made of?', ['Stardust from exploded stars', 'Moon cheese', 'Tiny robots'], 'Stardust from exploded stars', 'The iron in your blood and calcium in your bones were made inside ancient stars that exploded. You are made of stardust!'),

  // ---- Solar system general ----
  s('planet-count', 'general', 'How many planets are in our solar system (so far)?', ['8', '12', '5'], '8', 'Eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. If Planet Nine is found, we\'d have to say nine!'),
  s('planet-order', 'general', 'Which planet is closest to the Sun?', ['Mercury', 'Earth', 'Neptune'], 'Mercury', 'Mercury hugs the Sun closest, zipping around it in just 88 days.'),
  s('earth-special', 'general', 'What makes Earth different from every planet we know?', ['Liquid water oceans and life', 'It has a moon', 'It is the biggest'], 'Liquid water oceans and life', 'Earth is the only world we know with oceans of liquid water on its surface and living things. It\'s just right — not too hot, not too cold!'),
  s('sun-orbit', 'general', 'What do all the planets travel around?', ['The Sun', 'The Moon', 'Earth'], 'The Sun', 'The Sun\'s gravity holds the whole solar system together, and every planet orbits around it.'),
  s('gravity-pull', 'general', 'What invisible force keeps planets circling the Sun?', ['Gravity', 'Magnets', 'Glue'], 'Gravity', 'Gravity is the invisible pull between things. The Sun\'s huge gravity keeps all the planets on their racetracks.'),
  s('venus-hot', 'general', 'Which planet is the HOTTEST?', ['Venus', 'Mercury', 'Mars'], 'Venus', 'Surprise — it\'s Venus, not Mercury! Venus\'s thick clouds trap heat like a blanket, making it hot enough to melt lead.'),
  s('astronaut-float', 'general', 'Why do astronauts float inside the space station?', ['They are falling around Earth', 'There is no gravity anywhere in space', 'Their shoes are balloons'], 'They are falling around Earth', 'The space station is actually falling around Earth so fast it keeps missing the ground — that endless falling makes everyone float!'),
  s('uranus-tilt', 'general', 'What is funny about how Uranus spins?', ['It spins on its side', 'It doesn\'t spin at all', 'It spins faster than light'], 'It spins on its side', 'Uranus got knocked over long ago and now rolls around the Sun on its side, like a bowling ball!')
];

export const TOPIC_NAMES = {
  moon: 'The Moon', mars: 'Mars', jupiter: 'Jupiter', europa: 'Europa', saturn: 'Saturn',
  pluto: 'Pluto', kuiper: 'Kuiper Belt', comets: 'Comets', planet9: 'Planet Nine',
  rubin: 'Rubin Observatory', stars: 'Stars', nebula: 'Nebulas', sun: 'The Sun',
  cosmology: 'The Universe', general: 'Solar System'
};
