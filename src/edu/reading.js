// Reading comprehension passages woven into the story — found messages, rover logs,
// and observatory notes. Written at roughly a 2nd grade level.

function rq(concept, prompt, options, answer, explain) {
  return { kind: 'reading', skill: 'reading', concept, prompt, options, answer, explain };
}

export const READING_BANK = [
  {
    id: 'moon-note', chapter: 'moon', title: 'A Note in the Dust',
    text: 'Hello, traveler! My name is Luma. I am a baby star, and I am lost. A big shadow planet pulled me off my path. I broke into seven glowing shards when I fell. Please find my shards and help me get home. I left the first one near the tallest crater.',
    questions: [
      rq('moon-note-q1', 'Who wrote the note?', ['Luma the baby star', 'Bolt the robot', 'An astronaut'], 'Luma the baby star', 'The note starts with "My name is Luma. I am a baby star."'),
      rq('moon-note-q2', 'How many shards did Luma break into?', ['7', '3', '100'], '7', 'The note says: "I broke into seven glowing shards when I fell."'),
      rq('moon-note-q3', 'Where did Luma leave the first shard?', ['Near the tallest crater', 'Under the ocean', 'On a spaceship'], 'Near the tallest crater', 'The last line says: "I left the first one near the tallest crater."')
    ]
  },
  {
    id: 'mars-log', chapter: 'mars', title: 'The Rover\'s Log',
    text: 'Rover log, day 212. A huge dust storm rolled in from the west. I hid behind a tall red rock to stay safe. My solar panels are covered in dust, so my battery is low. I saw something amazing before the storm: a glowing shard fell into Sunset Canyon!',
    questions: [
      rq('mars-log-q1', 'Why is the rover\'s battery low?', ['Dust covered its solar panels', 'It forgot to plug in', 'A martian unplugged it'], 'Dust covered its solar panels', 'The log says the solar panels are covered in dust, so they can\'t make power from sunlight.'),
      rq('mars-log-q2', 'Where did the rover hide during the storm?', ['Behind a tall red rock', 'In a garage', 'Under the sand'], 'Behind a tall red rock', 'The log says: "I hid behind a tall red rock to stay safe."'),
      rq('mars-log-q3', 'Where did the glowing shard fall?', ['Sunset Canyon', 'Into a volcano', 'On the rover\'s head'], 'Sunset Canyon', 'The last line says the shard "fell into Sunset Canyon!"')
    ]
  },
  {
    id: 'europa-message', chapter: 'europa', title: 'The Message Under the Ice',
    text: 'Greetings from Pip of Europa! My family lives in the warm, dark ocean under the ice. Last week, a bright light crashed through the ice and lit up our whole ocean like a lantern. We were not scared. It hummed a gentle song. We kept it safe in our bubble garden.',
    questions: [
      rq('europa-msg-q1', 'Where does Pip\'s family live?', ['In the ocean under the ice', 'On top of a volcano', 'On Jupiter'], 'In the ocean under the ice', 'Pip says: "My family lives in the warm, dark ocean under the ice."'),
      rq('europa-msg-q2', 'How did Pip\'s family feel about the bright light?', ['Not scared — it sang gently', 'Very angry', 'They never saw it'], 'Not scared — it sang gently', 'The message says: "We were not scared. It hummed a gentle song."'),
      rq('europa-msg-q3', 'Where is the bright light being kept?', ['In the bubble garden', 'In a freezer', 'On a rocket'], 'In the bubble garden', 'The last line says: "We kept it safe in our bubble garden."')
    ]
  },
  {
    id: 'saturn-radio', chapter: 'saturn', title: 'Ring Surfer Radio',
    text: 'This is Zip, the fastest ring surfer on Saturn! Today the rings are extra sparkly. A piece of fallen starlight is bouncing between the ice chunks in Ring B. I tried to grab it, but it is too fast for me. If you want to catch it, you must surf the rings and follow the counting pattern: 5, 10, 15, 20!',
    questions: [
      rq('saturn-radio-q1', 'What is Zip\'s favorite thing to do?', ['Surf the rings', 'Bake cookies', 'Sleep all day'], 'Surf the rings', 'Zip says they are "the fastest ring surfer on Saturn!"'),
      rq('saturn-radio-q2', 'Where is the starlight bouncing?', ['Ring B', 'Ring Z', 'On a moon'], 'Ring B', 'Zip says it is "bouncing between the ice chunks in Ring B."'),
      rq('saturn-radio-q3', 'What pattern must you follow to catch it?', ['Counting by 5s', 'Counting backwards', 'Saying the alphabet'], 'Counting by 5s', 'Zip says: "follow the counting pattern: 5, 10, 15, 20" — that\'s counting by fives!')
    ]
  },
  {
    id: 'pluto-warning', chapter: 'pluto', title: 'The Icy Warning',
    text: 'Dear visitor, welcome to Pluto. We are the Frost Sprites, and we are worried. Our comet friends keep wobbling off their paths. Far past Neptune, the icy worlds are bunching up on one side, like sheep herded by an invisible dog. Something big and dark is out there. The old ones call it the Shadow Planet.',
    questions: [
      rq('pluto-warn-q1', 'Who wrote the icy warning?', ['The Frost Sprites', 'Zip the surfer', 'A polar bear'], 'The Frost Sprites', 'The note says: "We are the Frost Sprites."'),
      rq('pluto-warn-q2', 'What are the icy worlds doing that is strange?', ['Bunching up on one side', 'Melting away', 'Singing loudly'], 'Bunching up on one side', 'The warning says the icy worlds are "bunching up on one side, like sheep herded by an invisible dog." Real scientists noticed this too!'),
      rq('pluto-warn-q3', 'What do the old ones call the big dark something?', ['The Shadow Planet', 'The Ice King', 'Captain Dark'], 'The Shadow Planet', 'The last line says: "The old ones call it the Shadow Planet."')
    ]
  },
  {
    id: 'rubin-notes', chapter: 'planet9', title: 'The Astronomer\'s Notebook',
    text: 'Night 412 at the observatory. Our giant camera photographs the whole sky every few nights. Tonight I compared two pictures of the same stars, taken three nights apart. The stars never move. But one tiny dot DID move! It is very faint and very far away. Tomorrow I will check if it moves again. A planet gives itself away by moving.',
    questions: [
      rq('rubin-notes-q1', 'How does the astronomer hunt for planets?', ['Comparing sky pictures from different nights', 'Listening with headphones', 'Flying out in a rocket'], 'Comparing sky pictures from different nights', 'The notebook says they compare pictures taken nights apart and look for anything that moved.'),
      rq('rubin-notes-q2', 'What did the astronomer notice tonight?', ['One tiny dot moved', 'A star disappeared', 'The Moon turned green'], 'One tiny dot moved', 'The notebook says: "But one tiny dot DID move!"'),
      rq('rubin-notes-q3', 'How does a planet give itself away?', ['By moving across the sky', 'By glowing red', 'By making noise'], 'By moving across the sky', 'Stars stay still in the pictures, but planets slowly move. That\'s the secret of the hunt!')
    ]
  },
  {
    id: 'luma-story', chapter: 'finale', title: 'Luma\'s Story',
    text: 'Long ago, I was born in the Orion Nebula with a thousand brother and sister stars. We were just baby sparks in a giant glowing cloud. One day I drifted too far and floated into your solar system. The Shadow Planet\'s gravity grabbed me, swung me around, and I shattered into shards. But gravity is not mean — it is just strong. Now, thanks to you, I am almost whole again.',
    questions: [
      rq('luma-story-q1', 'Where was Luma born?', ['The Orion Nebula', 'On the Moon', 'In a volcano'], 'The Orion Nebula', 'Luma says: "I was born in the Orion Nebula with a thousand brother and sister stars."'),
      rq('luma-story-q2', 'What grabbed Luma and made her shatter?', ['The Shadow Planet\'s gravity', 'A space whale', 'A strong wind'], 'The Shadow Planet\'s gravity', 'Luma says the Shadow Planet\'s gravity "grabbed me, swung me around, and I shattered into shards."'),
      rq('luma-story-q3', 'What does Luma say about gravity?', ['It is not mean — just strong', 'It is evil', 'It does not exist'], 'It is not mean — just strong', 'Luma forgives the Shadow Planet: "gravity is not mean — it is just strong." Gravity is a force, not a villain!')
    ]
  }
];
