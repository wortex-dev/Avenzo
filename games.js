// O'yinlarning server qoidalari
const crypto = require('node:crypto');
const rnd = n => crypto.randomInt(n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// [savol, to'g'ri javob, noto'g'ri, noto'g'ri, noto'g'ri]: hazil, mem va aldamchi savollar
const QUIZ = [
  ['Your alarm rings at 7:00. You wake up at…?', '8:47, confused and late', '7:00, full of joy', '6:00, to jog', 'Never, you are a cat'],
  ['What gets smaller every time your mom borrows it?', 'Your phone battery', 'Your ego', 'Your room', 'The Wi-Fi password'],
  ['A plane crashes on the border of two countries. Where do you bury the survivors?', 'You don\'t bury survivors', 'In the first country', 'In the second country', 'Duty free'],
  ['"I\'ll sleep early tonight." This sentence is…?', 'Fiction', 'A promise', 'A medical plan', 'Historically accurate'],
  ['How many months have 28 days?', 'All 12', 'Only February', 'One, and it\'s shy', 'Depends on salary'],
  ['What does "I\'m 5 minutes away" usually mean?', 'Still in bed', '5 minutes away', 'Already there', 'Moved abroad'],
  ['Which is heavier: 1 kg of feathers or 1 kg of your problems?', 'Both are 1 kg', 'Feathers', 'Problems, obviously', 'My bag on Monday'],
  ['You have 3 apples and take away 2. How many do YOU have?', '2', '1', '3', '0, my brother ate them'],
  ['What has 13 hearts but no other organs?', 'A deck of cards', 'Your crush\'s phone', 'An octopus family', 'A group chat'],
  ['What is the "This is fine" dog sitting in?', 'A room on fire', 'A bathtub', 'A job interview', 'A Tesla'],
  ['What breed is the famous Doge meme?', 'Shiba Inu', 'Husky', 'Pug', 'Tax inspector'],
  ['Rickroll: you clicked a "free money" link. What do you get?', 'A dancing 80s singer', 'Free money', 'A new car', 'Your money back'],
  ['What does "NPC" mean when friends call you one?', 'You act like a background character', 'You are very rich', 'New Phone Club', 'Nice Pretty Cat'],
  ['In memes, what does "Stonks" mean?', 'Stocks, used by a genius', 'A smelly cheese', 'A type of shoe', 'Sleeping'],
  ['"Touch grass" is advice to…?', 'Go outside for once', 'Start farming', 'Buy a lawn', 'Pet a salad'],
  ['What is the correct number of tabs open in your browser?', 'All of them', 'One', 'Two, like a monk', 'Zero, I finish things'],
  ['Your bank account and your dreams have what in common?', 'One is much bigger', 'Both are full', 'Both pay rent', 'Both are insured'],
  ['What is the fastest way to find your lost phone?', 'Call it, cry, check your hand', 'Buy a new one', 'Ask the cat', 'File a lawsuit'],
  ['A rooster lays an egg on a roof. Which side does it roll?', 'Roosters don\'t lay eggs', 'Left', 'Right', 'To the breakfast table'],
  ['An electric train goes north. Where does the smoke go?', 'There is no smoke', 'South', 'North', 'Into your Wi-Fi'],
  ['What can you break without touching it?', 'A promise', 'Your ankle', 'A sweat', 'The fridge door'],
  ['What goes up but never comes down?', 'Your age', 'Your salary', 'An elevator', 'Your motivation'],
  ['The more you take, the more you leave behind. What?', 'Footsteps', 'Money', 'Selfies', 'Your ex'],
  ['What has keys but can\'t open a single door?', 'A piano', 'A landlord', 'A locksmith on holiday', 'Your brain at 3 AM'],
  ['What invention lets you look through walls?', 'A window', 'X-ray glasses from ads', 'Gossip', 'The neighbor'],
  ['Which word is always spelled "wrong"?', 'Wrong', 'Definitely', 'Wednesday', 'Bro'],
  ['You pass the person in 2nd place. Your place is…?', '2nd', '1st', '3rd', 'Main character'],
  ['If a plane is full of cats, what is the pilot?', 'Nervous', 'A dog', 'Fired', 'Purring'],
  ['Monday is coming. What is the correct reaction?', 'Quiet suffering', 'A parade', 'Applause', 'Send it a gift'],
  ['"Seen 2:14 AM" and no reply means…?', 'Pain', 'They love you', 'Their internet exploded', 'They are writing a novel'],
  ['What do you call a fake noodle?', 'An impasta', 'A noodon\'t', 'A liar-guine', 'Spaghetti 2.0'],
  ['Why did the scarecrow win an award?', 'Outstanding in his field', 'Great hair', 'He bribed the crows', 'Best silent actor'],
  ['What do you call cheese that isn\'t yours?', 'Nacho cheese', 'Stolen goods', 'Lonely cheese', 'Rent-a-brie'],
  ['What is the best thing about Switzerland?', 'The flag is a big plus', 'Free chocolate rain', 'No Mondays', 'Cows with watches'],
  ['Your New Year resolution usually lasts until…?', 'About January 3rd', 'Next New Year', 'Retirement', 'Forever, I\'m built different'],
  ['What is a "5-minute nap"?', 'A 3-hour time jump', 'Exactly 300 seconds', 'A sport', 'A government program'],
  ['The meeting "could have been"…?', 'An email', 'A movie', 'A wedding', 'A longer meeting'],
  ['What do you open first when you open the fridge at night?', 'Your philosophical side', 'The freezer manual', 'A business', 'Nothing, it\'s empty again'],
  ['"It works on my machine" is said by…?', 'A programmer in trouble', 'A happy farmer', 'A washing machine', 'A doctor'],
  ['What does "Ctrl + Z" wish it could do?', 'Undo that text to your ex', 'Order pizza', 'Print money', 'Skip Monday'],
  ['Who always knows where you are and judges you silently?', 'Your search history', 'Your socks', 'The moon', 'A pigeon with a degree'],
  ['What is the natural enemy of a clean white shirt?', 'The first bite of lunch', 'Fashion', 'Sunlight', 'Mathematics'],
  ['Adulthood is mostly…?', 'Wondering what\'s for dinner', 'Freedom and money', 'Eating cake daily', 'Knowing taxes by heart'],
  ['The dentist asks a question when…?', 'Your mouth is full of tools', 'You are ready', 'Never', 'The bill arrives'],
  ['Why don\'t skeletons fight each other?', 'They don\'t have the guts', 'They are pacifists', 'No lawyers', 'Bone dry budget'],
  ['What is the graveyard\'s most popular feature?', 'People are dying to get in', 'Free parking', 'Great Wi-Fi', 'Happy hour'],
  ['I told my suitcase there\'s no vacation. Now I have…?', 'Emotional baggage', 'A refund', 'Two suitcases', 'A passport'],
  ['What do you call a dinosaur that crashes its car?', 'Tyrannosaurus wrecks', 'Insurance-raptor', 'Oops-odon', 'A history lesson'],
  ['How does a penguin build its house?', 'Igloos it together', 'With a mortgage', 'Using IKEA', 'Very coldly'],
  ['Your phone at 1% battery is…?', 'Suddenly a speed-run', 'Totally relaxed', 'Still charging hopes', 'A paperweight investor'],
  ['What\'s the real reason you walked into the room?', 'Nobody knows, not even you', 'To exercise', 'For science', 'The room called you'],
  ['The group project\'s usual math is…?', '1 works, 4 present', 'Everyone helps equally', '5 geniuses', 'The teacher does it'],
  ['"Distracted boyfriend" meme: who is he looking at?', 'Another woman', 'A pizza', 'His boss', 'A dragon'],
  ['What does "sus" come from and mean?', 'Suspicious', 'Sushi lover', 'Super strong', 'Sunday sleeper'],
  ['A "ghoster" is someone who…?', 'Vanishes from the chat', 'Hunts ghosts', 'Sells sheets', 'Lives in a castle'],
  ['If you wait for the perfect moment to start the gym, you will…?', 'Become a professional waiter', 'Get abs', 'Start Monday', 'Lift the remote only'],
  ['What is 0.1 + 0.2 for many computers?', '0.30000000000000004', 'Exactly 0.3', '0.12', 'Ask again later'],
  ['Which animal can you always find at a baseball game?', 'A bat', 'A goat', 'A very tired owl', 'The hot dog'],
  ['What gets wetter the more it dries?', 'A towel', 'Soup', 'A desert', 'Your jokes'],
  ['What has a neck but no head?', 'A bottle', 'A giraffe on mute', 'Your manager', 'A chicken nugget'],
];


// Bayroqlar: savol — davlat kodi, javob — nomi
const names = new Intl.DisplayNames(['en'], { type: 'region' });
const CODES = 'UZ KZ KG TJ TM TR AZ GE AM IR SA AE EG MA NG KE ZA IN PK BD ID MY PH VN TH CN JP KR US CA MX BR AR CO PE CL GB DE FR IT ES PT NL PL SE NO FI CH AT GR AU NZ'.split(' ');
const FLAGS = CODES.map(c => [c, names.of(c), ...shuffle(CODES.filter(x => x !== c)).slice(0, 3).map(x => names.of(x))]);
const PAIRS = [['star', 'sparkle'], ['gem', 'diamond'], ['circle', 'dot'], ['moon', 'moonstar'], ['cookie', 'heartcrack'], ['bell', 'bellring'], ['gift', 'package'], ['snow', 'asterisk'], ['shield', 'shieldcheck'], ['square', 'squaredot'], ['bolt', 'zapoff']];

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
  quiz: quizGame(QUIZ, 8, 90000),
  emoji: quizGame(FLAGS, 8, 60000),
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
