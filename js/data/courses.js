/**
 * BYUI Pre-Med Course Catalog (40 courses preserved from V4.1)
 *
 * Integrity note:
 * - Course numbers, titles, credits, and MCAT tags mirror the existing V4.1 dataset.
 *   Always verify official requirements against the current BYU-Idaho catalog.
 * - `illustrativeWorkload` is a rough default placeholder used ONLY in the Semester
 *   Planner when approved student review data does not yet exist. It is NOT derived
 *   from historical university records or student surveys.
 * - `recommendedPrep` is intentionally `null` until evidence-based sequencing
 *   analysis is authorized and reviewed by academic advisors.
 */

export const SUBJECTS = Object.freeze({
  BIO:  { key: 'BIO',  name: 'Biology',              short: 'Biology',           desc: 'Cell biology, anatomy, physiology, microbiology & more' },
  CHEM: { key: 'CHEM', name: 'Chemistry',            short: 'Chemistry',         desc: 'General, organic & biochemistry' },
  PH:   { key: 'PH',   name: 'Physics',              short: 'Physics',           desc: 'Mechanics, electricity, magnetism, optics & waves' },
  MATH: { key: 'MATH', name: 'Math & Statistics',    short: 'Math & Stats',      desc: 'Calculus & biostatistics' },
  SOC:  { key: 'SOC',  name: 'Behavioral & Social',  short: 'Behavioral & Social', desc: 'Psychology, sociology & healthcare context' },
});

const RAW_COURSES = [
  // Biology (22)
  ['BIO 180',  'Introduction to Biology I',        'BIO', 3, 'Core',           3, 'lecture'],
  ['BIO 180L', 'Introduction to Biology I Lab',    'BIO', 1, 'Helpful',        2, 'lab'],
  ['BIO 181',  'Introduction to Biology II',       'BIO', 3, 'Core',           4, 'lecture'],
  ['BIO 181L', 'Introduction to Biology II Lab',   'BIO', 1, 'Helpful',        2, 'lab'],
  ['BIO 199',  'Biology Orientation',              'BIO', 1, 'Not Tested',     1, 'lecture'],
  ['BIO 221',  'General Microbiology',             'BIO', 3, 'Helpful',        5, 'lecture'],
  ['BIO 240',  'Neurobiology',                     'BIO', 4, 'Helpful',        6, 'lecture'],
  ['BIO 321',  'Biology of Microorganisms',        'BIO', 4, 'Helpful',        7, 'combined'],
  ['BIO 375',  'Genetics & Molecular Biology',     'BIO', 3, 'Core',           7, 'lecture'],
  ['BIO 378',  'Cell and Molecular Biology',       'BIO', 3, 'Core',           7, 'lecture'],
  ['BIO 380',  'Histology with Lab',               'BIO', 4, 'Low Connection', 7, 'combined'],
  ['BIO 381',  'Pathophysiology',                  'BIO', 3, 'Helpful',        6, 'lecture'],
  ['BIO 383',  'Human Embryology',                 'BIO', 3, 'Low Connection', 5, 'lecture'],
  ['BIO 385',  'Principles of Biochemistry',       'BIO', 4, 'Core',           8, 'lecture'],
  ['BIO 410',  'Immunology',                       'BIO', 3, 'Helpful',        6, 'lecture'],
  ['BIO 411',  'Medical Microbiology',             'BIO', 4, 'Low Connection', 8, 'combined'],
  ['BIO 412',  'Virology',                         'BIO', 3, 'Low Connection', 6, 'lecture'],
  ['BIO 430',  'Principles of Pharmacology',       'BIO', 3, 'Low Connection', 7, 'lecture'],
  ['BIO 480',  'Human Anatomy with Lab',           'BIO', 4, 'Helpful',        10, 'combined'],
  ['BIO 481',  'Principles of Physiology',         'BIO', 5, 'Helpful',        10, 'combined'],
  ['BIO 482',  'Head and Neck Anatomy',            'BIO', 2, 'Not Tested',     5, 'lecture'],
  ['BIO 490',  'Advanced Neuroscience',            'BIO', 4, 'Not Tested',     8, 'lecture'],

  // Chemistry (10)
  ['CHEM 105',  'General Chemistry I',             'CHEM', 3, 'Core',           5, 'lecture'],
  ['CHEM 105L', 'General Chemistry Lab I',         'CHEM', 1, 'Helpful',        3, 'lab'],
  ['CHEM 106',  'General Chemistry II',            'CHEM', 3, 'Core',           6, 'lecture'],
  ['CHEM 106L', 'General Chemistry Lab II',        'CHEM', 1, 'Helpful',        3, 'lab'],
  ['CHEM 351',  'Organic Chemistry I',             'CHEM', 3, 'Core',           8, 'lecture'],
  ['CHEM 351L', 'Organic Chemistry Lab I',         'CHEM', 1, 'Helpful',        4, 'lab'],
  ['CHEM 352',  'Organic Chemistry II',            'CHEM', 3, 'Helpful',        8, 'lecture'],
  ['CHEM 352L', 'Organic Chemistry Lab II',        'CHEM', 1, 'Helpful',        4, 'lab'],
  ['CHEM 481',  'Biochemistry I',                  'CHEM', 3, 'Core',           8, 'lecture'],
  ['CHEM 482',  'Biochemistry II',                 'CHEM', 3, 'Low Connection', 7, 'lecture'],

  // Physics (2)
  ['PH 105', 'Intro Applied Physics I',            'PH', 4, 'Core', 7, 'combined'],
  ['PH 106', 'Intro Applied Physics II',           'PH', 4, 'Core', 8, 'combined'],

  // Math & Statistics (2)
  ['MATH 112X', 'Calculus I',                      'MATH', 4, 'Not Tested',     7, 'lecture'],
  ['MATH 221B', 'Biostatistics',                   'MATH', 3, 'Low Connection', 5, 'lecture'],

  // Behavioral & Social Sciences (4)
  ['PSYCH 111', 'General Psychology',              'SOC', 3, 'Core',           4, 'lecture'],
  ['SOC 111',   'Introduction to Sociology',       'SOC', 3, 'Core',           4, 'lecture'],
  ['PSYCH 342', 'Abnormal Psychology',             'SOC', 3, 'Low Connection', 4, 'lecture'],
  ['HCA 280',   'Healthcare Law and Ethics',       'SOC', 2, 'Not Tested',     3, 'lecture'],
];

/**
 * Rich, structured course profiles.
 * BIO 180 is the reference template for future course profiles.
 */
const COURSE_PROFILES = {
  'BIO 180': {
    isReferenceTemplate: true,
    overview:
      'BIO 180 introduces the chemistry of life and the molecular processes that keep cells functioning. Expect to connect chemical principles with biomolecules, cell structure, metabolism, membrane transport, signaling, and cell division. Although it is an introductory three-credit course, the pace and exam density can feel substantial during a first college science semester.',
    officialPrereqs: 'None listed in the supplied course catalog. Consider taking BIO 180L alongside it.',
    offered: 'Verify current term offerings',
    examStructure:
      'Five unit exams plus a comprehensive final exam. Questions emphasize applying molecular and cellular mechanisms rather than recalling isolated terms.',
    units: [
      {
        num: 1,
        title: 'Inorganic Chemistry',
        summary: 'Atoms, electrons, chemical bonds, water properties, solutions, acids, bases, and buffers.',
      },
      {
        num: 2,
        title: 'Organic Chemistry & Biomolecules',
        summary: 'Isomers, functional groups, carbohydrates, lipids, nucleic acids, and proteins.',
      },
      {
        num: 3,
        title: 'Cell Structure',
        summary: 'Biological membranes, organelles, cytoskeleton, prokaryotes, and viruses.',
      },
      {
        num: 4,
        title: 'Cellular Metabolism',
        summary: 'Free energy, enzymes, glycolysis, fermentation, citric acid cycle, oxidative phosphorylation, and photosynthesis.',
      },
      {
        num: 5,
        title: 'Cell Processes',
        summary: 'Diffusion, osmosis, membrane transport, cell signaling, mitosis, and cell-cycle regulation.',
      },
    ],
    grading: [
      { label: 'Exams (5 unit + final)', pct: 74, note: 'Primary driver of course grade' },
      { label: 'Quizzes', pct: 18, note: 'Frequent check-ins on unit concepts' },
      { label: 'Other assignments', pct: 8, note: 'Homework and preparation activities' },
    ],
    gradingNote:
      'Approximate distribution based on the supplied syllabus. Exact weights vary by instructor and semester — check your section syllabus.',
    resources: [
      {
        title: 'BIO 180 Course Workbook (PDF)',
        url: 'https://www.dropbox.com/scl/fi/urwx2mb6pm04bgev7yooh/BIO-180-Workbook-v2.pdf?rlkey=i5r6fd7n7rw3nwjrht0n7qefv&e=1&dl=0',
        type: 'Workbook',
        description: 'Structured practice problems and concept guides aligned with the course.',
      },
      {
        title: 'BIO 180 Lecture Videos (Spreadsheet)',
        url: 'https://docs.google.com/spreadsheets/d/1ztWQyAK4GLOIoZXYvHWXn6k_zvDbm8eWZ1jyBUHzAmE/edit',
        type: 'Video Index',
        description: 'Organized index of recorded lecture explanations for review.',
      },
      {
        title: 'Canvas Teaching Sheets & Solutions',
        url: null,
        type: 'In Canvas',
        description: 'Provided inside your course section; strong source of structured practice before unit exams.',
      },
      {
        title: 'Optional Instructor-Led "After Parties" & Tutoring',
        url: null,
        type: 'On Campus',
        description: 'Extra review sessions in a relaxed setting to ask questions, plus campus tutoring and practice exams.',
      },
    ],
    planningAdvice:
      'For a first semester, consider pairing BIO 180 and BIO 180L with the math needed for chemistry, plus lighter general education or religion courses. If you are eligible for chemistry and comfortable with the workload, consider introductory chemistry and its lab instead of math. Always verify prerequisites and discuss your specific schedule with an academic advisor.',
    planningAdviceSource: 'Student perspective (not yet validated with historical outcome data).',
  },
};

/**
 * Optional, non-official lab/lecture pairings used strictly for helpful
 * planner hints (never presented as university registration blocks).
 */
export const LECTURE_LAB_PAIRS = Object.freeze({
  'BIO 180': 'BIO 180L',
  'BIO 180L': 'BIO 180',
  'BIO 181': 'BIO 181L',
  'BIO 181L': 'BIO 181',
  'CHEM 105': 'CHEM 105L',
  'CHEM 105L': 'CHEM 105',
  'CHEM 106': 'CHEM 106L',
  'CHEM 106L': 'CHEM 106',
  'CHEM 351': 'CHEM 351L',
  'CHEM 351L': 'CHEM 351',
  'CHEM 352': 'CHEM 352L',
  'CHEM 352L': 'CHEM 352',
});

export const COURSES = RAW_COURSES.map(([id, title, subject, credits, mcat, illustrativeWorkload, format]) => {
  const profile = COURSE_PROFILES[id] || null;
  return {
    id,
    title,
    subject,
    credits,
    mcat,
    format, // 'lecture' | 'lab' | 'combined'
    isScience: ['BIO', 'CHEM', 'PH'].includes(subject),
    illustrativeWorkload, // Placeholder only — clearly labeled in UI
    offered: profile?.offered || 'Verify current catalog',
    officialPrereqs: profile?.officialPrereqs || 'Verify official prerequisites in the current BYU-Idaho catalog.',
    recommendedPrep: null, // Populated only after approved historical analysis & advisor review
    overview: profile?.overview || null,
    profile,
  };
});

export const COURSE_MAP = Object.freeze(Object.fromEntries(COURSES.map((c) => [c.id, c])));

export function getCourse(id) {
  return COURSE_MAP[id] || null;
}

export function getMcatClass(mcat) {
  return String(mcat || 'Not Tested').toLowerCase().replace(/\s+/g, '-');
}

export function getRelatedCourses(course, limit = 4) {
  if (!course) return [];
  const sameSubject = COURSES.filter((c) => c.subject === course.subject && c.id !== course.id);
  const pairId = LECTURE_LAB_PAIRS[course.id];
  const prioritized = [];
  if (pairId && COURSE_MAP[pairId]) prioritized.push(COURSE_MAP[pairId]);
  for (const c of sameSubject) {
    if (!prioritized.some((p) => p.id === c.id)) prioritized.push(c);
    if (prioritized.length >= limit) break;
  }
  return prioritized.slice(0, limit);
}
