/**
 * Illustrative Academic Pathway templates.
 *
 * These are student-oriented starting examples for discussion with an advisor —
 * NOT officially approved BYU-Idaho degree plans and NOT derived from historical
 * university records.
 */

export const PATHWAYS = [
  {
    id: 'two-semesters',
    name: 'Two Semesters per Year',
    subtitle: 'Traditional Fall / Winter rhythm with space for GE and religion courses',
    audience: 'Students attending two full semesters each academic year who want to build foundations steadily.',
    note: 'Leaves breathing room between heavier science terms and gives time to settle into college study habits before layering upper-division sciences.',
    terms: [
      {
        label: 'Year 1 · Semester 1',
        focus: 'Biology foundation + math prep',
        courses: ['BIO 180', 'BIO 180L'],
        others: [
          { name: 'Appropriate Math (for Chem readiness)', credits: 3, workload: 5 },
          { name: 'General Education / Religion', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Year 1 · Semester 2',
        focus: 'General Chemistry start',
        courses: ['CHEM 105', 'CHEM 105L', 'PSYCH 111'],
        others: [
          { name: 'General Education / Religion', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Year 2 · Semester 1',
        focus: 'Continue Chem + Bio II',
        courses: ['CHEM 106', 'CHEM 106L', 'BIO 181', 'BIO 181L'],
        others: [
          { name: 'General Education / Religion', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Year 2 · Semester 2',
        focus: 'Organic Chemistry I + Stats',
        courses: ['CHEM 351', 'CHEM 351L', 'MATH 221B', 'SOC 111'],
        others: [
          { name: 'Religion / Elective', credits: 2, workload: 2 },
        ],
      },
    ],
  },
  {
    id: 'three-terms',
    name: 'Year-Round (Three Terms)',
    subtitle: 'Spread demanding science courses across three terms per year',
    audience: 'Students attending Fall, Winter, and Spring terms on BYU-Idaho’s track system.',
    note: 'Distributing science courses across three terms helps avoid stacking too many heavy labs late in your degree.',
    terms: [
      {
        label: 'Term 1',
        focus: 'Biology I + Math prep',
        courses: ['BIO 180', 'BIO 180L'],
        others: [
          { name: 'Math (if needed for Chemistry)', credits: 3, workload: 5 },
          { name: 'GE / Religion', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Term 2',
        focus: 'General Chemistry I',
        courses: ['CHEM 105', 'CHEM 105L', 'PSYCH 111'],
        others: [
          { name: 'GE / Religion', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Term 3',
        focus: 'General Chemistry II + Bio II',
        courses: ['CHEM 106', 'CHEM 106L', 'BIO 181', 'BIO 181L'],
        others: [
          { name: 'Religion / Elective', credits: 2, workload: 2 },
        ],
      },
      {
        label: 'Term 4',
        focus: 'Organic Chemistry I + Physics I',
        courses: ['CHEM 351', 'CHEM 351L', 'SOC 111'],
        others: [
          { name: 'GE / Religion', credits: 4, workload: 3 },
        ],
      },
    ],
  },
  {
    id: 'first-semester-freshman',
    name: 'First-Semester Freshman',
    subtitle: 'A sustainable landing pad while adjusting to college life',
    audience: 'Incoming freshmen who want a strong start without overloading their very first term.',
    note: 'Pair one core science course and its lab with lighter requirements so you can learn effective exam prep habits early.',
    terms: [
      {
        label: 'Semester 1',
        focus: 'Build study systems early',
        courses: ['BIO 180', 'BIO 180L', 'BIO 199'],
        others: [
          { name: 'College Algebra / Pre-Calc (if needed)', credits: 3, workload: 5 },
          { name: 'Religion / First-Year GE', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Semester 2',
        focus: 'Add Chemistry when eligible',
        courses: ['CHEM 105', 'CHEM 105L', 'PSYCH 111'],
        others: [
          { name: 'Writing / GE Requirement', credits: 3, workload: 3 },
          { name: 'Religion Course', credits: 2, workload: 2 },
        ],
      },
    ],
  },
  {
    id: 'chem-ready',
    name: 'Chemistry-Ready Start',
    subtitle: 'For students already meeting placement requirements for General Chemistry',
    audience: 'Students with strong high school math/science preparation ready to begin CHEM 105 immediately.',
    note: 'Taking BIO 180 + CHEM 105 together is possible for prepared students, but discuss lab intensity and outside commitments with an advisor first.',
    terms: [
      {
        label: 'Semester 1',
        focus: 'General Chem I + Math/Bio choice',
        courses: ['CHEM 105', 'CHEM 105L', 'BIO 180', 'BIO 180L'],
        others: [
          { name: 'Lighter Religion / GE', credits: 2, workload: 2 },
        ],
      },
      {
        label: 'Semester 2',
        focus: 'General Chem II + Bio II',
        courses: ['CHEM 106', 'CHEM 106L', 'BIO 181', 'BIO 181L'],
        others: [
          { name: 'Lighter GE / Elective', credits: 3, workload: 3 },
        ],
      },
      {
        label: 'Semester 3',
        focus: 'Organic Chem I + Stats',
        courses: ['CHEM 351', 'CHEM 351L', 'MATH 221B'],
        others: [
          { name: 'GE / Religion', credits: 4, workload: 3 },
        ],
      },
    ],
  },
  {
    id: 'transfer',
    name: 'Transfer Student Template',
    subtitle: 'Sample starting skeleton for students arriving with foundational credits',
    audience: 'Students transferring with introductory biology, general chemistry, or general education coursework already completed.',
    note: 'Always confirm course equivalencies with BYU-Idaho admissions and advising before scheduling upper-division sciences.',
    terms: [
      {
        label: 'First Term at BYU-Idaho',
        focus: 'Bridge into upper-division pace',
        courses: ['BIO 375', 'MATH 221B'],
        others: [
          { name: 'Transfer/GE or Religion Requirement', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Second Term',
        focus: 'Biochemistry + Physics pacing',
        courses: ['CHEM 481', 'PH 105'],
        others: [
          { name: 'Major / Religion Elective', credits: 4, workload: 3 },
        ],
      },
      {
        label: 'Third Term',
        focus: 'Complete Physics + targeted Bio',
        courses: ['PH 106', 'BIO 378'],
        others: [
          { name: 'Major / Religion Elective', credits: 4, workload: 3 },
        ],
      },
    ],
  },
];
