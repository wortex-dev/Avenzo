// 5 ta o'yinning server qoidalari
const crypto = require('node:crypto');
const rnd = n => crypto.randomInt(n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// [savol, to'g'ri javob, noto'g'ri, noto'g'ri, noto'g'ri]
const QUIZ = [
  ['Which country is usually credited with inventing fireworks?', 'China', 'Italy', 'India', 'Egypt'],
  ['Which of these places welcomes a new year first?', 'Kiribati', 'Japan', 'New Zealand', 'Hawaii'],
  ['How many days does a leap year have?', '366', '365', '364', '367'],
  ['Which city drops a ball in Times Square on New Year’s Eve?', 'New York', 'Chicago', 'London', 'Toronto'],
  ['In Spain, what do people eat at midnight on New Year’s Eve?', '12 grapes', '12 olives', '7 almonds', '3 oranges'],
  ['What is the largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'],
  ['Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
  ['How many sides does a snowflake usually have?', '6', '4', '5', '8'],
  ['What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
  ['Which is the longest of these rivers?', 'Nile', 'Thames', 'Danube', 'Seine'],
  ['Samarkand is a famous city in which country?', 'Uzbekistan', 'Iran', 'Turkey', 'Kazakhstan'],
  ['At what temperature does pure water freeze at sea level?', '0 °C', '4 °C', '-10 °C', '10 °C'],
  ['Which animal pulls Santa’s sleigh?', 'Reindeer', 'Horse', 'Moose', 'Camel'],
  ['What comes next: 2, 4, 8, 16, …?', '32', '24', '20', '30'],
  ['What comes next: 1, 1, 2, 3, 5, …?', '8', '7', '6', '10'],
  ['What comes next: 1, 4, 9, 16, …?', '25', '20', '24', '32'],
  ['A farmer has 17 sheep. All but 9 run away. How many are left?', '9', '8', '17', '26'],
  ['How many months have at least 28 days?', '12', '1', '2', '11'],
  ['If today is Friday, what day is it in 10 days?', 'Monday', 'Sunday', 'Tuesday', 'Saturday'],
  ['A bat and ball cost 1.10. The bat costs 1.00 more than the ball. The ball costs?', '0.05', '0.10', '0.01', '0.15'],
  ['You pass the runner in 2nd place. What place are you in now?', '2nd', '1st', '3rd', 'Last'],
  ['5 machines make 5 toys in 5 minutes. 100 machines make 100 toys in?', '5 minutes', '100 minutes', '20 minutes', '1 minute'],
  ['Which number is the odd one out: 3, 5, 7, 9?', '9', '3', '5', '7'],
];

module.exports = ({ targets, catchScore, GAME_MS, LIFE_MS }) => ({
  catch: {
    time: GAME_MS, min: GAME_MS - 1000,
    create() { const t = targets(); return { secret: { targets: t }, data: { targets: t, duration: GAME_MS, life: LIFE_MS } }; },
    score: catchScore,
  },
  quiz: {
    time: 60000, min: 2000,
    create() {
      const answers = [];
      const questions = shuffle([...QUIZ]).slice(0, 8).map(([q, ...o]) => {
        const options = shuffle([...o]);
        answers.push(options.indexOf(o[0]));
        return { q, options };
      });
      return { secret: { answers, at: 0, right: 0 }, data: { questions, duration: 60000 } };
    },
    score: g => g.right * 5,
  },
  math: {
    time: 30000, min: 3000,
    create() {
      const answers = [];
      const questions = Array.from({ length: 30 }, () => {
        const op = ['+', '−', '×'][rnd(3)];
        let a = 3 + rnd(op === '×' ? 9 : 40), b = 2 + rnd(op === '×' ? 9 : 40);
        if (op === '−' && b > a) [a, b] = [b, a];
        const x = op === '+' ? a + b : op === '−' ? a - b : a * b;
        const set = new Set([x]);
        while (set.size < 4) set.add(Math.abs(x + rnd(21) - 10));
        const options = shuffle([...set]);
        answers.push(options.indexOf(x));
        return { q: `${a} ${op} ${b}`, options };
      });
      return { secret: { answers }, data: { questions, duration: 30000 } };
    },
    score(g, d) {
      if (!Array.isArray(d)) return 0;
      const n = d.slice(0, g.answers.length).reduce((s, c, i) => s + (c === g.answers[i] ? 2 : -1), 0);
      return Math.max(0, Math.min(40, n));
    },
  },
  memory: {
    time: 45000, min: 3000,
    create() {
      const deck = shuffle([0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [i, i]));
      return { secret: { deck }, data: { deck, duration: 45000 } };
    },
    score(g, d) {
      const used = new Set();
      let pairs = 0, last = 0;
      for (const [i, j, ms] of Array.isArray(d) ? d.slice(0, 8) : []) {
        if (i === j || used.has(i) || used.has(j) || g.deck[i] === undefined || g.deck[i] !== g.deck[j] || !(ms >= last + 250 && ms <= 46000)) continue;
        used.add(i).add(j); pairs++; last = ms;
      }
      return pairs * 3 + (pairs === 8 ? Math.max(0, Math.floor((45000 - last) / 2000)) : 0);
    },
  },
  lights: {
    time: 90000, min: 3000,
    create() {
      const seq = Array.from({ length: 12 }, () => rnd(4));
      return { secret: { seq }, data: { seq, duration: 90000 } };
    },
    // d: har bir bosqichda bosilgan tugmalar
    score(g, d) {
      let rounds = 0;
      for (const r of Array.isArray(d) ? d.slice(0, 10) : []) {
        if (!Array.isArray(r) || r.length !== rounds + 3 || r.some((v, i) => v !== g.seq[i])) break;
        rounds++;
      }
      return rounds * 4;
    },
  },
});
