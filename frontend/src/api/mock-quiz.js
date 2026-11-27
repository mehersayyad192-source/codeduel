const QUESTIONS = [
  { topic: "Java", level: "Easy", timeLimit: 20, text: "Java mein String immutable kyun hai?",
    options: ["Performance aur security ke liye", "Memory bachane ke liye bas", "Garbage collector ke liye", "Ye mutable hai"],
    correct: 0, explanation: "String pool aur security ke liye String immutable rakha gaya hai." },
  { topic: "SQL", level: "Easy", timeLimit: 20, text: "Primary key kya karti hai?",
    options: ["Duplicate values allow karti hai", "Har row ko unique pehchan deti hai", "Null allow karti hai", "Sirf numbers store karti hai"],
    correct: 1, explanation: "Primary key har row ko unique banati hai aur null allow nahi karti." },
  { topic: "React", level: "Easy", timeLimit: 20, text: "useState kya return karta hai?",
    options: ["Sirf value", "Value aur setter function", "Sirf function", "Promise"],
    correct: 1, explanation: "useState ek array deta hai: current value aur use badalne ka function." },
  { topic: "Spring", level: "Medium", timeLimit: 25, text: "@Service annotation kis layer ke liye hai?",
    options: ["Database table", "Business logic layer ka bean", "HTTP request map karna", "Test class"],
    correct: 1, explanation: "@Service batata hai ki ye class business logic rakhti hai." },
  { topic: "SQL", level: "Medium", timeLimit: 25, text: "WHERE aur HAVING mein kya fark hai?",
    options: ["Dono same hain", "WHERE rows group se pehle filter karta hai, HAVING group ke baad", "HAVING pehle chalta hai", "WHERE sirf numbers pe chalta hai"],
    correct: 1, explanation: "WHERE individual rows filter karta hai, HAVING grouped results filter karta hai." },
  { topic: "JavaScript", level: "Medium", timeLimit: 25, text: "typeof null kya deta hai?",
    options: ["null", "object", "undefined", "string"],
    correct: 1, explanation: "Ye JavaScript ka purana bug hai. typeof null 'object' deta hai." },
  { topic: "Java", level: "Hard", timeLimit: 30, text: "HashMap mein bade bucket ke liye Java 8+ kya karta hai?",
    options: ["Linked list ko tree mein badalta hai", "Hamesha list hi rakhta hai", "Error deta hai", "Sirf null keys ke liye"],
    correct: 0, explanation: "Collisions zyada hone par bucket balanced tree mein badal jaata hai, lookup O(log n) rehta hai." },
  { topic: "React", level: "Hard", timeLimit: 30, text: "useEffect ka dependency array khaali [] ho to?",
    options: ["Har render par chalega", "Sirf mount par chalega", "Kabhi nahi chalega", "Unmount par chalega"],
    correct: 1, explanation: "Khaali array ka matlab effect sirf component mount hone par ek baar chalega." },
  { topic: "Database", level: "Advanced", timeLimit: 40, text: "Index kab sabse zyada help karta hai?",
    options: ["Write-heavy table par hamesha", "Read-heavy filters aur joins par", "Sirf primary key par", "Kabhi nahi"],
    correct: 1, explanation: "Index reads ko tez karta hai, lekin insert/update thode slow kar sakta hai." },
  { topic: "Algorithms", level: "Advanced", timeLimit: 40, text: "Kis sorting algorithm ki average complexity O(n log n) hai?",
    options: ["Bubble sort", "Merge sort", "Linear search", "Binary search"],
    correct: 1, explanation: "Merge sort ki average aur worst case complexity O(n log n) hoti hai." },
];

const MULT = { Easy: 1, Medium: 1.5, Hard: 2, Advanced: 3 };
const BASE_POINTS = 10;
const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms));

// code -> { hostAnswers: [], rivalAnswers: null }
const games = new Map();

function getGame(code) {
  if (!games.has(code)) games.set(code, { hostAnswers: [], rivalAnswers: null });
  return games.get(code);
}

export async function getQuestions(code) {
  await wait();
  // Correct answer aur explanation client ko nahi bheje jaate
  return QUESTIONS.map((q, i) => ({
    position: i + 1,
    topic: q.topic,
    level: q.level,
    text: q.text,
    options: q.options,
    timeLimit: q.timeLimit,
  }));
}

export async function submitAnswer(code, position, selectedOption) {
  await wait(80);
  const g = getGame(code);
  g.hostAnswers[position - 1] = selectedOption; // null = skip ya time out
  const answered = g.hostAnswers.filter((a) => a !== undefined).length;
  return { finished: answered === QUESTIONS.length };
}

function ensureRival(g) {
  if (g.rivalAnswers) return;
  // Rival lagbhag 60% sahi jawab deta hai
  g.rivalAnswers = QUESTIONS.map((q) =>
    Math.random() < 0.6 ? q.correct : (q.correct + 1 + Math.floor(Math.random() * 3)) % 4
  );
}

export async function getReview(code) {
  await wait();
  const g = getGame(code);
  ensureRival(g);

  let you = 0;
  let rival = 0;

  const questions = QUESTIONS.map((q, i) => {
    const yourAnswer = g.hostAnswers[i] ?? null;
    const rivalAnswer = g.rivalAnswers[i];
    const pts = BASE_POINTS * MULT[q.level];
    if (yourAnswer === q.correct) you += pts;
    if (rivalAnswer === q.correct) rival += pts;
    return {
      position: i + 1,
      topic: q.topic,
      text: q.text,
      options: q.options,
      yourAnswer,
      correctAnswer: q.correct,
      isCorrect: yourAnswer === q.correct,
      explanation: q.explanation,
    };
  });

  return {
    result: {
      youName: "Tum",
      rivalName: "Rival",
      you,
      rival,
      youWon: you > rival,
      margin: Math.abs(you - rival),
    },
    questions,
  };
}