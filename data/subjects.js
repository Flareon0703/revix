/**
 * The school's Key Stage 4 subject offer.
 *
 * SOURCE: "Key Stage 4 - Years 10 and 11.pdf", supplied by the student.
 * The upload lists the subjects taught in Year 10 and Year 11. It does not
 * include the topic sequence, learning objectives, exam board or term dates.
 * Those fields are therefore marked as not yet imported rather than invented.
 */

export const SCHOOL_SOURCE = {
  name: 'Key Stage 4 - Years 10 and 11.pdf',
  shortName: 'School curriculum upload',
  uploadedAt: null,
  scope: 'Subject offer for Year 10 and Year 11',
  missing: [
    'Topic and subtopic lists for each subject',
    'Learning objectives',
    'Exam board and specification codes',
    'Term-by-term teaching order',
  ],
};

export const SUBJECTS = [
  {
    id: 'english', name: 'English', code: 'En', tone: 's-english',
    blurb: 'Language, literature, analysis and crafted writing.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'maths', name: 'Mathematics', code: 'Ma', tone: 's-maths',
    blurb: 'Number, algebra, geometry, ratio, probability and statistics.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'biology', name: 'Biology', code: 'Bi', tone: 's-biology',
    blurb: 'Cells, organisms, inheritance and ecosystems.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'chemistry', name: 'Chemistry', code: 'Ch', tone: 's-chemistry',
    blurb: 'Atoms, bonding, reactions and quantitative chemistry.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'physics', name: 'Physics', code: 'Ph', tone: 's-physics',
    blurb: 'Energy, forces, waves, electricity and magnetism.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'combined-science', name: 'Combined Science', code: 'Sc', tone: 's-combined-science',
    blurb: 'The combined GCSE route through biology, chemistry and physics.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'french', name: 'French', code: 'Fr', tone: 's-french',
    blurb: 'Listening, speaking, reading and writing in French.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'german', name: 'German', code: 'De', tone: 's-german',
    blurb: 'Listening, speaking, reading and writing in German.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'spanish', name: 'Spanish', code: 'Es', tone: 's-spanish',
    blurb: 'Listening, speaking, reading and writing in Spanish.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'geography', name: 'Geography', code: 'Ge', tone: 's-geography',
    blurb: 'Physical and human processes, places and fieldwork.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'history', name: 'History', code: 'Hi', tone: 's-history',
    blurb: 'Sources, interpretations, causes and consequences.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'rs', name: 'Religious Studies', code: 'RS', tone: 's-rs',
    blurb: 'Beliefs, practices, ethics and philosophy.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'art', name: 'Art and Design', code: 'Ar', tone: 's-art',
    blurb: 'Portfolio development, experimentation and annotation.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'drama', name: 'Drama', code: 'Dr', tone: 's-drama',
    blurb: 'Performance, devising, rehearsal and written evaluation.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'computer-science', name: 'Computer Science', code: 'Cs', tone: 's-computer-science',
    blurb: 'Algorithms, programming, data and computer systems.',
    years: [10, 11], library: true, source: 'school',
  },
  {
    id: 'music', name: 'Music', code: 'Mu', tone: 's-music',
    blurb: 'Performance, composition, listening and appraisal.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'food', name: 'Food Preparation and Nutrition', code: 'FN', tone: 's-food',
    blurb: 'Food science, nutrition, practical skills and food choice.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'imedia', name: 'Creative iMedia', code: 'iM', tone: 's-imedia',
    blurb: 'Digital media planning, creation and evaluation.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'photography', name: 'Photography', code: 'Pg', tone: 's-photography',
    blurb: 'Camera technique, visual language and portfolio work.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'dt', name: 'Design and Technology', code: 'DT', tone: 's-dt',
    blurb: 'Design briefs, materials, manufacture and evaluation.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'pe', name: 'GCSE PE', code: 'PE', tone: 's-pe',
    blurb: 'Anatomy, physiology, training and sports psychology.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'business', name: 'Business Studies', code: 'Bs', tone: 's-business',
    blurb: 'Enterprise, marketing, finance, operations and strategy.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'hospitality', name: 'Hospitality and Catering', code: 'HC', tone: 's-hospitality',
    blurb: 'Food service, safety, nutrition and commercial operations.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'sociology', name: 'Sociology', code: 'So', tone: 's-sociology',
    blurb: 'Families, education, crime, research methods and theory.',
    years: [10, 11], library: false, source: 'school',
  },
  {
    id: 'btec-sport', name: 'BTEC Sport', code: 'BS', tone: 's-btec-sport',
    blurb: 'Fitness, training, leadership and sport performance.',
    years: [10, 11], library: false, source: 'school',
  },
];

export function subjectMeta(id) {
  return SUBJECTS.find((s) => s.id === id) ?? {
    id,
    name: id,
    code: 'Rx',
    tone: 's-maths',
    blurb: 'Imported subject.',
    years: [10, 11],
    library: false,
    source: 'import',
  };
}
