export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  tips?: string;
  difficulty?: string;
  words?: string;
}

export const lessons: Lesson[] = [
  {
    id: "home-row",
    title: "Home Row",
    description: "Master the home row keys: A S D F and J K L ;",
    tips: "Place your fingers on the middle row. Use the bumps on F and J to find your position without looking. Keep your wrists slightly elevated.",
    difficulty: "beginner",
    content: "asdf jkl; asdfjkl;",
    words:
      "sad dad fad lad ask all lass fall flask salad lads flak asks alas salsa",
  },
  {
    id: "index-reaches-gh",
    title: "Index Reaches (G and H)",
    description: "Master the inner reaches of the home row.",
    tips: "Reach your left index finger to G and your right index finger to H. Always snap back to F and J immediately after.",
    difficulty: "beginner",
    content: "fgf jhj fgfjhj asdfg hjkl;",
    words:
      "had gas hash lag sag glad flag flask gaff half dash gala lags shall flash",
  },
  {
    id: "top-row-ei",
    title: "Top Row (E and I)",
    description: "Using your middle fingers to reach the top row.",
    tips: "Your left middle finger moves from D to E. Your right middle finger moves from K to I. Keep other fingers anchored.",
    difficulty: "beginner",
    content: "ded kik ded kik edik edik",
    words:
      "did die fed fig kid side dish fish deal file jade heal deaf desk else field slide idea hide lake sale fail life like",
  },
  {
    id: "top-row-ru",
    title: "Top Row (R and U)",
    description: "Using index fingers for the upper reaches.",
    tips: "Left index reaches from F to R. Right index reaches from J to U.",
    difficulty: "beginner",
    content: "frf juj frf juj rfju rfju",
    words:
      "rug red rid fur fire user sure rude surge guard urges redder freer rarer rule read raise girl huge fluid guide sugar rural",
  },
  {
    id: "top-row-qw-op",
    title: "Top Row (Q W and O P)",
    description: "Using ring and pinky fingers for the top row.",
    tips: "Left ring to W, pinky to Q. Right ring to O, pinky to P. These fingers are weaker, so keep your touch light.",
    difficulty: "beginner",
    content: "sws aqa lol ;p; sws aqa lol ;p;",
    words:
      "was door pool power go loose world paper proud squad guard judge please would should people purple proper popular liquid squid equip require powerful paragraph whose follow offer",
  },
  {
    id: "top-row-ty",
    title: "Top Row (T and Y)",
    description: "The long index reaches for T and Y.",
    tips: "Left index reaches up and right for T. Right index reaches up and left for Y. Stretch without moving your whole hand.",
    difficulty: "beginner",
    content: "ftf jyj ftf jyj tfjy tfjy",
    words:
      "they that type your toy tray year study truth yesterday judge power quiet quote proud other their there those thought through quality quarter yellow youth author theory dirty story early already really",
  },
  {
    id: "bottom-row-vm-bc",
    title: "Bottom Row (V M N B C)",
    description: "Reaching down with index and middle fingers.",
    tips: "F to V and B. J to M and N. D to C. Try not to rest your palms on the desk while reaching down.",
    difficulty: "beginner",
    content: "fvf fbf jmj jnj dcd vbmnc",
    words:
      "cave bob mind neck back come move much bean vanish cabin beacon common manage mention because become machine combine number member remember morning evening camera banana umbrella vacuum",
  },
  {
    id: "bottom-row-xz-comma",
    title: "Bottom Row (X Z , .)",
    description:
      "The most difficult reaches: ring, middle, and pinky fingers.",
    tips: "S to X, A to Z. K to comma, L to period. Precision is more important than speed here.",
    difficulty: "intermediate",
    content: "sxs aza k,k l.l xz,.",
    words:
      "extra zero zone box axial vex mix max zap zoom sax tax next exit wax fox lazy hazard puzzle fizz jazz exam oxygen anxious maximize breeze dizzy frozen hazel zebra",
  },
  {
    id: "shift-keys",
    title: "Shift Keys",
    description: "Practice uppercase letters using the opposite Shift key.",
    tips: "If the letter is on the right hand, use the left Shift. If on the left hand, use the right Shift.",
    difficulty: "intermediate",
    content: "The Quick Brown Fox Jumps Over A Lazy Dog",
    words: "The Quick Brown Fox Jumps Over A Lazy Dog",
  },
  {
    id: "comprehensive-basics",
    title: "Basic Sentence",
    description: "Combining all lowercase letters in a pangram.",
    tips: "Keep a steady rhythm. It is better to type slowly and steadily than to type fast and pause.",
    difficulty: "intermediate",
    content: "the quick brown fox jumps over a lazy dog",
    words: "the quick brown fox jumps over a lazy dog",
  },
];

export function getLessonById(id: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === id);
}

export function getLessonsByDifficulty(
  difficulty: Lesson["difficulty"],
): Lesson[] {
  return lessons.filter((lesson) => lesson.difficulty === difficulty);
}
