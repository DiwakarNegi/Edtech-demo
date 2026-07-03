// NCERT syllabus data for the prototype.
// Chapter lists follow the NCERT textbooks (new-generation books for Class 6,
// rationalised editions for Classes 7-10). Lesson counts are mock values that
// stand in for the AI-tutor lesson units planned per chapter.

export const SUBJECTS = [
  "Mathematics",
  "Science",
  "English",
  "Social Science",
] as const;
export type Subject = (typeof SUBJECTS)[number];

export const CLASSES = [6, 7, 8, 9, 10] as const;
export type ClassLevel = (typeof CLASSES)[number];

export interface Chapter {
  number: number;
  title: string;
  /** AI-tutor lesson units planned for this chapter (mock). */
  lessons: number;
}

export interface Book {
  book: string;
  chapters: Chapter[];
}

const RAW: Record<ClassLevel, Record<Subject, { book: string; chapters: string[] }>> = {
  6: {
    Mathematics: {
      book: "Ganita Prakash",
      chapters: [
        "Patterns in Mathematics",
        "Lines and Angles",
        "Number Play",
        "Data Handling and Presentation",
        "Prime Time",
        "Perimeter and Area",
        "Fractions",
        "Playing with Constructions",
        "Symmetry",
        "The Other Side of Zero",
      ],
    },
    Science: {
      book: "Curiosity",
      chapters: [
        "The Wonderful World of Science",
        "Diversity in the Living World",
        "Mindful Eating: A Path to a Healthy Body",
        "Exploring Magnets",
        "Measurement of Length and Motion",
        "Materials Around Us",
        "Temperature and its Measurement",
        "A Journey through States of Water",
        "Methods of Separation in Everyday Life",
        "Living Creatures: Exploring their Characteristics",
        "Nature's Treasures",
        "Beyond Earth",
      ],
    },
    English: {
      book: "Honeysuckle",
      chapters: [
        "Who Did Patrick's Homework?",
        "How the Dog Found Himself a New Master!",
        "Taro's Reward",
        "An Indian-American Woman in Space",
        "A Different Kind of School",
        "Who I Am",
        "Fair Play",
        "The Banyan Tree",
      ],
    },
    "Social Science": {
      book: "Exploring Society: India and Beyond",
      chapters: [
        "Locating Places on the Earth",
        "Oceans and Continents",
        "Landforms and Life",
        "Timeline and Sources of History",
        "India, That Is Bharat",
        "The Beginnings of Indian Civilisation",
        "India's Cultural Roots",
        "Unity in Diversity",
        "Family and Community",
        "Grassroots Democracy",
      ],
    },
  },
  7: {
    Mathematics: {
      book: "Mathematics",
      chapters: [
        "Integers",
        "Fractions and Decimals",
        "Data Handling",
        "Simple Equations",
        "Lines and Angles",
        "The Triangle and its Properties",
        "Comparing Quantities",
        "Rational Numbers",
        "Perimeter and Area",
        "Algebraic Expressions",
        "Exponents and Powers",
        "Symmetry",
        "Visualising Solid Shapes",
      ],
    },
    Science: {
      book: "Science",
      chapters: [
        "Nutrition in Plants",
        "Nutrition in Animals",
        "Heat",
        "Acids, Bases and Salts",
        "Physical and Chemical Changes",
        "Respiration in Organisms",
        "Transportation in Animals and Plants",
        "Reproduction in Plants",
        "Motion and Time",
        "Electric Current and its Effects",
        "Light",
        "Forests: Our Lifeline",
        "Wastewater Story",
      ],
    },
    English: {
      book: "Honeycomb",
      chapters: [
        "Three Questions",
        "A Gift of Chappals",
        "Gopal and the Hilsa-Fish",
        "The Ashes That Made Trees Bloom",
        "Quality",
        "Expert Detectives",
        "The Invention of Vita-Wonk",
        "A Bicycle in Good Repair",
        "The Story of Cricket",
      ],
    },
    "Social Science": {
      book: "Social Science set",
      chapters: [
        "Tracing Changes Through a Thousand Years",
        "New Kings and Kingdoms",
        "The Delhi Sultans",
        "The Mughal Empire",
        "Environment",
        "Inside Our Earth",
        "Our Changing Earth",
        "On Equality",
        "Role of the Government in Health",
        "How the State Government Works",
      ],
    },
  },
  8: {
    Mathematics: {
      book: "Mathematics",
      chapters: [
        "Rational Numbers",
        "Linear Equations in One Variable",
        "Understanding Quadrilaterals",
        "Data Handling",
        "Squares and Square Roots",
        "Cubes and Cube Roots",
        "Comparing Quantities",
        "Algebraic Expressions and Identities",
        "Mensuration",
        "Exponents and Powers",
        "Direct and Inverse Proportions",
        "Factorisation",
        "Introduction to Graphs",
      ],
    },
    Science: {
      book: "Science",
      chapters: [
        "Crop Production and Management",
        "Microorganisms: Friend and Foe",
        "Coal and Petroleum",
        "Combustion and Flame",
        "Conservation of Plants and Animals",
        "Reproduction in Animals",
        "Reaching the Age of Adolescence",
        "Force and Pressure",
        "Friction",
        "Sound",
        "Chemical Effects of Electric Current",
        "Some Natural Phenomena",
        "Light",
      ],
    },
    English: {
      book: "Honeydew",
      chapters: [
        "The Best Christmas Present in the World",
        "The Tsunami",
        "Glimpses of the Past",
        "Bepin Choudhury's Lapse of Memory",
        "The Summit Within",
        "This is Jody's Fawn",
        "A Visit to Cambridge",
        "A Short Monsoon Diary",
      ],
    },
    "Social Science": {
      book: "Social Science set",
      chapters: [
        "How, When and Where",
        "From Trade to Territory",
        "Ruling the Countryside",
        "When People Rebel: 1857 and After",
        "The Making of the National Movement",
        "Resources",
        "Agriculture",
        "Industries",
        "The Indian Constitution",
        "Parliament and the Making of Laws",
      ],
    },
  },
  9: {
    Mathematics: {
      book: "Mathematics",
      chapters: [
        "Number Systems",
        "Polynomials",
        "Coordinate Geometry",
        "Linear Equations in Two Variables",
        "Introduction to Euclid's Geometry",
        "Lines and Angles",
        "Triangles",
        "Quadrilaterals",
        "Circles",
        "Heron's Formula",
        "Surface Areas and Volumes",
        "Statistics",
      ],
    },
    Science: {
      book: "Science",
      chapters: [
        "Matter in Our Surroundings",
        "Is Matter Around Us Pure?",
        "Atoms and Molecules",
        "Structure of the Atom",
        "The Fundamental Unit of Life",
        "Tissues",
        "Motion",
        "Force and Laws of Motion",
        "Gravitation",
        "Work and Energy",
        "Sound",
        "Improvement in Food Resources",
      ],
    },
    English: {
      book: "Beehive",
      chapters: [
        "The Fun They Had",
        "The Sound of Music",
        "The Little Girl",
        "A Truly Beautiful Mind",
        "The Snake and the Mirror",
        "My Childhood",
        "Reach for the Top",
        "Kathmandu",
        "If I Were You",
      ],
    },
    "Social Science": {
      book: "Social Science set",
      chapters: [
        "The French Revolution",
        "Socialism in Europe and the Russian Revolution",
        "Nazism and the Rise of Hitler",
        "India: Size and Location",
        "Physical Features of India",
        "Climate",
        "Population",
        "What is Democracy? Why Democracy?",
        "Electoral Politics",
        "The Story of Village Palampur",
        "Poverty as a Challenge",
        "Food Security in India",
      ],
    },
  },
  10: {
    Mathematics: {
      book: "Mathematics",
      chapters: [
        "Real Numbers",
        "Polynomials",
        "Pair of Linear Equations in Two Variables",
        "Quadratic Equations",
        "Arithmetic Progressions",
        "Triangles",
        "Coordinate Geometry",
        "Introduction to Trigonometry",
        "Some Applications of Trigonometry",
        "Circles",
        "Areas Related to Circles",
        "Surface Areas and Volumes",
        "Statistics",
        "Probability",
      ],
    },
    Science: {
      book: "Science",
      chapters: [
        "Chemical Reactions and Equations",
        "Acids, Bases and Salts",
        "Metals and Non-metals",
        "Carbon and its Compounds",
        "Life Processes",
        "Control and Coordination",
        "How do Organisms Reproduce?",
        "Heredity",
        "Light: Reflection and Refraction",
        "The Human Eye and the Colourful World",
        "Electricity",
        "Magnetic Effects of Electric Current",
        "Our Environment",
      ],
    },
    English: {
      book: "First Flight",
      chapters: [
        "A Letter to God",
        "Nelson Mandela: Long Walk to Freedom",
        "Two Stories about Flying",
        "From the Diary of Anne Frank",
        "Glimpses of India",
        "Mijbil the Otter",
        "Madam Rides the Bus",
        "The Sermon at Benares",
        "The Proposal",
      ],
    },
    "Social Science": {
      book: "Social Science set",
      chapters: [
        "The Rise of Nationalism in Europe",
        "Nationalism in India",
        "The Making of a Global World",
        "Print Culture and the Modern World",
        "Resources and Development",
        "Water Resources",
        "Agriculture",
        "Power Sharing",
        "Federalism",
        "Political Parties",
        "Development",
        "Money and Credit",
      ],
    },
  },
};

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export const NCERT: Record<ClassLevel, Record<Subject, Book>> = Object.fromEntries(
  CLASSES.map((cls) => [
    cls,
    Object.fromEntries(
      SUBJECTS.map((subject) => {
        const src = RAW[cls][subject];
        return [
          subject,
          {
            book: src.book,
            chapters: src.chapters.map((title, i) => ({
              number: i + 1,
              title,
              lessons: 3 + (hashString(title) % 4),
            })),
          },
        ];
      })
    ) as Record<Subject, Book>,
  ])
) as Record<ClassLevel, Record<Subject, Book>>;

export function chaptersFor(cls: ClassLevel, subject: Subject): Chapter[] {
  return NCERT[cls][subject].chapters;
}

export function bookFor(cls: ClassLevel, subject: Subject): string {
  return NCERT[cls][subject].book;
}

/** Total chapters across all subjects for a class. */
export function totalChapters(cls: ClassLevel): number {
  return SUBJECTS.reduce((sum, s) => sum + NCERT[cls][s].chapters.length, 0);
}

/** Total AI-tutor lesson units across a subject's chapters. */
export function totalLessons(cls: ClassLevel, subject: Subject): number {
  return NCERT[cls][subject].chapters.reduce((sum, ch) => sum + ch.lessons, 0);
}
