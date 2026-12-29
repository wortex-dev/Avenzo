// O'yinlarning server qoidalari
const crypto = require('node:crypto');
const rnd = n => crypto.randomInt(n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// [savol, to'g'ri javob, noto'g'ri, noto'g'ri, noto'g'ri]
const QUIZ = [
  ['🎆 Which country is usually credited with inventing fireworks?', 'China', 'Italy', 'India', 'Egypt'],
  ['🌏 Which of these places welcomes a new year first?', 'Kiribati', 'Japan', 'New Zealand', 'Hawaii'],
  ['📅 How many days does a leap year have?', '366', '365', '364', '367'],
  ['🍎 Which city drops a ball in Times Square on New Year’s Eve?', 'New York', 'Chicago', 'London', 'Toronto'],
  ['🍇 In Spain, what do people eat at midnight on New Year’s Eve?', '12 grapes', '12 olives', '7 almonds', '3 oranges'],
  ['🌊 What is the largest ocean?', 'Pacific', 'Atlantic', 'Indian', 'Arctic'],
  ['🔴 Which planet is known as the Red Planet?', 'Mars', 'Venus', 'Jupiter', 'Mercury'],
  ['❄️ How many sides does a snowflake usually have?', '6', '4', '5', '8'],
  ['🦘 What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'],
  ['🍁 What is the capital of Canada?', 'Ottawa', 'Toronto', 'Vancouver', 'Montreal'],
  ['🏞 Which is the longest of these rivers?', 'Nile', 'Thames', 'Danube', 'Seine'],
  ['🕌 Samarkand is a famous city in which country?', 'Uzbekistan', 'Iran', 'Turkey', 'Kazakhstan'],
  ['🧊 At what temperature does pure water freeze at sea level?', '0 °C', '4 °C', '-10 °C', '10 °C'],
  ['🦌 Which animal pulls Santa’s sleigh?', 'Reindeer', 'Horse', 'Moose', 'Camel'],
  ['🔢 What comes next: 2, 4, 8, 16, …?', '32', '24', '20', '30'],
  ['🐚 What comes next: 1, 1, 2, 3, 5, …?', '8', '7', '6', '10'],
  ['🟦 What comes next: 1, 4, 9, 16, …?', '25', '20', '24', '32'],
  ['🐑 A farmer has 17 sheep. All but 9 run away. How many are left?', '9', '8', '17', '26'],
  ['🗓 How many months have at least 28 days?', '12', '1', '2', '11'],
  ['📆 If today is Friday, what day is it in 10 days?', 'Monday', 'Sunday', 'Tuesday', 'Saturday'],
  ['🏏 A bat and ball cost 1.10. The bat costs 1.00 more than the ball. The ball costs?', '0.05', '0.10', '0.01', '0.15'],
  ['🏃 You pass the runner in 2nd place. What place are you in now?', '2nd', '1st', '3rd', 'Last'],
  ['🤖 5 machines make 5 toys in 5 minutes. 100 machines make 100 toys in?', '5 minutes', '100 minutes', '20 minutes', '1 minute'],
  ['🔍 Which number is the odd one out: 3, 5, 7, 9?', '9', '3', '5', '7'],
  ['🗺 Which is the smallest country in the world?', 'Vatican City', 'Monaco', 'San Marino', 'Malta'],
  ['🚩 Which country has a maple leaf on its flag?', 'Canada', 'Austria', 'Lebanon', 'Peru'],
  ['🗼 What is the capital of Japan?', 'Tokyo', 'Kyoto', 'Osaka', 'Nagoya'],
  ['🏛 What is the capital of Turkey?', 'Ankara', 'Istanbul', 'Izmir', 'Antalya'],
  ['🌴 What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
  ['🌍 Which is the largest country by area?', 'Russia', 'Canada', 'China', 'USA'],
  ['🌐 How many continents are in the usual seven-continent model?', '7', '5', '6', '8'],
  ['🌱 Which gas do plants take in from the air?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'],
  ['🪐 Which is the largest planet?', 'Jupiter', 'Saturn', 'Neptune', 'Earth'],
  ['⏰ How many minutes are in a full day?', '1440', '1240', '1640', '2400'],
  ['➗ What is half of 2 plus 2?', '3', '2', '4', '1'],
  ['🕒 A clock shows 3:15. The angle between the hands is?', '7.5°', '0°', '15°', '90°'],
  ['📈 What comes next: 3, 6, 11, 18, …?', '27', '25', '29', '24'],
  ['👨‍👦 Tom’s father has 3 sons: Huey, Dewey and …?', 'Tom', 'Louie', 'John', 'Sam'],
  ['⚖️ Which weighs more: 1 kg of iron or 1 kg of snow?', 'They weigh the same', 'Iron', 'Snow', 'It depends on colour'],
  ['➖ How many times can you subtract 5 from 25?', 'Once', '5 times', '4 times', 'Never'],
  ['📆 Which month follows December?', 'January', 'November', 'February', 'March'],
  ['🐫 On which continent is Egypt mostly located?', 'Africa', 'Asia', 'Europe', 'South America'],
  ['🚪 There are 3 switches and 1 lamp in a closed room. Fewest visits to find the right switch?', '1', '2', '3', '0'],
  ['🕯 You light 10 candles and blow out 3. How many remain in the end?', '3', '7', '10', '0'],
  ['🚂 An electric train goes north. Which way does its smoke blow?', 'There is no smoke', 'South', 'North', 'East'],
  ['🍎 You take 2 apples from 3 apples. How many do you have?', '2', '1', '3', '0'],
  ['👨‍👩‍👧 A family has 2 parents and 6 sons, each son has 1 sister. How many people?', '9', '14', '8', '12'],
  ['🧮 What is 15% of 200?', '30', '15', '45', '20'],
  ['🔤 Which word is spelled wrong in every dictionary?', 'Wrong', 'Right', 'Word', 'None'],
  ['🐌 A snail climbs 3 m by day, slips 2 m at night. Days to top a 10 m wall?', '8', '10', '7', '9'],
];


// Emoji topishmoqlar: [emoji, to'g'ri, noto'g'ri x3]
const RIDDLES = [
  ['🦁👑', 'The Lion King', 'Zootopia', 'Madagascar', 'Jungle Book'], ['🚢🧊💔', 'Titanic', 'Frozen', 'Cast Away', 'Jaws'],
  ['🕷🧑', 'Spider-Man', 'Ant-Man', 'Batman', 'The Fly'], ['❄️👸⛄', 'Frozen', 'Brave', 'Tangled', 'Moana'],
  ['🐠🔍🌊', 'Finding Nemo', 'Jaws', 'Shark Tale', 'Aquaman'], ['🧙‍♂️💍🌋', 'Lord of the Rings', 'Harry Potter', 'Narnia', 'Hobbit Hole'],
  ['🦖🏝', 'Jurassic Park', 'King Kong', 'Godzilla', 'Ice Age'], ['🏠🎈🎈', 'Up', 'Home Alone', 'Coco', 'Soul'],
  ['🐝🍯', 'Honey', 'Butter', 'Jam', 'Syrup'], ['🌧🏹', 'Rainbow', 'Storm', 'Umbrella', 'Arrow'],
  ['⭐🐟', 'Starfish', 'Jellyfish', 'Swordfish', 'Catfish'], ['🔥🦊', 'Firefox', 'Fire ant', 'Red panda', 'Phoenix'],
  ['☀️🌻', 'Sunflower', 'Daisy', 'Sunrise', 'Summer'], ['🍳🕷', 'Spider pan', 'Egg fly', 'Web chef', 'Frying bug'],
  ['🗼🥐', 'Paris', 'Rome', 'London', 'Berlin'], ['🗽🍎', 'New York', 'Boston', 'Washington', 'Chicago'],
  ['🏯🌸', 'Japan', 'China', 'Korea', 'Vietnam'], ['🐨🦘', 'Australia', 'Brazil', 'Kenya', 'India'],
  ['🕌🍚🐎', 'Uzbekistan', 'Spain', 'Norway', 'Peru'], ['🍕🏛', 'Italy', 'Greece', 'France', 'Mexico'],
  ['🌙🚶', 'Moonwalk', 'Night shift', 'Sleepwalk', 'Eclipse'], ['📚🐛', 'Bookworm', 'Silkworm', 'Library', 'Caterpillar'],
  ['🧊⛏', 'Icebreaker', 'Snow mine', 'Cold case', 'Glacier'], ['🎅🎁🛷', 'Santa Claus', 'Delivery', 'Birthday', 'Black Friday'],
];
const PAIRS = [['🍎', '🍅'], ['🎄', '🌲'], ['⭐', '🌟'], ['🐶', '🐺'], ['🌕', '🌝'], ['🍊', '🍑'], ['😀', '😃'], ['🐱', '🐯'], ['⛄', '☃️'], ['🔔', '🛎'], ['🍪', '🥠'], ['🦌', '🐐']];

function quizGame(bank, count, time) {
  return {
    time, min: 2000,
    create() {
      const answers = [];
      const questions = shuffle([...bank]).slice(0, count).map(([q, ...o]) => {
        const options = shuffle([...o]);
        answers.push(options.indexOf(o[0]));
        return { q, options };
      });
      return { secret: { answers, at: 0, right: 0 }, data: { questions, duration: time } };
    },
    score: g => g.right * 5,
  };
}

module.exports = ({ targets, catchScore, GAME_MS, LIFE_MS }) => ({
  catch: {
    time: GAME_MS, min: GAME_MS - 1000,
    create() { const t = targets(); return { secret: { targets: t }, data: { targets: t, duration: GAME_MS, life: LIFE_MS } }; },
    score: catchScore,
  },
  quiz: quizGame(QUIZ, 8, 60000),
  emoji: quizGame(RIDDLES, 8, 60000),
  spot: {
    time: 30000, min: 3000,
    create() {
      const rounds = Array.from({ length: 25 }, (_, i) => {
        const pair = shuffle([...PAIRS[rnd(PAIRS.length)]]);
        const size = i < 4 ? 9 : i < 10 ? 16 : 25;
        return { base: pair[0], odd: pair[1], at: rnd(size), size };
      });
      return { secret: { at: rounds.map(r => r.at) }, data: { rounds, duration: 30000 } };
    },
    score(g, d) {
      if (!Array.isArray(d)) return 0;
      let n = 0, i = 0;
      for (const c of d.slice(0, 200)) {
        if (c === g.at[i]) { n += 3; i++; } else n = Math.max(0, n - 1);
      }
      return Math.min(60, n);
    },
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
      let n = 0, streak = 0;
      d.slice(0, g.answers.length).forEach((c, i) => {
        if (c !== g.answers[i]) { n = Math.max(0, n - 1); streak = 0; return; }
        n += ++streak % 5 === 0 ? 4 : 2;
      });
      return Math.min(60, n);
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
module.exports.QUIZ = QUIZ;
