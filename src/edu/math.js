// Math question generators, leveled 1-4 per skill (1st through 3rd grade).
// Every question carries a kid-friendly explanation used by the Star Journal.

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[rand(0, arr.length - 1)]; }

function distractors(answer, spread = 3, count = 3) {
  const opts = new Set([answer]);
  let guard = 0;
  while (opts.size < count + 1 && guard++ < 60) {
    const d = answer + (rand(0, 1) ? 1 : -1) * rand(1, spread);
    if (d >= 0 && d !== answer) opts.add(d);
  }
  while (opts.size < count + 1) opts.add(answer + opts.size);
  return [...opts];
}

function q(skill, concept, prompt, answer, explain, options, context) {
  return { skill, concept, prompt, answer, explain, options: options || distractors(answer), context: context || null };
}

const OBJECTS = [
  ['🌟', 'stars'], ['🪨', 'moon rocks'], ['🛸', 'saucers'], ['☄️', 'comets'],
  ['🔋', 'batteries'], ['💎', 'crystals'], ['👽', 'aliens'], ['🚀', 'rockets']
];

export const MATH_SKILLS = {
  counting: { name: 'Counting', icon: '🔢', max: 4 },
  addition: { name: 'Addition', icon: '➕', max: 4 },
  subtraction: { name: 'Subtraction', icon: '➖', max: 4 },
  multiplication: { name: 'Multiplication', icon: '✖️', max: 5 },
  patterns: { name: 'Patterns & Skip Counting', icon: '🔁', max: 4 },
  comparison: { name: 'Greater & Less', icon: '⚖️', max: 4 },
  wordprob: { name: 'Word Problems', icon: '📖', max: 4 }
};

const GEN = {
  counting(level) {
    if (level === 1) {
      const [icon, name] = pick(OBJECTS);
      const n = rand(3, 9);
      return q('counting', 'count-objects',
        `How many ${name}?\n${icon.repeat(n)}`, n,
        `Touch each one and count: 1, 2, 3... There are ${n} ${name}!`);
    }
    if (level === 2) {
      const n = rand(8, 98);
      return pick([
        q('counting', 'number-after', `What number comes right after ${n}?`, n + 1,
          `Counting up goes one more each time. After ${n} comes ${n + 1}.`),
        q('counting', 'number-before', `What number comes right before ${n}?`, n - 1,
          `Counting back goes one less each time. Before ${n} comes ${n - 1}.`)
      ]);
    }
    if (level === 3) {
      const tens = rand(2, 9), ones = rand(1, 9);
      return q('counting', 'place-value',
        `${tens} tens and ${ones} ones make what number?`, tens * 10 + ones,
        `${tens} tens is ${tens * 10}. Add the ${ones} ones: ${tens * 10 + ones}!`);
    }
    const n = rand(95, 195);
    return q('counting', 'number-after-100', `What number comes right after ${n}?`, n + 1,
      `Even with big numbers, the next number is just one more: ${n + 1}.`);
  },

  addition(level) {
    if (level === 1) {
      const a = rand(1, 6), b = rand(1, Math.min(9 - a, 6));
      return q('addition', 'add-within-10', `${a} + ${b} = ?`, a + b,
        `Start at ${a} and count up ${b} more: you land on ${a + b}.`);
    }
    if (level === 2) {
      const a = rand(5, 12), b = rand(3, 19 - a < 3 ? 3 : 19 - a);
      return q('addition', 'add-within-20', `${a} + ${b} = ?`, a + b,
        `Start at the bigger number, ${Math.max(a, b)}, and count up ${Math.min(a, b)}: that's ${a + b}.`);
    }
    if (level === 3) {
      const a = rand(10, 89), b = rand(2, 9);
      return q('addition', 'add-2digit-1digit', `${a} + ${b} = ?`, a + b,
        `Just add the ones place. ${a} + ${b} = ${a + b}.`);
    }
    const a = rand(11, 59), b = rand(11, 40);
    return q('addition', 'add-2digit-2digit', `${a} + ${b} = ?`, a + b,
      `Add the tens first (${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}), then the ones. You get ${a + b}.`);
  },

  subtraction(level) {
    if (level === 1) {
      const a = rand(3, 10), b = rand(1, a - 1);
      return q('subtraction', 'sub-within-10', `${a} - ${b} = ?`, a - b,
        `Start at ${a} and count back ${b}: you land on ${a - b}.`);
    }
    if (level === 2) {
      const a = rand(11, 20), b = rand(2, 9);
      return q('subtraction', 'sub-within-20', `${a} - ${b} = ?`, a - b,
        `Count back from ${a}, or think: what plus ${b} makes ${a}? It's ${a - b}.`);
    }
    if (level === 3) {
      const a = rand(20, 99), b = rand(2, 9);
      return q('subtraction', 'sub-2digit-1digit', `${a} - ${b} = ?`, a - b,
        `Take ${b} away from ${a}: ${a - b}.`);
    }
    const a = rand(30, 99), b = rand(11, a - 11);
    return q('subtraction', 'sub-2digit-2digit', `${a} - ${b} = ?`, a - b,
      `Subtract the tens, then the ones. ${a} - ${b} = ${a - b}.`);
  },

  multiplication(level) {
    if (level === 1) {
      const t = pick([2, 5, 10]), n = rand(1, 5);
      return q('multiplication', `times-${t}`, `${n} × ${t} = ?`, n * t,
        `${n} × ${t} means ${n} groups of ${t}. Skip count by ${t}s ${n} times: ${Array.from({ length: n }, (_, i) => (i + 1) * t).join(', ')}.`);
    }
    if (level === 2) {
      const a = rand(2, 5), b = rand(2, 5);
      return q('multiplication', 'mult-to-25', `${a} × ${b} = ?`, a * b,
        `${a} × ${b} is ${a} groups of ${b}. Count them up: ${a * b}!`);
    }
    if (level === 3) {
      const a = rand(3, 10), b = rand(3, 10);
      return q('multiplication', 'mult-to-100', `${a} × ${b} = ?`, a * b,
        `${a} groups of ${b} make ${a * b}.`);
    }
    if (level === 4) {
      const a = rand(2, 9), b = rand(2, 9);
      return q('multiplication', 'missing-factor', `${a} × ? = ${a * b}`, b,
        `How many groups of ${a} make ${a * b}? Count by ${a}s until you reach ${a * b} — it takes ${b} jumps.`);
    }
    const a = rand(11, 19), b = rand(2, 9);
    const tens = a - 10;
    return q('multiplication', 'mult-2digit-1digit', `${a} × ${b} = ?`, a * b,
      `Break ${a} into 10 + ${tens}. ${b} × 10 = ${b * 10}, and ${b} × ${tens} = ${b * tens}. Add them: ${b * 10} + ${b * tens} = ${a * b}.`,
      distractors(a * b, 8));
  },

  patterns(level) {
    if (level === 1) {
      const start = rand(1, 6), step = pick([1, 2]);
      const seq = [start, start + step, start + 2 * step];
      return q('patterns', `pattern-plus-${step}`,
        `What comes next?\n${seq.join(', ')}, ___`, start + 3 * step,
        `The pattern adds ${step} each time. ${seq[2]} + ${step} = ${start + 3 * step}.`);
    }
    if (level === 2) {
      const step = pick([5, 10]), start = step * rand(1, 5);
      const seq = [start, start + step, start + 2 * step];
      return q('patterns', `skip-count-${step}`,
        `Skip counting by ${step}s: ${seq.join(', ')}, ___`, start + 3 * step,
        `Counting by ${step}s means adding ${step} each jump: ${start + 3 * step}.`);
    }
    if (level === 3) {
      const step = pick([2, 3]), start = rand(20, 40);
      const down = rand(0, 1) === 1;
      const s = down ? -step : step;
      const seq = [start, start + s, start + 2 * s];
      return q('patterns', down ? `pattern-minus-${step}` : `skip-count-${step}`,
        `What comes next?\n${seq.join(', ')}, ___`, start + 3 * s,
        down ? `The numbers go DOWN by ${step} each time: ${start + 3 * s}.` : `The numbers go up by ${step} each time: ${start + 3 * s}.`);
    }
    const start = rand(1, 4); // growing pattern: +1, +2, +3...
    const seq = [start, start + 1, start + 3, start + 6];
    return q('patterns', 'growing-pattern',
      `Tricky pattern! What comes next?\n${seq.join(', ')}, ___`, start + 10,
      `The jumps grow: +1, +2, +3... so the next jump is +4. ${start + 6} + 4 = ${start + 10}.`);
  },

  comparison(level) {
    const range = level === 1 ? [1, 20] : level === 2 ? [10, 99] : level === 4 ? [100, 999] : null;
    if (range) {
      let a = rand(range[0], range[1]), b = rand(range[0], range[1]);
      if (a === b) b += 1;
      const ans = a > b ? '>' : '<';
      return q('comparison', 'compare-numbers',
        `Which sign goes in the blank?\n${a} ___ ${b}`, ans,
        `${Math.max(a, b)} is bigger than ${Math.min(a, b)}, and the open mouth of the sign always eats the bigger number!`,
        ['>', '<', '=']);
    }
    const a = rand(2, 9), b = rand(2, 9), c = a + b + pick([-2, -1, 0, 1, 2]);
    const sum = a + b;
    const ans = sum > c ? '>' : sum < c ? '<' : '=';
    return q('comparison', 'compare-expression',
      `Which sign goes in the blank?\n${a} + ${b} ___ ${c}`, ans,
      `First solve ${a} + ${b} = ${sum}. Then compare ${sum} and ${c}.`,
      ['>', '<', '=']);
  },

  wordprob(level, playerName = 'Cadet') {
    const [icon, name] = pick(OBJECTS);
    if (level <= 2) {
      const a = rand(2, level === 1 ? 5 : 9), b = rand(1, level === 1 ? 4 : 9);
      if (rand(0, 1)) {
        return q('wordprob', 'word-add',
          `${playerName} found ${a} ${name} ${icon}. Bolt found ${b} more. How many ${name} do they have together?`, a + b,
          `"Together" means add! ${a} + ${b} = ${a + b}.`);
      }
      const big = a + b;
      return q('wordprob', 'word-sub',
        `${playerName} had ${big} ${name} ${icon}, but ${b} floated away into space! How many are left?`, a,
        `"Floated away" means subtract. ${big} - ${b} = ${a}.`);
    }
    if (level === 3) {
      const g = rand(2, 5), per = rand(2, 5);
      return q('wordprob', 'word-mult',
        `There are ${g} alien ships, and each ship carries ${per} ${name} ${icon}. How many ${name} in all?`, g * per,
        `Equal groups means multiply (or add ${per} again and again ${g} times): ${g} × ${per} = ${g * per}.`);
    }
    const total = rand(3, 6) * 2, half = total / 2;
    return q('wordprob', 'word-share',
      `${playerName} and Bolt share ${total} ${name} ${icon} equally. How many does each friend get?`, half,
      `Sharing equally between 2 friends means splitting in half: half of ${total} is ${half}.`);
  }
};

export function generateMath(skill, level, playerName) {
  const gen = GEN[skill] || GEN.addition;
  const question = gen(Math.max(1, Math.min(4, level)), playerName);
  question.kind = 'math';
  return question;
}
