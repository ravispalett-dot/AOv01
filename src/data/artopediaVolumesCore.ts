/**
 * Pure-TypeScript core configuration for Artopedia's 15 encyclopedia volumes.
 * Contains zero image/asset imports so it can be shared identically between
 * the React client (Vite) and Node/Express server routes (sitemaps, SEO, CMS).
 */

export type DisciplineFamily =
  | 'all'
  | 'visual-spatial'
  | 'performing-literary'
  | 'craft-culture'
  | 'media-emerging';

export type ArtopediaVolumeIconKey =
  | 'palette'
  | 'music'
  | 'wind'
  | 'theater'
  | 'feather'
  | 'camera'
  | 'film'
  | 'hammer'
  | 'scissors'
  | 'pen-tool'
  | 'landmark'
  | 'cpu'
  | 'gem'
  | 'globe'
  | 'layers';

export type VolumePublicationStatus =
  | 'Volume Scope Published'
  | 'Editorial Directory Open';

export interface ArtopediaDisciplineNode {
  id: string;
  slug: string;
  title: string;
  summary?: string;
}

export interface ArtopediaVolumeCore {
  id: string;
  order: number;
  romanNumeral: string;
  volumeNumber: string;
  title: string;
  shortTitle: string;
  slug: string;
  routePath: string;
  icon: ArtopediaVolumeIconKey;
  family: Exclude<DisciplineFamily, 'all'>;
  description: string;
  shortIntro: string;
  academicIntroduction: string;
  aboutVolume: string;
  scopeNote: string;
  knowledgeAreas: string[];
  imageAlt: string;
  imageCaption: string;
  disciplines: ArtopediaDisciplineNode[];
  publicationStatus: VolumePublicationStatus;
  relatedVolumeIds: string[];
  seoTitle: string;
  seoDescription: string;
}

export const ARTOPEDIA_BASE_PATH = '/art-encyclopedia';
export const ARTOPEDIA_VOLUME_ROUTE_PREFIX = '/art-encyclopedia';

export const getArtopediaVolumePath = (slug: string): string =>
  `${ARTOPEDIA_BASE_PATH}/${slug}`;

const buildVolumeCore = (
  entry: Omit<
    ArtopediaVolumeCore,
    'volumeNumber' | 'routePath' | 'shortIntro' | 'disciplines' | 'publicationStatus' | 'seoTitle' | 'seoDescription'
  > & {
    publicationStatus?: VolumePublicationStatus;
  }
): ArtopediaVolumeCore => {
  const volumeNumber = `Volume ${entry.romanNumeral}`;
  return {
    ...entry,
    volumeNumber,
    routePath: getArtopediaVolumePath(entry.slug),
    shortIntro: entry.description,
    disciplines: [],
    publicationStatus: entry.publicationStatus ?? 'Volume Scope Published',
    seoTitle: `${entry.title} (${volumeNumber}) — Artopedia`,
    seoDescription: `${volumeNumber} of Artopedia by ArtistOcean: ${entry.description}`,
  };
};

export const ARTOPEDIA_VOLUMES_CORE: ArtopediaVolumeCore[] = [
  buildVolumeCore({
    id: 'artopedia-vol-01',
    order: 1,
    romanNumeral: 'I',
    title: 'Visual & Fine Arts',
    shortTitle: 'Visual & Fine Arts',
    slug: 'visual-fine-arts',
    icon: 'palette',
    family: 'visual-spatial',
    description:
      'Painting, drawing, sculpture, printmaking, and foundational studio disciplines examined across global ateliers, museums, and contemporary fine art practice.',
    academicIntroduction:
      'Volume I establishes the historical, material, and aesthetic foundations of the visual and fine arts. From early mineral wall paintings and classical sculptural canons to modern abstraction and contemporary studio inquiry, this volume examines how line, colour, form, surface, and light have shaped human perception across civilizations.',
    aboutVolume:
      'This volume encompasses two-dimensional and three-dimensional fine art practices rooted in direct visual observation, compositional inquiry, and material craft. It is structured to bridge studio techniques, pigment and substrate histories, sculptural carving and casting traditions, fine printmaking, and critical art-historical frameworks across diverse cultural lineages.',
    scopeNote:
      'Covers studio fine art disciplines, historical atelier methods, museum conservation principles, and comparative visual aesthetics.',
    knowledgeAreas: [
      'Painting media, grounds, and pigment traditions',
      'Drawing, figurative study, and compositional theory',
      'Carved, modelled, cast, and assembled sculpture',
      'Relief, intaglio, planographic, and screen printmaking',
      'Studio aesthetics, conservation, and exhibition history',
    ],
    imageAlt: 'Curated fine art paintings presented in gallery light',
    imageCaption: 'Plate I — Fine art painting and gallery presentation representing Volume I.',
    relatedVolumeIds: ['artopedia-vol-06', 'artopedia-vol-10', 'artopedia-vol-11'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-02',
    order: 2,
    romanNumeral: 'II',
    title: 'Music & Sound Arts',
    shortTitle: 'Music & Sound Arts',
    slug: 'music-sound-arts',
    icon: 'music',
    family: 'performing-literary',
    description:
      'Vocal traditions, instrumental lineages, composition, acoustics, musicology, and experimental sound arts from musical cultures around the world.',
    academicIntroduction:
      'Volume II surveys the art and science of organized sound across human societies. Spanning classical modal and harmonic systems, liturgical and folk vocal traditions, instrumental organology, and contemporary acoustic experimentation, it documents how rhythm, pitch, timbre, and resonance carry cultural memory and artistic expression.',
    aboutVolume:
      'This volume addresses classical, folk, liturgical, and contemporary musical frameworks alongside acoustic theory and sound art. Its coverage spans vocal pedagogy, world musical instruments, notation and oral transmission systems, rhythmic cycles, ensemble architecture, and electroacoustic composition.',
    scopeNote:
      'Covers vocal and instrumental systems, music theory, organology, ethnomusicology, and contemporary sound practice.',
    knowledgeAreas: [
      'Modal, melodic, and harmonic frameworks across cultures',
      'Vocal traditions, choral forms, and oral transmission',
      'Organology and construction of acoustic instruments',
      'Rhythmic structures, notation, and compositional craft',
      'Acoustics, recording aesthetics, and experimental sound art',
    ],
    imageAlt: 'Musicians performing acoustic instruments in a conservatory ensemble',
    imageCaption: 'Plate II — Acoustic ensemble practice representing Volume II.',
    relatedVolumeIds: ['artopedia-vol-03', 'artopedia-vol-04', 'artopedia-vol-14'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-03',
    order: 3,
    romanNumeral: 'III',
    title: 'Dance & Movement Arts',
    shortTitle: 'Dance & Movement',
    slug: 'dance-movement-arts',
    icon: 'wind',
    family: 'performing-literary',
    description:
      'Classical dance canons, choreography, somatic movement, ritual gestures, and contemporary stage kinetics across global performance lineages.',
    academicIntroduction:
      'Volume III investigates the human body in motion as a primary medium of narrative, devotion, community cohesion, and kinetic artistry. From codified classical treatises and ceremonial folk dances to contemporary choreographic research, this volume traces how posture, rhythm, gesture, and spatial geometry articulate meaning in live performance.',
    aboutVolume:
      'This volume documents classical, traditional, social, and contemporary movement disciplines alongside choreographic composition and movement notation. It considers the interplay between dance, live percussion, costume drapery, architectural performance spaces, and embodied pedagogical lineages.',
    scopeNote:
      'Covers classical movement treatises, choreography, ritual and folk dance, notation systems, and somatic training.',
    knowledgeAreas: [
      'Codified classical dance canons and gesture vocabularies',
      'Choreographic structure, spatial patterning, and staging',
      'Ritual, ceremonial, and community folk movement lineages',
      'Dance notation, rhythmic accompaniment, and kinetic analysis',
      'Contemporary movement research and somatic pedagogy',
    ],
    imageAlt: 'Classical dancer captured in sculpted motion under warm directional stage lighting',
    imageCaption: 'Plate III — Stage movement and kinetic silhouette representing Volume III.',
    relatedVolumeIds: ['artopedia-vol-02', 'artopedia-vol-04', 'artopedia-vol-14'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-04',
    order: 4,
    romanNumeral: 'IV',
    title: 'Theatre & Dramatic Arts',
    shortTitle: 'Theatre & Drama',
    slug: 'theatre-dramatic-arts',
    icon: 'theater',
    family: 'performing-literary',
    description:
      'Playwriting, dramaturgy, acting traditions, stagecraft, puppetry, mask performance, and live theatrical forms from antiquity to the present.',
    academicIntroduction:
      'Volume IV examines live dramatic enactment as a synthesis of spoken word, physical presence, architecture, music, and visual design. Spanning ancient amphitheatres, classical Asian dance-dramas, shadow puppetry, and contemporary ensemble theatre, this volume charts how societies stage myth, civic dialogue, and human experience.',
    aboutVolume:
      'This volume encompasses dramatic literature, acting methodologies, directorial practice, scenography, lighting and acoustic design, mask making, and puppetry. It situates theatrical craft within both classical treatise traditions and evolving experimental performance venues.',
    scopeNote:
      'Covers dramaturgy, acting systems, stage design, puppetry and mask traditions, and global theatrical history.',
    knowledgeAreas: [
      'Dramaturgy, playwriting, and classical dramatic treatises',
      'Acting techniques, voice projection, and physical theatre',
      'Scenography, costume craft, and theatrical lighting design',
      'Puppetry, shadow theatre, and masked performance traditions',
      'Directing, ensemble devising, and stage architecture',
    ],
    imageAlt: 'Theatrical stage presentation under directional performance lighting',
    imageCaption: 'Plate IV — Live stagecraft and dramatic presentation representing Volume IV.',
    relatedVolumeIds: ['artopedia-vol-03', 'artopedia-vol-05', 'artopedia-vol-07'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-05',
    order: 5,
    romanNumeral: 'V',
    title: 'Literature & Literary Arts',
    shortTitle: 'Literature & Prose',
    slug: 'literature-literary-arts',
    icon: 'feather',
    family: 'performing-literary',
    description:
      'Poetry, narrative prose, oral epics, manuscript culture, literary poetics, and translation across global written and spoken traditions.',
    academicIntroduction:
      'Volume V explores language elevated into enduring artistic form. From ancestral oral epics and classical verse metres to illuminated manuscripts, essays, novels, and contemporary poetics, this volume maps the structures, aesthetics, and cultural journeys of world literary traditions.',
    aboutVolume:
      'This volume brings together poetic forms, fictional and non-fictional prose, oral storytelling traditions, manuscript and book arts, literary theory, and the craft of translation. Attention is given equally to written canons and living spoken-word heritage.',
    scopeNote:
      'Covers verse prosody, narrative forms, oral epics, manuscript traditions, literary criticism, and translation craft.',
    knowledgeAreas: [
      'Classical and modern poetic metres, lyrics, and epics',
      'Narrative prose, short fiction, essays, and memoirs',
      'Oral epics, bardic performance, and storytelling traditions',
      'Manuscript culture, calligraphy, and historical book arts',
      'Poetics, literary criticism, and cross-lingual translation',
    ],
    imageAlt: 'Open archival literary manuscript and bound volumes on a dark walnut scholar desk',
    imageCaption: 'Plate V — Archival manuscripts and bound literary folios representing Volume V.',
    relatedVolumeIds: ['artopedia-vol-04', 'artopedia-vol-10', 'artopedia-vol-14'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-06',
    order: 6,
    romanNumeral: 'VI',
    title: 'Photography & Imaging Arts',
    shortTitle: 'Photography & Imaging',
    slug: 'photography-imaging-arts',
    icon: 'camera',
    family: 'media-emerging',
    description:
      'Optical science, analog darkroom chemistry, documentary photography, portraiture, alternative processes, and fine art photographic printing.',
    academicIntroduction:
      'Volume VI chronicles the artistic and technical evolution of lens-based still imagery. From nineteenth-century wet-plate chemistry and silver gelatin darkrooms to humanist photojournalism and contemporary archival imaging, this volume examines how light, optics, and framing transform fleeting moments into visual record.',
    aboutVolume:
      'This volume encompasses photographic history, camera optics, darkroom and alternative printing processes, documentary ethics, portraiture, landscape studies, and museum print preservation. It bridges chemical craft and contemporary digital imaging practices.',
    scopeNote:
      'Covers photographic processes, visual documentary practice, fine art portraiture, optical systems, and archival printing.',
    knowledgeAreas: [
      'Historical chemical processes and analog darkroom craft',
      'Documentary, architectural, and street photography',
      'Fine art portraiture, still life, and studio lighting',
      'Alternative printing methods and archival paper conservation',
      'Optical craft, visual sequencing, and photobook editing',
    ],
    imageAlt: 'Archival monochrome fine art photographic prints arranged in a gallery study',
    imageCaption: 'Plate VI — Archival fine art photographic studies representing Volume VI.',
    relatedVolumeIds: ['artopedia-vol-01', 'artopedia-vol-07', 'artopedia-vol-12'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-07',
    order: 7,
    romanNumeral: 'VII',
    title: 'Film & Cinematic Arts',
    shortTitle: 'Film & Cinema',
    slug: 'film-cinematic-arts',
    icon: 'film',
    family: 'media-emerging',
    description:
      'Directing, cinematography, montage theory, animation, sound design, documentary cinema, and international movements in moving-image art.',
    academicIntroduction:
      'Volume VII examines cinema as a time-based art uniting photography, dramatic narrative, architecture, music, and rhythmic editing. Tracing silent-era visual grammar, global national cinema movements, independent animation, and archival film restoration, this volume documents the expressive language of the moving image.',
    aboutVolume:
      'This volume covers screenwriting, mise-en-scène, cinematography, editorial montage, animation traditions, documentary filmmaking, film scoring, and celluloid preservation. It emphasizes international perspectives alongside technical and theoretical cinema craft.',
    scopeNote:
      'Covers cinematic language, film movements, cinematography, editing, animation, sound design, and film archiving.',
    knowledgeAreas: [
      'Direction, screenwriting, and mise-en-scène composition',
      'Cinematography, lens craft, and colour grading',
      'Editorial rhythm, montage theory, and narrative structure',
      'Traditional, stop-motion, and experimental animation',
      'Documentary cinema, film soundscapes, and film restoration',
    ],
    imageAlt: '35mm archival cinema film reels, vintage brass lens, and celluloid frames on a light table',
    imageCaption: 'Plate VII — Archival 35mm cinema reels and optical lens representing Volume VII.',
    relatedVolumeIds: ['artopedia-vol-04', 'artopedia-vol-06', 'artopedia-vol-12'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-08',
    order: 8,
    romanNumeral: 'VIII',
    title: 'Crafts & Artisan Arts',
    shortTitle: 'Crafts & Artisan',
    slug: 'crafts-artisan-arts',
    icon: 'hammer',
    family: 'craft-culture',
    description:
      'Ceramics, woodworking, metalwork, glassblowing, lacquerware, stone carving, and studio craft rooted in material mastery and guild heritage.',
    academicIntroduction:
      'Volume VIII honors the intelligence of the hand and the deep material knowledge of artisan workshops worldwide. Spanning kiln-fired ceramics, precision timber joinery, lost-wax metal casting, blown glass, and natural lacquer, this volume documents how skilled makers transform raw earth, wood, and mineral into enduring objects.',
    aboutVolume:
      'This volume covers studio and heritage crafts defined by tactile mastery, regional tooling, and sustainable material stewardship. Its scope includes clay and glaze chemistry, forge and foundry techniques, fine carpentry, carving, basketry, and guild apprenticeship systems.',
    scopeNote:
      'Covers ceramic, wood, metal, glass, stone, and lacquer craft traditions alongside workshop methods and material science.',
    knowledgeAreas: [
      'Ceramics, clay bodies, wheel-throwing, and kiln glazing',
      'Woodworking, hand joinery, turning, and woodcarving',
      'Blacksmithing, bronze casting, and fine metalwork',
      'Glassblowing, kiln-forming, and stained glass craft',
      'Lacquerware, stone carving, and workshop toolmaking',
    ],
    imageAlt: 'Artisan ceramic studio workshop featuring hand-formed clay vessels and studio tools',
    imageCaption: 'Plate VIII — Ceramic studio craft and material process representing Volume VIII.',
    relatedVolumeIds: ['artopedia-vol-09', 'artopedia-vol-13', 'artopedia-vol-14'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-09',
    order: 9,
    romanNumeral: 'IX',
    title: 'Fashion & Textile Arts',
    shortTitle: 'Fashion & Textiles',
    slug: 'fashion-textile-arts',
    icon: 'scissors',
    family: 'craft-culture',
    description:
      'Handloom weaving, botanical dyeing, embroidery, tapestry, historical dress, and sartorial architecture across global textile traditions.',
    academicIntroduction:
      'Volume IX investigates woven, dyed, embroidered, and tailored cloth as one of humanity’s oldest visual and structural languages. From silk brocades and resist-dyed ikats to historical costume archives and sculptural garment construction, this volume traces the artistry of fiber from raw thread to worn form.',
    aboutVolume:
      'This volume integrates fiber science, loom mechanics, natural dye chemistry, regional embroidery and lace traditions, historical dress scholarship, and contemporary fashion design. It illuminates how textiles encode geography, social history, and mathematical pattern.',
    scopeNote:
      'Covers handloom weaving, surface ornamentation, natural dyes, dress history, and sculptural garment construction.',
    knowledgeAreas: [
      'Handloom structures, tapestry, and complex brocade weaving',
      'Resist dyeing, block printing, and botanical dye chemistry',
      'Regional embroidery, needlework, and lace traditions',
      'Historical costume, ceremonial dress, and textile conservation',
      'Pattern cutting, draping, and contemporary sartorial design',
    ],
    imageAlt: 'Handwoven indigo and ochre heritage textiles beside a wooden loom shuttle',
    imageCaption: 'Plate IX — Handwoven natural-dyed textiles and loom shuttle representing Volume IX.',
    relatedVolumeIds: ['artopedia-vol-08', 'artopedia-vol-13', 'artopedia-vol-14'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-10',
    order: 10,
    romanNumeral: 'X',
    title: 'Graphic & Communication Arts',
    shortTitle: 'Graphic & Communication',
    slug: 'graphic-communication-arts',
    icon: 'pen-tool',
    family: 'visual-spatial',
    description:
      'Typography, editorial book design, illustration, poster art, visual identity systems, and information design for print and screen.',
    academicIntroduction:
      'Volume X examines the visual orchestration of text, symbol, and image to inform, clarify, and persuade. Rooted in calligraphic lettering, movable type, woodblock posters, and Swiss grid systems, this volume charts how graphic communication shapes public literacy, publishing, and visual culture.',
    aboutVolume:
      'This volume encompasses typeface design, typographic hierarchy, editorial layouts, narrative illustration, poster traditions, environmental wayfinding, and visual identity architecture. It connects historical print production with modern communication systems.',
    scopeNote:
      'Covers typography, editorial design, illustration, poster history, visual semiotics, and information architecture.',
    knowledgeAreas: [
      'Letterform anatomy, calligraphy, and typeface design',
      'Editorial grids, book typography, and publication design',
      'Narrative, scientific, and botanical illustration',
      'Poster traditions, print reproduction, and graphic identity',
      'Information design, cartography, and spatial wayfinding',
    ],
    imageAlt: 'Visual composition and studio graphic artwork representing communication design',
    imageCaption: 'Plate X — Graphic composition and studio visual craft representing Volume X.',
    relatedVolumeIds: ['artopedia-vol-01', 'artopedia-vol-05', 'artopedia-vol-12'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-11',
    order: 11,
    romanNumeral: 'XI',
    title: 'Architecture & Spatial Arts',
    shortTitle: 'Architecture & Spatial',
    slug: 'architecture-spatial-arts',
    icon: 'landmark',
    family: 'visual-spatial',
    description:
      'Monumental and vernacular architecture, landscape design, interior spatial composition, urban form, and heritage conservation.',
    academicIntroduction:
      'Volume XI studies the art of shaping inhabited space through structure, proportion, climate wisdom, and natural light. From carved stone sanctuaries and passive earthen dwellings to timber pavilions and civic landscapes, this volume explores how built environments express cultural cosmology and human shelter.',
    aboutVolume:
      'This volume covers architectural history, structural tectonics, vernacular building traditions, landscape and garden art, interior spatial craft, urban morphology, and historic monument conservation across diverse climatic and cultural contexts.',
    scopeNote:
      'Covers architectural proportion, vernacular craft, sacred and civic structures, landscape art, and spatial conservation.',
    knowledgeAreas: [
      'Vernacular, earthen, timber, and climate-responsive architecture',
      'Sacred geometry, monumental masonry, and civic space',
      'Landscape architecture, garden treatises, and courtyard craft',
      'Interior architectural surfaces, daylighting, and acoustics',
      'Urban morphology and architectural heritage conservation',
    ],
    imageAlt: 'Heritage stone architectural courtyard illuminated by natural daylight',
    imageCaption: 'Plate XI — Architectural courtyard proportions and daylight representing Volume XI.',
    relatedVolumeIds: ['artopedia-vol-01', 'artopedia-vol-13', 'artopedia-vol-15'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-12',
    order: 12,
    romanNumeral: 'XII',
    title: 'Digital & New Media Arts',
    shortTitle: 'Digital & New Media',
    slug: 'digital-new-media-arts',
    icon: 'cpu',
    family: 'media-emerging',
    description:
      'Generative aesthetics, interactive installations, projection art, computational imagery, virtual environments, and time-based media.',
    academicIntroduction:
      'Volume XII documents artistic creation mediated by computation, electronic light, networked systems, and responsive environments. Tracing a lineage from early mechanical plotters and experimental video art to spatial projections and algorithmic forms, this volume situates digital practice within broader art history.',
    aboutVolume:
      'This volume covers generative and algorithmic imagery, interactive museum installations, kinetic light sculpture, 3D digital modelling, motion graphics, and the archival preservation of software-based and electronic artworks.',
    scopeNote:
      'Covers computational art, interactive media, projection design, kinetic light installations, and digital preservation.',
    knowledgeAreas: [
      'Algorithmic, procedural, and generative visual systems',
      'Interactive installations, sensors, and spatial projection',
      'Video art, expanded cinema, and kinetic motion design',
      'Digital sculpting, virtual spaces, and spatial sound',
      'Archival conservation of time-based and electronic media',
    ],
    imageAlt: 'Minimalist museum gallery displaying geometric light projection and kinetic glass prism installation',
    imageCaption: 'Plate XII — Contemporary spatial light and glass installation representing Volume XII.',
    relatedVolumeIds: ['artopedia-vol-06', 'artopedia-vol-07', 'artopedia-vol-15'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-13',
    order: 13,
    romanNumeral: 'XIII',
    title: 'Applied & Decorative Arts',
    shortTitle: 'Applied & Decorative',
    slug: 'applied-decorative-arts',
    icon: 'gem',
    family: 'craft-culture',
    description:
      'Furniture design, jewelry, ceremonial objects, mosaic, architectural ornament, and functional aesthetics shaping everyday environments.',
    academicIntroduction:
      'Volume XIII examines the union of beauty and utility across domestic, ceremonial, and architectural objects. Spanning carved furniture, precious lapidary work, inlaid pietra dura, ceramic tableware, and ornamental relief, this volume explores how decorative design elevates everyday human experience.',
    aboutVolume:
      'This volume encompasses industrial and studio furniture, jewelry and metalsmithing, mosaic and ceramic tilework, architectural ornament, bookbinding, and design movements that reshaped decorative aesthetics from antiquity through modern functionalism.',
    scopeNote:
      'Covers functional object design, jewelry, decorative ornament, domestic vessels, and historical design movements.',
    knowledgeAreas: [
      'Furniture craft, cabinetry, and functional object design',
      'Jewelry, gem cutting, enamelling, and precious metalwork',
      'Mosaic, glazed tilework, and inlaid stone ornament',
      'Ceremonial vessels, tableware, and domestic craft objects',
      'Historical decorative movements and industrial design heritage',
    ],
    imageAlt: 'Sculptural ceramic and decorative craft objects arranged in soft studio lighting',
    imageCaption: 'Plate XIII — Sculptural ceramic and decorative forms representing Volume XIII.',
    relatedVolumeIds: ['artopedia-vol-08', 'artopedia-vol-09', 'artopedia-vol-11'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-14',
    order: 14,
    romanNumeral: 'XIV',
    title: 'Cultural, Folk & Indigenous Arts',
    shortTitle: 'Cultural & Indigenous',
    slug: 'cultural-folk-indigenous-arts',
    icon: 'globe',
    family: 'craft-culture',
    description:
      'Living community traditions, ritual earth murals, ancestral iconography, ceremonial attire, and intangible cultural heritage worldwide.',
    academicIntroduction:
      'Volume XIV centers the living creative traditions stewarded by indigenous, rural, and regional communities across every continent. From ritual earth murals and narrative scroll paintings to ancestral woodcarving and seasonal festival arts, this volume honors art integrated with land, kinship, cosmology, and collective memory.',
    aboutVolume:
      'This volume documents community-rooted visual, musical, textile, and ceremonial art forms alongside ethical approaches to intangible cultural heritage preservation. Emphasis is placed on ecological pigments, intergenerational transmission, and cultural sovereignty.',
    scopeNote:
      'Covers regional folk traditions, indigenous art forms, ritual visual culture, and intangible heritage stewardship.',
    knowledgeAreas: [
      'Ritual mural painting, earth pigments, and floor iconography',
      'Indigenous visual cosmologies and narrative scroll lineages',
      'Ancestral carving, mask making, and natural fiber basketry',
      'Seasonal festival arts, community theatre, and folk song',
      'Cultural stewardship and intangible heritage documentation',
    ],
    imageAlt: 'Traditional handcrafted textiles and regional folk artifacts in curatorial presentation',
    imageCaption: 'Plate XIV — Regional handcrafted textiles and cultural artifacts representing Volume XIV.',
    relatedVolumeIds: ['artopedia-vol-02', 'artopedia-vol-08', 'artopedia-vol-09'],
  }),
  buildVolumeCore({
    id: 'artopedia-vol-15',
    order: 15,
    romanNumeral: 'XV',
    title: 'Interdisciplinary & Emerging Arts',
    shortTitle: 'Interdisciplinary Arts',
    slug: 'interdisciplinary-emerging-arts',
    icon: 'layers',
    family: 'media-emerging',
    description:
      'Ecological art, social practice, art-science collaboration, cross-sensory installations, and evolving hybrid creative practices.',
    academicIntroduction:
      'Volume XV maps the frontiers where artistic disciplines converge with ecology, architecture, technology, and civic inquiry. Examining land art, participatory social practice, bio-material research, and multisensory installations, this volume tracks how contemporary creators expand the boundaries of what art can inquire into and transform.',
    aboutVolume:
      'This volume investigates hybrid practices that intentionally cross conventional disciplinary borders. Its scope spans ecological restoration art, collaborative public projects, experimental curatorial studies, cross-sensory performance, and research-driven studio methodologies.',
    scopeNote:
      'Covers cross-disciplinary art, ecological and land art, social practice, art-science research, and curatorial inquiry.',
    knowledgeAreas: [
      'Ecological art, land art, and environmental material inquiry',
      'Art-science collaboration and living bio-material research',
      'Socially engaged practice and participatory public art',
      'Cross-sensory performance and hybrid spatial installations',
      'Contemporary curatorial frameworks and archival research',
    ],
    imageAlt: 'Contemporary museum exhibition hall showcasing cross-disciplinary spatial artworks',
    imageCaption: 'Plate XV — Contemporary exhibition space representing Volume XV.',
    relatedVolumeIds: ['artopedia-vol-11', 'artopedia-vol-12', 'artopedia-vol-01'],
  }),
].sort((a, b) => a.order - b.order);

export const LEGACY_VOLUME_SLUG_ALIAS: Record<string, string> = {
  'visual-and-fine-arts': 'visual-fine-arts',
  'music-and-sound-arts': 'music-sound-arts',
  'dance-and-movement-arts': 'dance-movement-arts',
  'theatre-and-dramatic-arts': 'theatre-dramatic-arts',
  'literature-and-literary-arts': 'literature-literary-arts',
  'photography-and-imaging-arts': 'photography-imaging-arts',
  'film-and-cinematic-arts': 'film-cinematic-arts',
  'crafts-and-artisan-arts': 'crafts-artisan-arts',
  'fashion-and-textile-arts': 'fashion-textile-arts',
  'graphic-and-communication-arts': 'graphic-communication-arts',
  'architecture-and-spatial-arts': 'architecture-spatial-arts',
  'digital-and-new-media-arts': 'digital-new-media-arts',
  'applied-and-decorative-arts': 'applied-decorative-arts',
  'cultural-folk-and-indigenous-arts': 'cultural-folk-indigenous-arts',
  'interdisciplinary-and-emerging-arts': 'interdisciplinary-emerging-arts',
};
