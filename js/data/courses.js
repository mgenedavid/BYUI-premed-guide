/**
 * BYUI Pre-Med Course Catalog (56 courses — 2027-2028 BYU-Idaho Academic Catalog)
 *
 * Integrity note:
 * - Course codes, titles, credits, formats, and official prerequisites reflect the
 *   2027-2028 BYU-Idaho Academic Catalog updates supplied by the project team.
 *   (MATH 119 is intentionally omitted from the catalog list.)
 *   Always verify official requirements against the live university catalog.
 * - `illustrativeWorkload` is a rough default placeholder used ONLY in the Semester
 *   Planner when approved student review data does not yet exist. It is NOT derived
 *   from historical university records or student surveys.
 * - `recommendedPrep` is intentionally `null` until evidence-based sequencing
 *   analysis is authorized and reviewed by academic advisors.
 */

export const SUBJECTS = Object.freeze({
  BIO:  { key: 'BIO',  name: 'Biology',                  short: 'Biology',             desc: 'Cell biology, anatomy, physiology, microbiology & labs' },
  CHEM: { key: 'CHEM', name: 'Chemistry',                short: 'Chemistry',           desc: 'General, organic & biochemistry with labs' },
  PH:   { key: 'PH',   name: 'Physics',                  short: 'Physics',             desc: 'Mechanics, electricity, magnetism, optics & waves' },
  MATH: { key: 'MATH', name: 'Math & Statistics',        short: 'Math & Stats',        desc: 'Algebra, calculus & introductory statistics' },
  SOC:  { key: 'SOC',  name: 'Behavioral & Health',      short: 'Behavioral & Health', desc: 'Psychology, sociology, public health & healthcare context' },
  ENG:  { key: 'ENG',  name: 'Writing & Communication',  short: 'Writing & Comm',      desc: 'Academic writing, research & interpersonal communication' },
});

/**
 * Maps legacy / former course codes to their 2027-2028 catalog equivalents
 * for search discoverability and backward-compatible URL / plan lookups.
 */
export const LEGACY_COURSE_MAP = Object.freeze({
  'BIO 240': 'BIO 340',
  'BIO 375': 'BIO 275',
  'BIO 378': 'BIO 376',
  'BIO 480': 'BIO 460',
  'BIO 481': 'BIO 461',
  'BIO 482': 'BIO 462',
  'BIO 490': 'BIO 485',
  'MATH 221B': 'STAT 220',
  'HCA 280': 'NURS 280', // Former HCA 280 was Medical Terminology (now NURS 280)
  'HS 285': 'HCA 285',
  'HS 304': 'HCA 290',
  'HS 354': 'PUBH 354',
  'HS 460': 'PUBH 460',
  'PUBH 370': 'OSH 370',
});

// [id, title, subject, credits, mcat, illustrativeWorkload, format, previousCode?, previousTitle?]
const RAW_COURSES = [
  // Biology (26)
  ['BIO 180',  'Introduction to Biology I',          'BIO', 3, 'Core',           3, 'lecture'],
  ['BIO 180L', 'Introduction to Biology I Lab',      'BIO', 1, 'Helpful',        2, 'lab'],
  ['BIO 181',  'Introduction to Biology II',         'BIO', 3, 'Core',           4, 'lecture'],
  ['BIO 181L', 'Introduction to Biology II Lab',     'BIO', 1, 'Helpful',        2, 'lab'],
  ['BIO 199',  'Biology Orientation',                'BIO', 1, 'Not Tested',     1, 'lecture'],
  ['BIO 221',  'General Microbiology',               'BIO', 3, 'Helpful',        5, 'lecture'],
  ['BIO 222',  'General Microbiology Lab',           'BIO', 1, 'Helpful',        2, 'lab'],
  ['BIO 275',  'Genetics and Molecular Biology',     'BIO', 3, 'Core',           7, 'lecture',  'BIO 375'],
  ['BIO 277',  'Introductory Laboratory Techniques', 'BIO', 2, 'Not Tested',     4, 'lab'],
  ['BIO 321',  'Microbiology',                       'BIO', 4, 'Helpful',        7, 'combined', null, 'Biology of Microorganisms'],
  ['BIO 340',  'Introduction to Neuroscience',       'BIO', 4, 'Helpful',        6, 'combined', 'BIO 240'],
  ['BIO 376',  'Cell Biology',                       'BIO', 3, 'Core',           7, 'lecture',  'BIO 378'],
  ['BIO 377',  'Intermediate Laboratory Techniques', 'BIO', 2, 'Low Connection', 4, 'lab'],
  ['BIO 380',  'Histology with Lab',                 'BIO', 4, 'Low Connection', 7, 'combined'],
  ['BIO 381',  'Pathophysiology',                    'BIO', 3, 'Helpful',        6, 'lecture'],
  ['BIO 383',  'Human Embryology',                   'BIO', 3, 'Low Connection', 5, 'lecture'],
  ['BIO 385',  'Principles of Biochemistry',         'BIO', 4, 'Core',           8, 'lecture'],
  ['BIO 410',  'Immunology',                         'BIO', 3, 'Helpful',        6, 'lecture'],
  ['BIO 411',  'Medical Microbiology',               'BIO', 3, 'Low Connection', 6, 'lecture'],
  ['BIO 412',  'Virology',                           'BIO', 3, 'Low Connection', 6, 'lecture'],
  ['BIO 430',  'Principles of Pharmacology',         'BIO', 3, 'Low Connection', 7, 'lecture'],
  ['BIO 460',  'Human Anatomy with Lab',             'BIO', 4, 'Helpful',        10, 'combined', 'BIO 480'],
  ['BIO 461',  'Principles of Physiology',           'BIO', 5, 'Helpful',        10, 'combined', 'BIO 481'],
  ['BIO 462',  'Head and Neck Anatomy',              'BIO', 2, 'Not Tested',     5, 'lecture',  'BIO 482'],
  ['BIO 477',  'Advanced Laboratory Techniques',     'BIO', 2, 'Not Tested',     4, 'lab'],
  ['BIO 485',  'Advanced Neuroscience',              'BIO', 3, 'Not Tested',     7, 'lecture',  'BIO 490'],

  // Chemistry (11)
  ['CHEM 105',  'General Chemistry I',                'CHEM', 3, 'Core',           5, 'lecture'],
  ['CHEM 105L', 'General Chemistry Lab I',            'CHEM', 1, 'Helpful',        3, 'lab'],
  ['CHEM 106',  'General Chemistry II',               'CHEM', 3, 'Core',           6, 'lecture'],
  ['CHEM 106L', 'General Chemistry Lab II',           'CHEM', 1, 'Helpful',        3, 'lab'],
  ['CHEM 351',  'Organic Chemistry I',                'CHEM', 3, 'Core',           8, 'lecture'],
  ['CHEM 351L', 'Organic Chemistry Lab I',            'CHEM', 1, 'Helpful',        4, 'lab'],
  ['CHEM 352',  'Organic Chemistry II',               'CHEM', 3, 'Core',           8, 'lecture'],
  ['CHEM 352L', 'Organic Chemistry Lab II',           'CHEM', 1, 'Helpful',        4, 'lab'],
  ['CHEM 481',  'Biochemistry I',                     'CHEM', 3, 'Core',           8, 'lecture'],
  ['CHEM 481L', 'Advanced Biochemistry Laboratory',   'CHEM', 2, 'Low Connection', 5, 'lab'],
  ['CHEM 482',  'Biochemistry II',                    'CHEM', 3, 'Helpful',        7, 'lecture'],

  // Physics (2)
  ['PH 105', 'Intro Applied Physics I',               'PH', 4, 'Core', 7, 'combined'],
  ['PH 106', 'Intro Applied Physics II',              'PH', 4, 'Core', 8, 'combined'],

  // Math & Statistics (3) — MATH 119 intentionally omitted
  ['MATH 110X', 'College Algebra',                    'MATH', 3, 'Not Tested',     5, 'lecture'],
  ['MATH 112X', 'Calculus I',                         'MATH', 4, 'Not Tested',     7, 'lecture'],
  ['STAT 220',  'Introductory Statistics',            'MATH', 3, 'Low Connection', 5, 'lecture', 'MATH 221B'],

  // Behavioral & Health Sciences (11)
  ['PSYCH 111', 'General Psychology',                       'SOC', 3, 'Core',           4, 'lecture'],
  ['PSYCH 201', 'Developmental Psychology Lifespan',        'SOC', 3, 'Helpful',        4, 'lecture'],
  ['PSYCH 342', 'Abnormal Psychology',                      'SOC', 3, 'Low Connection', 4, 'lecture'],
  ['PSYCH 384', 'Behavioral Neurobiology',                  'SOC', 3, 'Helpful',        5, 'lecture'],
  ['SOC 111',   'Introduction to Sociology',                'SOC', 3, 'Core',           4, 'lecture'],
  ['HCA 285',   'Introduction to Healthcare Administration','SOC', 3, 'Not Tested',     4, 'lecture', 'HS 285'],
  ['HCA 290',   'Healthcare Law and Ethics',                'SOC', 2, 'Not Tested',     3, 'lecture', 'HS 304'],
  ['NURS 280',  'Medical Terminology',                      'SOC', 2, 'Not Tested',     3, 'lecture', 'HCA 280'],
  ['OSH 370',   'Epidemiology',                             'SOC', 3, 'Low Connection', 5, 'lecture', 'PUBH 370'],
  ['PUBH 354',  'Health Disparities',                       'SOC', 2, 'Helpful',        3, 'lecture', 'HS 354'],
  ['PUBH 460',  'Drugs of Use and Abuse',                   'SOC', 3, 'Not Tested',     4, 'lecture', 'HS 460'],

  // Writing & Communication (3)
  ['ENG 150',  'Writing and Reasoning Foundations', 'ENG', 3, 'Helpful',    4, 'lecture'],
  ['ENG 301',  'Advanced Writing and Research',     'ENG', 3, 'Helpful',    5, 'lecture'],
  ['COMM 150', 'Interpersonal Communication',       'ENG', 3, 'Not Tested', 3, 'lecture'],
];

/**
 * Official prerequisites & co-requisites (2027-2028 BYU-Idaho Academic Catalog).
 */
const OFFICIAL_PREREQS = Object.freeze({
  'BIO 180':  'None listed in the 2027-2028 catalog. Consider taking BIO 180L alongside it.',
  'BIO 180L': 'None',
  'BIO 181':  'Prerequisite: BIO 180',
  'BIO 181L': 'Co-requisite: BIO 181 (completed or concurrent)',
  'BIO 199':  'None (workshop attendance required)',
  'BIO 221':  'Co-requisite: BIO 222 (completed or concurrent)',
  'BIO 222':  'Co-requisite: BIO 221 (completed or concurrent)',
  'BIO 275':  'Prerequisite: BIO 181 (formerly BIO 375, last offered 2026)',
  'BIO 277':  'Prerequisite: BIO 180L. Co-requisite: BIO 199 (completed or concurrent)',
  'BIO 321':  'Prerequisite: BIO 181',
  'BIO 340':  'None. Registration requirement: 24+ earned credits (formerly BIO 240)',
  'BIO 376':  'Prerequisite: BIO 181',
  'BIO 377':  'Prerequisite: BIO 277',
  'BIO 380':  'Prerequisite: BIO 181, OR (BIO 264 and BIO 265)',
  'BIO 381':  'Prerequisite: (CHEM 101 or CHEM 105) AND (BIO 461, OR BIO 264 and BIO 265)',
  'BIO 383':  'Prerequisite: BIO 180 or BIO 265',
  'BIO 385':  'Prerequisite: (BIO 181 or FS 350) AND CHEM 106',
  'BIO 410':  'Prerequisite: BIO 321, OR (BIO 221 and BIO 275), OR (BIO 221 and BIO 375 [last offered 2026])',
  'BIO 411':  'Prerequisite: BIO 321',
  'BIO 412':  'Prerequisite: BIO 321',
  'BIO 430':  'Prerequisite: BIO 265 or BIO 461',
  'BIO 460':  'None. Registration requirement: 30+ earned credits',
  'BIO 461':  'Prerequisite: BIO 180',
  'BIO 462':  'Prerequisite: BIO 460 or BIO 264',
  'BIO 477':  'Prerequisite: BIO 377 AND one of BIO 340, BIO 321, or BIO 387',
  'BIO 485':  'Prerequisite: BIO 340 (formerly BIO 240)',

  'CHEM 105':  'Co-requisite: One of MATH 109, MATH 110X, MATH 112X, MATH 113, or MATH 119 (completed or concurrent), or ALEKS score >= 70',
  'CHEM 105L': 'Co-requisite: CHEM 105 (completed or concurrent)',
  'CHEM 106':  'Prerequisite: CHEM 105 AND one of MATH 109, MATH 110X, MATH 112X, MATH 113, or MATH 119 (or ALEKS >= 70)',
  'CHEM 106L': 'Prerequisite: CHEM 105L. Co-requisite: CHEM 106 (completed or concurrent)',
  'CHEM 351':  'Prerequisite: CHEM 106',
  'CHEM 351L': 'Prerequisite: CHEM 106L. Co-requisite: CHEM 351 (completed or concurrent)',
  'CHEM 352':  'Prerequisite: CHEM 351',
  'CHEM 352L': 'Prerequisite: CHEM 351 and CHEM 351L. Co-requisite: CHEM 352 (completed or concurrent)',
  'CHEM 481':  'Prerequisite: CHEM 351',
  'CHEM 481L': 'Prerequisite: One of CHEM 220L, CHEM 250L, CHEM 351L, or BIO 377. Co-requisite: CHEM 481 (completed or concurrent)',
  'CHEM 482':  'Prerequisite: CHEM 481',

  'PH 105': 'Prerequisite: One of MATH 109, MATH 110X, or MATH 112X, or ALEKS score >= 85',
  'PH 106': 'Prerequisite: PH 105',

  'MATH 110X': 'Prerequisite: MATH 101 (C- or higher), ACT Math >= 23, SAT Math >= 540 (2016+ >= 570), or ALEKS >= 53',
  'MATH 112X': 'Prerequisite: MATH 109, OR (MATH 110X and MATH 111), ACT Math >= 27, SAT Math >= 620 (2016+ >= 640), or ALEKS >= 85',
  'STAT 220':  'Prerequisite: Math Path >= 30, ACT Math >= 18, SAT Math >= 430 (post-2016 >= 470), ALEKS >= 38, MATH 100B/100G/100L/101 (C- or higher), or PathwayConnect (formerly MATH 221B)',

  'PSYCH 111': 'None',
  'PSYCH 201': 'None. Registration requirement: 30+ earned credits',
  'PSYCH 342': 'Prerequisite: PSYCH 111',
  'PSYCH 384': 'Prerequisite: PSYCH 111. Registration requirement: 30+ earned credits',
  'SOC 111':   'None',
  'HCA 285':   'None (formerly HS 285)',
  'HCA 290':   'None (formerly HS 304)',
  'NURS 280':  'None (formerly HCA 280)',
  'OSH 370':   'Prerequisite: STAT 220, STAT 225, or legacy MATH 221A/B/C/D (formerly PUBH 370)',
  'PUBH 354':  'None (formerly HS 354)',
  'PUBH 460':  'None (formerly HS 460)',

  'ENG 150':  'Prerequisite: ACT English >= 17, SAT English >= 400 (SATR Writing >= 23 / Reading+Writing >= 390), TOEFL >= 80 (2026+ >= 4.0), IELTS >= 6.5, ENG 106 (C+), ENG 106L/ENG 109 (B+), Write Class placement (ENG 150+), or Basic Writing exam >= 80',
  'ENG 301':  'Prerequisite: ENG 150. Registration requirement: 22+ earned credits',
  'COMM 150': 'None',
});

/**
 * Rich, structured course profiles.
 * BIO 180 is the reference template for future course profiles.
 */
const COURSE_PROFILES = {
  'BIO 180': {
    isReferenceTemplate: true,
    overview:
      'BIO 180 introduces the chemistry of life and the molecular processes that keep cells functioning. Expect to connect chemical principles with biomolecules, cell structure, metabolism, membrane transport, signaling, and cell division. Although it is an introductory three-credit course, the pace and exam density can feel substantial during a first college science semester.',
    officialPrereqs: 'None listed in the 2027-2028 catalog. Consider taking BIO 180L alongside it.',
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
  'BIO 221': 'BIO 222',
  'BIO 222': 'BIO 221',
  'CHEM 105': 'CHEM 105L',
  'CHEM 105L': 'CHEM 105',
  'CHEM 106': 'CHEM 106L',
  'CHEM 106L': 'CHEM 106',
  'CHEM 351': 'CHEM 351L',
  'CHEM 351L': 'CHEM 351',
  'CHEM 352': 'CHEM 352L',
  'CHEM 352L': 'CHEM 352',
  'CHEM 481': 'CHEM 481L',
  'CHEM 481L': 'CHEM 481',
});

export const COURSES = RAW_COURSES.map(([id, title, subject, credits, mcat, illustrativeWorkload, format, previousCode = null, previousTitle = null]) => {
  const profile = COURSE_PROFILES[id] || null;
  return {
    id,
    title,
    subject,
    credits,
    mcat,
    format, // 'lecture' | 'lab' | 'combined'
    previousCode,
    previousTitle,
    isScience: ['BIO', 'CHEM', 'PH'].includes(subject),
    illustrativeWorkload, // Placeholder only — clearly labeled in UI
    offered: profile?.offered || 'Verify current catalog',
    officialPrereqs: profile?.officialPrereqs || OFFICIAL_PREREQS[id] || 'Verify official prerequisites in the 2027-2028 BYU-Idaho catalog.',
    recommendedPrep: null, // Populated only after approved historical analysis & advisor review
    overview: profile?.overview || null,
    profile,
  };
});

export const COURSE_MAP = Object.freeze(Object.fromEntries(COURSES.map((c) => [c.id, c])));

/**
 * Resolves a course by current ID or legacy former course code.
 */
export function resolveCourseId(id) {
  if (!id) return null;
  if (COURSE_MAP[id]) return id;
  return LEGACY_COURSE_MAP[id] || null;
}

export function getCourse(id) {
  const resolved = resolveCourseId(id);
  return resolved ? COURSE_MAP[resolved] : null;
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
