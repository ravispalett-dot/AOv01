import ceremony2025Img from '../assets/images/awards_ceremony_2025_1795088061469.jpg';
import exhibition2024Img from '../assets/images/awards_exhibition_2024_1795088061750.jpg';
import kidsPaintingImg from '../assets/images/awards_kids_painting_event_1795088061211.jpg';
import kidsStageHonourImg from '../assets/images/awards_kids_stage_honour_1795088059511.jpg';
import { AwardKidsEvent, AwardPastEvent } from '../types';

export const AWARDS_FLYER_IMAGE_PATH = '/assets/aistudio/Amar_Ramesh_Awards_1ead7391.jpg';

export const AWARDS_EVENT_IMAGE_PRESETS = [
  {
    id: 'preset-ceremony',
    label: 'Main Stage Ceremony',
    src: ceremony2025Img,
  },
  {
    id: 'preset-exhibition',
    label: 'Laureate Exhibition Hall',
    src: exhibition2024Img,
  },
  {
    id: 'preset-kids-painting',
    label: 'Courtyard Painting Festival',
    src: kidsPaintingImg,
  },
  {
    id: 'preset-kids-stage',
    label: 'Junior Stage Recognition',
    src: kidsStageHonourImg,
  },
  {
    id: 'preset-archival-plate',
    label: 'Official Archival Certificate',
    src: AWARDS_FLYER_IMAGE_PATH,
  },
];

export const INITIAL_AWARDS_PAST_EVENTS: AwardPastEvent[] = [
  {
    id: 'edition-2025',
    year: '2025',
    editionLabel: '4th Annual Edition',
    title: 'Amar Ramesh Awards 2025 — Annual Fine Arts Ceremony',
    date: '19 April 2025',
    venue: 'Ravindra Kalakshetra Main Auditorium',
    city: 'Bengaluru, Karnataka',
    chiefGuest: 'Padma Shri Vidushi Sharada Natarajan & Jury Panel',
    honoureesCount: '18 Laureates Honoured',
    summary:
      'The 2025 edition brought together painters, classical vocalists, stage directors, and young art scholars for an evening of live citations, framed Certificate of Achievement presentations, and a curated foyer exhibition.',
    highlights: [
      'Lifetime Fine Arts citation presented on stage with floral crimson-rose ceremony decor',
      'Curated gallery walk featuring 36 original canvases and sculptural studies',
      'Inaugural Junior Certificate of Achievement segment celebrating young artists aged 7–14',
    ],
    schedule: [
      { time: '04:30 PM', session: 'Laureate Gallery Walk & Artist Reception' },
      { time: '05:45 PM', session: 'Inaugural Lamp Lighting & Classical Invocation' },
      { time: '06:30 PM', session: 'Presentation of Certificates of Achievement (Fine Arts & Stage)' },
      { time: '08:00 PM', session: 'Closing Acoustic Ensemble & Commemorative Portrait' },
    ],
    notableLaureates: [
      { name: 'Mr. Mohan Kumar', field: 'Fine Arts — Oil & Contemporary Realism' },
      { name: 'Vidushi Meenakshi Rao', field: 'Music & Sound — Carnatic Vocal' },
      { name: 'Raghavendra Kulkarni', field: 'Craft & Mentorship — Terracotta Sculpture' },
    ],
    gallery: [
      {
        id: 'g25-1',
        src: ceremony2025Img,
        alt: 'Senior laureate receiving the framed Certificate of Achievement on stage at the 2025 ceremony',
        caption:
          'Presentation of the framed Certificate of Achievement on the main auditorium stage, April 2025.',
        momentTag: 'Main Stage Ceremony',
      },
      {
        id: 'g25-2',
        src: kidsStageHonourImg,
        alt: 'Young artist honoured with a Junior Certificate of Achievement on stage',
        caption:
          'Junior Honours segment celebrating young fine arts students before parents and mentors.',
        momentTag: 'Junior Honours',
      },
      {
        id: 'g25-3',
        src: AWARDS_FLYER_IMAGE_PATH,
        alt: 'Official Amar Ramesh Awards Certificate of Achievement ceremonial plate',
        caption:
          'Official Amar Ramesh Awards ceremonial Certificate of Achievement archival plate.',
        momentTag: 'Archival Certificate',
      },
    ],
  },
  {
    id: 'edition-2024',
    year: '2024',
    editionLabel: '3rd Annual Edition',
    title: 'Amar Ramesh Awards 2024 — Laureate Exhibition & Salon',
    date: '14 April 2024',
    venue: 'Chitrakala Parishath Exhibition Galleries',
    city: 'Bengaluru, Karnataka',
    chiefGuest: 'Prof. Devendra Hegde, Senior Art Historian',
    honoureesCount: '14 Laureates Honoured',
    summary:
      'A three-day public salon pairing the formal Awards Citations with an open-door exhibition of narrative canvases, miniature brushwork, and woodblock prints from independent studios across South India.',
    highlights: [
      'Over 1,400 gallery visitors, collectors, and art college students attended across 3 days',
      'Live artist walk-throughs discussing pigment preparation and regional visual heritage',
      'Morning courtyard painting festival hosting 120 school-age young artists',
    ],
    schedule: [
      { time: '10:30 AM', session: 'Public Exhibition Opening & Curatorial Walk' },
      { time: '02:00 PM', session: 'Panel Dialogue: Sustaining Independent Art Studios' },
      { time: '05:30 PM', session: '2024 Amar Ramesh Awards Citation Evening' },
    ],
    notableLaureates: [
      { name: 'Ananya Deshmukh', field: 'Fine Arts — Narrative Figurative Painting' },
      { name: 'Suresh Varma', field: 'Film & Photography — Archival Monochrome' },
      { name: 'Kala Mandir Atelier', field: 'Craft & Mentorship — Art Education' },
    ],
    gallery: [
      {
        id: 'g24-1',
        src: exhibition2024Img,
        alt: 'Collectors and artists touring the 2024 Amar Ramesh Awards Fine Arts Exhibition Hall',
        caption:
          'Curated exhibition hall showcasing laureate canvases and bronze studies, April 2024.',
        momentTag: 'Exhibition Hall',
      },
      {
        id: 'g24-2',
        src: kidsPaintingImg,
        alt: 'Young artists painting watercolors outdoors during the 2024 courtyard festival',
        caption:
          'Morning courtyard painting showcase introducing young students to traditional watercolors.',
        momentTag: 'Courtyard Workshop',
      },
      {
        id: 'g24-3',
        src: ceremony2025Img,
        alt: 'Evening stage presentation of the Certificate of Achievement',
        caption: 'Closing evening citation ceremony honouring senior fine arts mentors.',
        momentTag: 'Citation Evening',
      },
    ],
  },
  {
    id: 'edition-2023',
    year: '2023',
    editionLabel: '2nd Annual Edition',
    title: 'Amar Ramesh Awards 2023 — Music, Literature & Stage Night',
    date: '09 April 2023',
    venue: 'Kalakshetra Heritage Amphitheatre',
    city: 'Chennai, Tamil Nadu',
    chiefGuest: 'Dr. Kavitha Subramanian, Cultural Critic & Author',
    honoureesCount: '12 Laureates Honoured',
    summary:
      'Dedicated to the synergy of Fine Arts, classical music, and literary craft—symbolized by the awards’ Treble-Clef, Paintbrush, and Quill emblem—the 2023 evening celebrated multidisciplinary masters.',
    highlights: [
      'Unveiling of the signature Treble-Clef, Paintbrush & Calligraphy Nib emblem',
      'Acoustic chamber recital pairing classical strings with live charcoal portraiture on stage',
      'Special commendation for community music and drawing teachers',
    ],
    schedule: [
      { time: '05:00 PM', session: 'Acoustic Chamber Prelude & Poetry Reading' },
      { time: '06:15 PM', session: 'Keynote Address on Multidisciplinary Fine Arts' },
      { time: '07:00 PM', session: '2023 Certificate of Achievement Conferral' },
    ],
    notableLaureates: [
      { name: 'Nandini Iyer', field: 'Performing Arts — Bharatanatyam & Choreography' },
      { name: 'Prakash Shenoy', field: 'Literature & Pen — Regional Poetry & Essays' },
      { name: 'Deccan Acoustic Quartet', field: 'Music & Sound — Classical Ensemble' },
    ],
    gallery: [
      {
        id: 'g23-1',
        alt: 'Archival stage plate for the 2023 Music, Literature & Stage Night',
        caption:
          'Unveiling of the Treble-Clef, Brush & Calligraphy Quill emblem at the 2023 Chennai Amphitheatre gathering.',
        momentTag: 'Archival Stage Plate',
        fallbackTitle: '2023 Music, Literature & Stage Night',
        fallbackSubtitle: 'Kalakshetra Heritage Amphitheatre · Chennai · 09 April 2023',
      },
      {
        id: 'g23-2',
        src: exhibition2024Img,
        alt: 'Evening gallery retrospective of fine arts works from 2023 honourees',
        caption:
          'Foyer exhibition displaying original charcoal portraits and literary manuscripts.',
        momentTag: 'Foyer Retrospective',
      },
      {
        id: 'g23-3',
        src: AWARDS_FLYER_IMAGE_PATH,
        alt: 'Amar Ramesh Awards commemorative certificate design',
        caption:
          'Commemorative Certificate of Achievement layout introduced for multidisciplinary laureates.',
        momentTag: 'Commemorative Plate',
      },
    ],
  },
];

export const INITIAL_AWARDS_KIDS_EVENTS: AwardKidsEvent[] = [
  {
    id: 'kids-little-strokes',
    title: 'Little Strokes — Live Courtyard Painting Festival',
    ageGroup: 'Ages 5–8',
    ageBucket: '5-8',
    discipline: 'Drawing & Watercolor',
    date: '14 February 2027',
    time: '09:30 AM – 12:30 PM',
    venue: 'Heritage Art Courtyard Pavilion, Bengaluru',
    materialsNote: 'Drawing sheets & eco-safe watercolors provided on site',
    summary:
      'A joyful, pressure-free morning painting festival where young children paint nature, festivals, and stories on tabletop easels mentored by Artistocean artists.',
  },
  {
    id: 'kids-young-palette',
    title: 'Young Palette — Folk Art, Clay & Sketching Workshop',
    ageGroup: 'Ages 9–12',
    ageBucket: '9-12',
    discipline: 'Folk Art & Terracotta Craft',
    date: '21 February 2027',
    time: '10:00 AM – 01:30 PM',
    venue: 'Chitrakala Studio Lawn, Bengaluru',
    materialsNote: 'Natural clay, brushes & archival paper included',
    summary:
      'Hands-on guided studio introducing pre-teens to regional folk motifs, botanical sketching, and hand-built clay reliefs with curated exhibition display.',
  },
  {
    id: 'kids-junior-stage',
    title: 'Junior Melody, Rhythm & Storytelling Showcase',
    ageGroup: 'Ages 13–15',
    ageBucket: '13-15',
    discipline: 'Music, Dance & Spoken Word',
    date: '07 March 2027',
    time: '04:00 PM – 07:00 PM',
    venue: 'Kalakshetra Mini Auditorium, Bengaluru',
    materialsNote: 'Acoustic stage & accompanist support available',
    summary:
      'An encouraging live stage evening for teen vocalists, instrumentalists, classical dancers, and young poets to perform original or classical pieces before a warm jury.',
  },
  {
    id: 'kids-junior-ceremony',
    title: 'Amar Ramesh Junior Certificate of Achievement Ceremony',
    ageGroup: 'All Ages (5–15)',
    ageBucket: 'all',
    discipline: 'All Junior Fine Arts Fields',
    date: 'April 2027',
    time: '03:00 PM – 05:00 PM',
    venue: 'Main Awards Ceremony Auditorium',
    materialsNote: 'Every shortlisted young creator receives a signed Junior Certificate',
    summary:
      'Special afternoon stage celebration preceding the main evening awards, honouring standout young painters, musicians, and storytellers alongside their families and art teachers.',
  },
];
