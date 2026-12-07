/**
 * Curated Starter Sample Dataset for Artopedia – Global Encyclopedia of Arts.
 * Uses existing ArtistOcean CreativeCategory IDs and canonical Country IDs
 * from ARTOPEDIA_COUNTRIES. Every record is clearly marked isSampleRecord: true
 * to distinguish initial sample entries from admin-authored entries.
 *
 * Pure TypeScript — zero static asset imports so it runs identically in Node (tsx) and Vite.
 */
import type { ArtopediaArtFormRecord } from '../types/artopediaCmsTypes.ts';

const SEED_TIMESTAMP = '2026-04-01T00:00:00.000Z';

export const ARTOPEDIA_STARTER_ART_FORMS: ArtopediaArtFormRecord[] = [
  {
    id: 'ao-artform-madhubani-painting',
    slug: 'madhubani-painting',
    name: 'Madhubani Painting',
    alternativeNames: ['Mithila Painting', 'मधुबनी चित्रकला'],
    originCountryId: 'AO-CTY-IND',
    countryIds: ['AO-CTY-IND', 'AO-CTY-NPL'],
    regionalScopeNote:
      'Originated in the Mithila region of Bihar, India, and also traditionally practised across neighbouring Mithila communities in southern Nepal.',
    disciplineIds: ['Visual Art'],
    shortDescription:
      'Vibrant folk painting from the Mithila region noted for intricate natural-pigment brushwork, sacred nature motifs, and double-line geometric borders.',
    detailedDescription:
      'Madhubani painting—traditionally called Mithila art—developed over centuries among women artists in the Mithila region of Bihar, India, and neighbouring plains of Nepal. Originally painted onto freshly plastered clay walls and floors of homes during weddings and seasonal festivals, it transitioned onto handmade paper and cloth in the mid-twentieth century while retaining its dense rhythmic patterning and narrative symbolism.',
    coverImage: '/src/assets/images/artopedia_madhubani_painting_1796235228454.jpg',
    coverImageAlt: 'Traditional Madhubani Mithila folk painting on handmade paper with twin peacocks, lotus blossoms, and double-line borders',
    galleryImages: [
      {
        id: 'gal-madhubani-1',
        url: '/src/assets/images/artopedia_madhubani_painting_1796235228454.jpg',
        caption: 'Bharni and Kachni linework with lotus and peacock motifs framed by geometric borders.',
        altText: 'Madhubani painting detail on handmade paper',
      },
    ],
    visualCharacteristics: {
      summary:
        'Flat, unshaded compositions filled edge-to-edge with floral, aquatic, cosmic, and mythological forms—leaving almost no blank surface.',
      coloursAndPatterns:
        'Earthy mineral and botanical pigments in indigo, turmeric yellow, sindoor vermilion, ochre, and lampblack soot, accented by hatching, dots, and repeating floral borders.',
      shapesAndComposition:
        'Enclosing double-line borders (kachni hatching or zigzag borders) surrounding symmetrical central subjects such as lotuses, fish, peacocks, or ritual chambers (kohbar).',
      materialsAndStyle:
        'Historically natural pigments bound with gum arabic on cow-dung-washed clay walls or handmade paper; distinct styles include Bharni (colour-filled), Kachni (fine linework), Tantrik, Godna, and Kohbar.',
    },
    materialsAndTechniques:
      'Artists historically prepared pigments from crushed leaves, turmeric, soot, ochre clay, and mahua flowers, applying outlines with bamboo twigs wrapped in cotton, matchsticks, or fine reed nibs rather than soft bristles.',
    culturalAndHistoricalContext:
      'Long transmitted across generations of women artists in Mithila households, Madhubani art marks auspicious rites of passage, seasonal harvests, and local folk narratives. After the 1966–1968 Bihar drought relief initiative encouraged artists to paint on handmade paper, Mithila art gained wide national and international museum recognition.',
    regionalVariations:
      'Sub-styles correspond to distinct Mithila communities and villages around Jitwarpur and Ranti, ranging from bold colour blocks (Bharni) to delicate monochrome or two-tone penwork (Kachni).',
    relatedArtFormIds: ['ao-artform-warli-painting', 'ao-artform-tanjore-painting'],
    sourceReferences: [
      {
        id: 'ref-madhubani-1',
        title: 'Mithila Paintings Collection & Archival Catalogue',
        authorOrInstitution: 'Crafts Museum (National Handicrafts and Handlooms Museum), New Delhi',
        notes: 'Documented collection of Bharni, Kachni, and Kohbar works from Bihar.',
      },
      {
        id: 'ref-madhubani-2',
        title: 'Living Traditions of Mithila Painting',
        authorOrInstitution: 'Indira Gandhi National Centre for the Arts (IGNCA)',
        notes: 'Ethnographic documentation of natural pigment preparation and ritual wall painting.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-warli-painting',
    slug: 'warli-painting',
    name: 'Warli Painting',
    alternativeNames: ['वारली चित्रकला', 'Chauk Wall Painting'],
    originCountryId: 'AO-CTY-IND',
    countryIds: ['AO-CTY-IND'],
    regionalScopeNote:
      'Indigenous mural tradition of the Warli Adivasi communities living in the North Sahyadri hills of Maharashtra and neighbouring border districts of Gujarat.',
    disciplineIds: ['Visual Art'],
    shortDescription:
      'Minimalist white rice-paste mural art painted on deep earthen mud walls using basic triangles, circles, and squares to depict community life.',
    detailedDescription:
      'Warli painting is an indigenous wall-painting tradition of the Warli people of western India. Rooted in agrarian life and sacred seasonal rhythms, Warli compositions communicate scenes of sowing, harvest, forest wildlife, and communal dance using an austere geometric vocabulary—two triangles joined at their apex for human bodies, circles for sun and moon, and rhythmic squares for ritual frames.',
    coverImage: '/src/assets/images/artopedia_warli_painting_1796235229674.jpg',
    coverImageAlt: 'Warli white rice-paste tribal painting on a terracotta mud wall showing concentric Tarpa dancers and sun motifs',
    galleryImages: [
      {
        id: 'gal-warli-1',
        url: '/src/assets/images/artopedia_warli_painting_1796235229674.jpg',
        caption: 'Tarpa spiral dance rendered in white rice paste on ochre clay plaster.',
        altText: 'Warli Tarpa circular dance mural',
      },
    ],
    visualCharacteristics: {
      summary:
        'Lively narrative scenes built exclusively from elementary geometric forms in stark white against an unbleached terracotta clay ground.',
      coloursAndPatterns:
        'Monochromatic crisp white rice-paste pigment contrasting sharply against deep reddish-brown red-ochre (geru) mud plaster and geometric triangular borders.',
      shapesAndComposition:
        'Double inverted triangles forming human and animal torsos, radiating solar spirals, and concentric circular rings representing the Tarpa community dance.',
      materialsAndStyle:
        'Traditionally painted onto earthen walls treated with cow dung and red ochre using chewed bamboo-twig brushes dipped in ground rice paste mixed with water and natural gum.',
    },
    materialsAndTechniques:
      'Inside village dwellings, women plaster the mud wall with red clay to form a dark matte ground. Using a fine frayed bamboo stick, they draw freehand dotted borders and fluid white figures in rice-flour paste.',
    culturalAndHistoricalContext:
      'Central to Warli heritage is the marriage wall mural (Lagnachauk) painted around a central square framing the fertility deity Palaghata. In the 1970s, master artist Jivya Soma Mashe helped carry the tradition onto canvas and paper while preserving its spiritual visual grammar.',
    regionalVariations:
      'Distinct mural traditions appear across Palghar, Dahanu, Jawhar, and Talasari in Maharashtra as well as adjoining southern Gujarat valleys.',
    relatedArtFormIds: ['ao-artform-madhubani-painting', 'ao-artform-tanjore-painting'],
    sourceReferences: [
      {
        id: 'ref-warli-1',
        title: 'Warli Tribal Art Archives',
        authorOrInstitution: 'Tribal Cultural Research and Training Institute, Maharashtra',
        notes: 'Documentation of Chauk motifs, Tarpa dance iconography, and natural binders.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-tanjore-painting',
    slug: 'tanjore-painting',
    name: 'Tanjore Painting',
    alternativeNames: ['Thanjavur Painting', 'தஞ்சாவூர் ஓவியம்', 'Palagai Padam'],
    originCountryId: 'AO-CTY-IND',
    countryIds: ['AO-CTY-IND'],
    regionalScopeNote:
      'Classical South Indian panel painting tradition born in Thanjavur, Tamil Nadu.',
    disciplineIds: ['Visual Art', 'Craft'],
    shortDescription:
      'Classical South Indian devotional painting celebrated for sculpted relief gesso work, gleaming 22k gold leaf foil, and gem-studded ornamental arches.',
    detailedDescription:
      'Tanjore (Thanjavur) painting emerged in the royal courts of the Nayaks and later flourished under the Maratha rulers of Thanjavur in Tamil Nadu between the sixteenth and nineteenth centuries. Known locally as Palagai Padam ("picture on a wooden plank"), these opulent devotional panels combine vivid mineral brushwork with three-dimensional limestone relief, luminous gold leaf, and uncut or faceted stones.',
    coverImage: '/src/assets/images/artopedia_tanjore_painting_1796235230654.jpg',
    coverImageAlt: 'Tanjore painting detail with raised gilded gold leaf arch, red mineral ground, and gem inlays on carved teakwood',
    galleryImages: [
      {
        id: 'gal-tanjore-1',
        url: '/src/assets/images/artopedia_tanjore_painting_1796235230654.jpg',
        caption: 'Embossed gold-foil arch studded with red and green stones on seasoned wood.',
        altText: 'Tanjore gold leaf and stone inlay detail',
      },
    ],
    visualCharacteristics: {
      summary:
        'Iconic frontal figures framed beneath ornate temple-like arches in high-relief gilt and jewelled surface texture.',
      coloursAndPatterns:
        'Warm crimson-vermilion, deep sapphire blue, forest green, and brilliant reflective 22-karat gold foil framing floral pilasters.',
      shapesAndComposition:
        'Balanced symmetrical composition anchored by a central arched shrine (prabhavali) and rounded, expressive anatomical contours.',
      materialsAndStyle:
        'Jackfruit or teak wooden board, unbleached cotton cloth pasted with tamarind-seed paste, chalk-powder muck relief paste, genuine gold leaf, and semi-precious/Jaipur glass stones.',
    },
    materialsAndTechniques:
      'Artisans paste fine cloth onto seasoned wood and coat it with limestone chalk paste. After sketching the composition, raised paste (sukkhan/muck) is piped along arches, crowns, and jewellery, embedded with stones, overlaid with thin gold foil, and finished in glowing mineral pigments.',
    culturalAndHistoricalContext:
      'Protected by a Geographical Indication (GI) registration for Thanjavur, the craft synthesises South Indian temple mural traditions with Deccani and Maratha court aesthetics, historically serving both palace shrines and domestic prayer rooms.',
    regionalVariations:
      'Closely related regional school includes Mysuru (Mysore) traditional painting, which uses flatter gesso work and finer gold lines compared to Thanjavur’s bold jewel-inlaid relief.',
    relatedArtFormIds: ['ao-artform-madhubani-painting', 'ao-artform-warli-painting'],
    sourceReferences: [
      {
        id: 'ref-tanjore-1',
        title: 'South Indian Painting & Thanjavur Collections',
        authorOrInstitution: 'Government Museum Chennai & Victoria and Albert Museum',
        notes: 'Historical panel paintings from Maratha-period Thanjavur workshops.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-ukiyo-e',
    slug: 'ukiyo-e',
    name: 'Ukiyo-e',
    alternativeNames: ['浮世絵', 'Pictures of the Floating World', 'Nishiki-e'],
    originCountryId: 'AO-CTY-JPN',
    countryIds: ['AO-CTY-JPN'],
    regionalScopeNote:
      'Developed in Edo (modern Tokyo), Kyoto, and Osaka during Japan’s Edo period (1603–1868).',
    disciplineIds: ['Visual Art'],
    shortDescription:
      'Japanese Edo-period woodblock print tradition capturing landscapes, kabuki theatre actors, folklore, and urban daily life in crisp ink and colour.',
    detailedDescription:
      'Ukiyo-e ("pictures of the floating world") flourished across urban Japan from the seventeenth to nineteenth centuries. Produced through an extraordinary collaboration between a publisher, a designer-painter, a master woodblock carver, and a printer, multi-block nishiki-e colour prints made expressive fine art widely accessible and later inspired European Japonisme and Impressionism.',
    coverImage: '/src/assets/images/artopedia_ukiyo_e_print_1796235231322.jpg',
    coverImageAlt: 'Japanese Ukiyo-e polychrome woodblock print on textured washi paper depicting blue sea swells, bridge, and snow-capped peak',
    galleryImages: [
      {
        id: 'gal-ukiyoe-1',
        url: '/src/assets/images/artopedia_ukiyo_e_print_1796235231322.jpg',
        caption: 'Polychrome woodblock print with Prussian blue gradations and crisp sumi keyblock lines.',
        altText: 'Ukiyo-e landscape woodblock print',
      },
    ],
    visualCharacteristics: {
      summary:
        'Clean calligraphic black outlines enclosing flat or smoothly gradated planes of saturated mineral and organic colour.',
      coloursAndPatterns:
        'Prussian blue (bero-ai), indigo, iron red, dayflower blue, and subtle bokashi colour gradations printed onto absorbent mulberry paper.',
      shapesAndComposition:
        'Asymmetric framing, bold diagonals, flattened perspective, and dramatic foreground-to-background cropping.',
      materialsAndStyle:
        'Carved wild mountain cherry (yamazakura) woodblocks hand-rubbed with water-based pigments and rice paste onto handmade kozo washi paper using a bamboo baren.',
    },
    materialsAndTechniques:
      'The artist’s master drawing is pasted onto a cherrywood block and carved in relief to produce the black keyblock (omohan). Separate colour blocks are then carved for each hue, aligned via carved corner registration marks (kento), and hand-burnished sheet by sheet with a circular baren pad.',
    culturalAndHistoricalContext:
      'Masters such as Kitagawa Utamaro, Katsushika Hokusai, and Utagawa Hiroshige elevated woodblock printing from theatrical playbills and urban portraits into iconic landscape series celebrated worldwide.',
    regionalVariations:
      'Edo prints favoured bold theatrical portraits and landscapes, whereas Kamigata prints (Kyoto and Osaka) developed distinct literary and actor-portrait styles.',
    relatedArtFormIds: ['ao-artform-sumi-e', 'ao-artform-kabuki', 'ao-artform-origami'],
    sourceReferences: [
      {
        id: 'ref-ukiyoe-1',
        title: 'Japanese Woodblock Prints Collection (Ukiyo-e)',
        authorOrInstitution: 'Tokyo National Museum & The Metropolitan Museum of Art',
        notes: 'Catalogued Edo-period nishiki-e keyblock and colour-registration studies.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-sumi-e',
    slug: 'sumi-e',
    name: 'Sumi-e',
    alternativeNames: ['墨絵', 'Suibokuga', '水墨画'],
    originCountryId: 'AO-CTY-JPN',
    countryIds: ['AO-CTY-JPN'],
    regionalScopeNote:
      'Monochrome ink-wash painting tradition developed in Japan (closely related in medium to Chinese ink wash painting, shuimohua, from which it drew early Zen monastic inspiration).',
    disciplineIds: ['Visual Art'],
    shortDescription:
      'Expressive Japanese monochrome ink wash painting capturing bamboo, landscapes, and quiet nature through tonal ink gradations and empty space.',
    detailedDescription:
      'Sumi-e (literally "ink picture", or suibokuga, "water-ink painting") distills nature into fluid gradations of black pine-soot ink and unblemished negative space (ma). Introduced to Japan through Zen Buddhist exchanges during the Kamakura and Muromachi periods, it became one of the country’s defining meditative visual arts.',
    coverImage: '/src/assets/images/artopedia_sumi_e_ink_1796235231486.jpg',
    coverImageAlt: 'Japanese Sumi-e monochrome ink wash painting of bamboo and misty mountains on rice paper beside brush and slate inkstone',
    galleryImages: [
      {
        id: 'gal-sumie-1',
        url: '/src/assets/images/artopedia_sumi_e_ink_1796235231486.jpg',
        caption: 'Graded carbon-ink bamboo brushwork with red artist seal, brush, and inkstone.',
        altText: 'Sumi-e bamboo painting and brush',
      },
    ],
    visualCharacteristics: {
      summary:
        'Spontaneous, unretouched brushstrokes balancing dense velvety black ink against misty grey washes and breathing white paper.',
      coloursAndPatterns:
        'Monochrome palette ranging from deep lustrous black to pale silver mist, typically signed with a small vermilion cinnabar seal stamp.',
      shapesAndComposition:
        'Asymmetric balance where unpainted blank paper actively suggests sky, fog, water, or silence.',
      materialsAndStyle:
        'Pine-soot sumi inkstick ground with water on stone, absorbent mulberry washi or silk, and tapered animal-hair bamboo brushes.',
    },
    materialsAndTechniques:
      'Artists grind solid sumi inksticks in water on an inkstone to control ink density, load the brush from tip to belly for multi-tone strokes (chokuhitsu / sokuhitsu), and execute each stroke without erasure or overpainting.',
    culturalAndHistoricalContext:
      'Mastered by Zen monk-painters such as Sesshū Tōyō in the fifteenth century and Hasegawa Tōhaku in the sixteenth, sumi-e treats brushstroke energy and stillness as direct expressions of mind and breath.',
    regionalVariations:
      'Includes spare Zen haiga sketches, monumental screen landscapes of the Kanō and Hasegawa schools, and literati Nanga brushwork.',
    relatedArtFormIds: ['ao-artform-chinese-ink-painting', 'ao-artform-ukiyo-e'],
    sourceReferences: [
      {
        id: 'ref-sumie-1',
        title: 'Suibokuga: Ink Painting of the Muromachi Period',
        authorOrInstitution: 'Kyoto National Museum',
        notes: 'Monograph and collection records covering Sesshū Tōyō and ink-wash aesthetics.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-origami',
    slug: 'origami',
    name: 'Origami',
    alternativeNames: ['折り紙', 'Origata', '折形'],
    originCountryId: 'AO-CTY-JPN',
    countryIds: ['AO-CTY-JPN'],
    regionalScopeNote:
      'Japanese paper-folding tradition encompassing ceremonial origata wrapping and recreational sculptural folding, while paper folding also evolved historically in East Asia and Europe.',
    disciplineIds: ['Craft', 'Visual Art'],
    shortDescription:
      'Traditional Japanese art of folding crisp sheets of paper into cranes, ceremonial forms, and intricate geometric sculptures without cutting or glue.',
    detailedDescription:
      'Origami—from ori (folding) and kami (paper)—transforms an uncut flat square sheet into three-dimensional birds, flora, ceremonial wrappers, and mathematical polyhedra through disciplined sequences of mountain and valley creases.',
    coverImage: 'plate:origami',
    coverImageAlt: 'Archival specimen plate illustrating folded paper crane geometry and mountain-valley crease lines on warm washi paper',
    galleryImages: [
      {
        id: 'gal-origami-1',
        url: 'plate:origami',
        caption: 'Geometric crease study and traditional folded crane (Orizuru) proportions.',
        altText: 'Origami geometric crane plate',
      },
    ],
    visualCharacteristics: {
      summary:
        'Crisp faceted planes, sharp edge intersections, and delicate light-and-shadow contrast across layered paper thickness.',
      coloursAndPatterns:
        'Muted natural ivory washi, vermilion, indigo chiyogami woodblock-patterned papers, or stark single-hue sheets.',
      shapesAndComposition:
        'Faceted geometric triangles, radial folds, pleated tessellations, and balanced sculptural balance.',
      materialsAndStyle:
        'Kozo or gampi mulberry washi paper, kami square sheets, bone folders for crisp creasing, and wet-folding techniques pioneered in the twentieth century.',
    },
    materialsAndTechniques:
      'Starting typically from an exact square without scissors or adhesive, folders execute valley folds, mountain folds, reverse folds, and squash folds to lock structural tension across layered facets.',
    culturalAndHistoricalContext:
      'Ceremonial origata paper wrapping in samurai etiquette dates back to the Muromachi period, while recreational figures like the paper crane (orizuru) appear in the 1797 treatise Sembazuru Orikata. Modern master Akira Yoshizawa later established universal folding diagram notation.',
    regionalVariations:
      'Includes classical ceremonial Origata, modular Kusudama spheres, and contemporary computational origami.',
    relatedArtFormIds: ['ao-artform-ukiyo-e', 'ao-artform-kabuki'],
    sourceReferences: [
      {
        id: 'ref-origami-1',
        title: 'Hiden Sembazuru Orikata (1797) & Japanese Paper Craft Archives',
        authorOrInstitution: 'Nippon Origami Association & Victoria and Albert Museum',
        notes: 'Historical documentation of Edo-period crane folding and ceremonial origata.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-kabuki',
    slug: 'kabuki',
    name: 'Kabuki',
    alternativeNames: ['歌舞伎'],
    originCountryId: 'AO-CTY-JPN',
    countryIds: ['AO-CTY-JPN'],
    regionalScopeNote:
      'Classical Japanese stage theatre developed in Kyoto and Edo during the early seventeenth century.',
    disciplineIds: ['Theatre', 'Dance'],
    shortDescription:
      'Classical Japanese dance-drama famed for stylised mie poses, dramatic kumadori makeup, revolving stages, and live shamisen accompaniment.',
    detailedDescription:
      'Kabuki blends music, choreographed movement, visual spectacle, and historical or domestic drama. Inscribed by UNESCO as Intangible Cultural Heritage, Kabuki stages are celebrated for expressive kumadori face painting, sculpted silk costumes, hanamichi walkways extending directly through the audience, and commanding freeze-frame mie poses.',
    coverImage: 'plate:kabuki',
    coverImageAlt: 'Editorial illustration of Kabuki kumadori stage makeup geometry in vermilion and sumi ink lines',
    galleryImages: [
      {
        id: 'gal-kabuki-1',
        url: 'plate:kabuki',
        caption: 'Kumadori expressive line geometry paired with classical curtain stripes (Jōshiki-maku).',
        altText: 'Kabuki stage visual motif study',
      },
    ],
    visualCharacteristics: {
      summary:
        'Heightened theatrical colour, exaggerated facial linework, and sculptural silhouettes framed by bold curtain stripes.',
      coloursAndPatterns:
        'Persimmon orange, green, and black stage curtains; crimson and indigo kumadori makeup veins; richly embroidered brocade kimono.',
      shapesAndComposition:
        'Dynamic asymmetrical stage freezes (mie) accented by crossed eyes, extended limbs, and dramatic costume fans.',
      materialsAndStyle:
        'Layered silk costumes, handcrafted wigs, shamisen and taiko percussion ensembles, and mechanical stage trapdoors (seri) and turntables (mawari-butai).',
    },
    materialsAndTechniques:
      'Performers undergo lifelong physical, vocal, and dance training to master codified kata gestures, rapid onstage costume transformations (hikinuki), and choreographed entrances along the hanamichi runway.',
    culturalAndHistoricalContext:
      'Originating in Kyoto around 1603 with Izumo no Okuni’s avant-garde dances, Kabuki evolved into a sophisticated urban art form featuring playwrights such as Chikamatsu Monzaemon and hereditary acting lineages.',
    regionalVariations:
      'Edo’s bold Aragoto ("rough style") heroes contrast with Kyoto-Osaka’s lyrical Wagoto ("soft style") domestic romances.',
    relatedArtFormIds: ['ao-artform-ukiyo-e', 'ao-artform-origami'],
    sourceReferences: [
      {
        id: 'ref-kabuki-1',
        title: 'Kabuki Theatre — UNESCO Intangible Cultural Heritage Dossier',
        authorOrInstitution: 'UNESCO & National Theatre of Japan',
        notes: 'Inscribed on the Representative List of the Intangible Cultural Heritage of Humanity.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-mexican-muralism',
    slug: 'mexican-muralism',
    name: 'Mexican Muralism',
    alternativeNames: ['Muralismo Mexicano'],
    originCountryId: 'AO-CTY-MEX',
    countryIds: ['AO-CTY-MEX'],
    regionalScopeNote:
      'Monumental public art movement launched in Mexico in the 1920s following the Mexican Revolution.',
    disciplineIds: ['Visual Art'],
    shortDescription:
      'Monumental Mexican public mural movement portraying indigenous heritage, civic history, and everyday workers across civic buildings and courtyards.',
    detailedDescription:
      'Emerging in the aftermath of the Mexican Revolution, Mexican Muralism turned public ministries, schools, and university walls into open-air visual histories. Led by Diego Rivera, José Clemente Orozco, David Alfaro Siqueiros, and their contemporaries, the movement revived buon fresco and experimental industrial paints to bring art directly to the public.',
    coverImage: 'plate:mexican-muralism',
    coverImageAlt: 'Monumental architectural mural composition study inspired by twentieth-century Mexican public fresco panels',
    galleryImages: [
      {
        id: 'gal-mural-1',
        url: 'plate:mexican-muralism',
        caption: 'Monumental architectural wall-panel rhythm combining pre-Hispanic stone geometries and civic narrative planes.',
        altText: 'Mexican Muralism architectural study',
      },
    ],
    visualCharacteristics: {
      summary:
        'Dense, heroic human figures integrated with architectural arches, Mesoamerican motifs, and sweeping historical narratives.',
      coloursAndPatterns:
        'Earthy fresco reds, deep cobalt, ochre, jade green, and stark charcoal contours.',
      shapesAndComposition:
        'Dynamic multi-perspective compositions calibrated to wrap around stairwells, vaulted ceilings, and courtyard colonnades.',
      materialsAndStyle:
        'True lime fresco (buon fresco) painted on wet plaster alongside encaustic wax and pyroxylin industrial pigments.',
    },
    materialsAndTechniques:
      'Muralists prepared multi-layer lime-sand plaster walls, transferred full-scale charcoal cartoons onto damp plaster, and applied earth pigments that bonded chemically into stone as the lime dried.',
    culturalAndHistoricalContext:
      'Commissioned under Secretary of Public Education José Vasconcelos beginning in 1921, Mexican Muralism reshaped twentieth-century public art across Latin America and internationally, uniting pre-Hispanic iconography with modern social realism.',
    regionalVariations:
      'Major architectural cycles survive across Mexico City (Palacio Nacional, Secretaría de Educación Pública, UNAM) and Guadalajara (Hospicio Cabañas).',
    relatedArtFormIds: ['ao-artform-alebrijes'],
    sourceReferences: [
      {
        id: 'ref-mural-1',
        title: 'Mexican Muralism: Public Works & Conservation Archives',
        authorOrInstitution: 'Instituto Nacional de Bellas Artes y Literatura (INBAL), Mexico',
        notes: 'Catalogued public fresco cycles in Mexico City and Jalisco.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-alebrijes',
    slug: 'alebrijes',
    name: 'Alebrijes',
    alternativeNames: ['Alebrijes de Cartonería', 'Tallas de Madera de Oaxaca'],
    originCountryId: 'AO-CTY-MEX',
    countryIds: ['AO-CTY-MEX'],
    regionalScopeNote:
      'Originated in Mexico City’s papier-mâché cartonería workshops (Pedro Linares) and blossomed into carved copal-wood traditions in Oaxaca.',
    disciplineIds: ['Craft', 'Visual Art'],
    shortDescription:
      'Imaginative Mexican folk sculptures blending fantastical composite creatures with intricate dots, fretwork, and saturated hand-painted colour.',
    detailedDescription:
      'Alebrijes are vividly painted, fantastical animal sculptures combining features of real and mythical creatures. First envisioned in papier-mâché by Mexico City cartonero artisan Pedro Linares in the 1930s, the form was later embraced by Zapotec woodcarvers in Oaxaca who sculpt expressive figures from aromatic local copal wood.',
    coverImage: 'plate:alebrijes',
    coverImageAlt: 'Oaxacan Alebrijes specimen plate highlighting geometric Zapotec fretwork dots in turquoise, magenta, and marigold',
    galleryImages: [
      {
        id: 'gal-alebrijes-1',
        url: 'plate:alebrijes',
        caption: 'Intricate geometric dot and grecas fretwork motifs typical of Oaxacan copal-wood painting.',
        altText: 'Alebrijes folk pattern specimen',
      },
    ],
    visualCharacteristics: {
      summary:
        'Chimerical forms covered rhythmically from snout to tail in fine pointillist dots, stripes, and pre-Hispanic step-fret geometry.',
      coloursAndPatterns:
        'Electrifying contrasting palettes of turquoise, magenta, marigold yellow, cobalt, lime, and deep black accents.',
      shapesAndComposition:
        'Twisted horns, winged silhouettes, coiled tails, and expressive curved limbs guided by the natural grain of tree branches.',
      materialsAndStyle:
        'Two principal traditions: wire-armatured cartonería papier-mâché (Mexico City) and hand-carved copal wood (Oaxaca) decorated with acrylic or natural cochineal and indigo pigments.',
    },
    materialsAndTechniques:
      'Oaxacan artisans harvest soft copal branches, carve the animal rough form with machete and pocket knives, cure and sand the dried wood, and paint thousands of tiny dots and grecas patterns using cactus spines and fine brushes.',
    culturalAndHistoricalContext:
      'Craft cooperatives in San Martín Tilcajete, San Antonio Arrazola, and Mexico City sustain entire family ateliers, blending personal dream imagery with ancestral Zapotec textile patterns.',
    regionalVariations:
      'Mexico City cartonería favours towering, dramatic papier-mâché figures, while Oaxacan woodcarvings emphasise organic branch contours and fine surface stippling.',
    relatedArtFormIds: ['ao-artform-mexican-muralism'],
    sourceReferences: [
      {
        id: 'ref-alebrijes-1',
        title: 'Cartonería & Oaxacan Woodcarving Craft Collections',
        authorOrInstitution: 'Museo de Arte Popular (MAP), Mexico City',
        notes: 'Exhibition archives documenting Pedro Linares cartonería and Oaxaca copal wood traditions.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-chinese-ink-painting',
    slug: 'chinese-ink-painting',
    name: 'Chinese Ink Painting',
    alternativeNames: ['Shuimohua', '水墨畫', 'Guohua'],
    originCountryId: 'AO-CTY-CHN',
    countryIds: ['AO-CTY-CHN'],
    regionalScopeNote:
      'Originated in China over two millennia and exerted foundational influence on East Asian brush-ink painting traditions across neighbouring countries.',
    disciplineIds: ['Visual Art'],
    shortDescription:
      'Classical Chinese brush-and-ink painting tradition uniting misty mountain landscapes, calligraphy, poetry, and vermilion seals on xuan paper.',
    detailedDescription:
      'Chinese ink painting (shuimohua) treats ink and brush line as both descriptive medium and philosophical reflection. Guided by Xie He’s sixth-century Six Principles—chief among them rhythmic vitality (qiyun shengdong)—artists build layered mountain landscapes (shan shui), bamboo, and bird-and-flower compositions on handscrolls, hanging scrolls, and album leaves.',
    coverImage: 'plate:chinese-ink',
    coverImageAlt: 'Classical Shan Shui Chinese ink mountain landscape plate with atmospheric mist, pine silhouettes, and vermilion seal mark',
    galleryImages: [
      {
        id: 'gal-chineseink-1',
        url: 'plate:chinese-ink',
        caption: 'Three-distance (san yuan) landscape hierarchy pairing ink-wash mist with scholar seal.',
        altText: 'Chinese Ink Painting Shan Shui specimen',
      },
    ],
    visualCharacteristics: {
      summary:
        'Layered mountain peaks rising above mist-filled voids, harmonised with calligraphic brushwork and poetic inscriptions.',
      coloursAndPatterns:
        'Nuanced gradations of pine-soot black ink ("five colours of ink"), occasional subtle mineral mineral greens or ochre washes, and crimson cinnabar seals.',
      shapesAndComposition:
        'Shifting aerial viewpoints (high, deep, and level distance) inviting the viewer’s eye to wander sequentially along mountain paths.',
      materialsAndStyle:
        'The Four Treasures of the Study: animal-hair bamboo brush (bi), pine-soot inkstick (mo), absorbent xuan rice paper or woven silk (zhi), and carved inkstone (yan).',
    },
    materialsAndTechniques:
      'Using brushstrokes shared directly with calligraphy—texture strokes (cunfa) for weathered stone, wet washes for drifting fog, and dry-brush lines for gnarled pines—artists compose works often finished with colophons and carved stone seals.',
    culturalAndHistoricalContext:
      'From Tang and Song dynasty court landscapes by Fan Kuan and Guo Xi to Yuan scholar-amateur literati (wenrenhua), Chinese ink painting cultivated a seamless unity of poetry, calligraphy, painting, and seal carving.',
    regionalVariations:
      'Historical schools span Northern monumental landscapes, Southern lyrical mists, Wu School literati works, and twentieth-century Lingnan and contemporary ink movements.',
    relatedArtFormIds: ['ao-artform-sumi-e', 'ao-artform-ukiyo-e'],
    sourceReferences: [
      {
        id: 'ref-chineseink-1',
        title: 'Shan Shui & Literati Ink Painting Archives',
        authorOrInstitution: 'The Palace Museum, Beijing & The Metropolitan Museum of Art',
        notes: 'Catalogued Song, Yuan, and Ming dynasty handscroll and hanging scroll traditions.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-batik',
    slug: 'batik',
    name: 'Batik',
    alternativeNames: ['Batik Tulis', 'Batik Cap', 'Indonesian Batik'],
    originCountryId: 'AO-CTY-IDN',
    countryIds: ['AO-CTY-IDN'],
    regionalScopeNote:
      'Indonesians developed intricate Javanese canting wax-resist batik traditions recognised by UNESCO (2009); wax-resist dyeing techniques are also practised regionally in Malaysia and across parts of Asia and Africa.',
    disciplineIds: ['Craft', 'Design'],
    shortDescription:
      'Indonesian wax-resist textile dyeing art in which heated beeswax is drawn onto cloth with a copper canting spout before successive dye baths.',
    detailedDescription:
      'Indonesian Batik transforms woven cotton or silk into symbolically layered cloth through an unhurried wax-resist process. Artisans draw protective beeswax patterns line by line using a spouted copper pen (canting) or stamp repeating motifs with a copper block (cap), building intricate geometric and floral designs through repeated dyeing and wax removal.',
    coverImage: '/src/assets/images/artopedia_batik_cloth_1796235232902.jpg',
    coverImageAlt: 'Hand-drawn Indonesian Javanese Batik tulis cotton cloth in indigo and sogan brown beside a traditional copper canting wax pen',
    galleryImages: [
      {
        id: 'gal-batik-1',
        url: '/src/assets/images/artopedia_batik_cloth_1796235232902.jpg',
        caption: 'Javanese parang and kawung indigo-sogan textile paired with copper canting tool.',
        altText: 'Indonesian Batik tulis textile and canting',
      },
    ],
    visualCharacteristics: {
      summary:
        'Crisp multi-layered interlocking motifs with delicate fine wax-crackle veins and symmetrical medallion fields.',
      coloursAndPatterns:
        'Inland court palettes of deep indigo blue, warm earthy sogan brown, and ivory cream; coastal styles burst with crimson, turquoise, and floral gold.',
      shapesAndComposition:
        'Diagonal wave patterns (parang), four-petalled palm medallions (kawung), celestial wings (sido mukti), and coastal floral vines.',
      materialsAndStyle:
        'Fine woven mori cotton or silk, beeswax-paraffin blend (malam), copper canting stylus, and natural indigo, soga bark, or morinda root dyes.',
    },
    materialsAndTechniques:
      'After washing and beating cotton mori cloth, the artisan dips a heated copper canting into molten wax and traces fine dots and outlines on both sides of the fabric. The cloth is immersed in dye, dried, partially re-waxed or scraped for secondary colours, and finally boiled to release all wax.',
    culturalAndHistoricalContext:
      'Inscribed by UNESCO in 2009 as Masterpiece of Oral and Intangible Heritage of Humanity, Indonesian Batik accompanies milestones from cradle slings to weddings and ceremonial dress, encoding philosophy and regional identity in every motif.',
    regionalVariations:
      'Inland royal courts (Yogyakarta, Surakarta) cherish classical earth-toned geometry, while coastal hubs (Pekalongan, Cirebon, Lasem) celebrate cosmopolitan polychrome florals and cloud motifs (mega mendung).',
    relatedArtFormIds: ['ao-artform-kalamkari', 'ao-artform-tanjore-painting'],
    sourceReferences: [
      {
        id: 'ref-batik-1',
        title: 'Indonesian Batik — Representative List of Intangible Cultural Heritage',
        authorOrInstitution: 'UNESCO & Museum Batik Pekalongan',
        notes: 'Inscribed 2009; documentation of canting wax-resist heritage across Java.',
      },
    ],
    publicationStatus: 'published',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ao-artform-kalamkari',
    slug: 'kalamkari',
    name: 'Kalamkari',
    alternativeNames: ['Srikalahasti Kalamkari', 'Machilipatnam Block Kalamkari', 'కలంకారి'],
    originCountryId: 'AO-CTY-IND',
    countryIds: ['AO-CTY-IND'],
    regionalScopeNote:
      'South Indian hand-painted and block-printed natural-dye cotton textile art from Andhra Pradesh and Telangana.',
    disciplineIds: ['Craft', 'Visual Art'],
    shortDescription:
      'Indian hand-drawn or block-printed natural-dye cotton textile art rendered with tamarind-twig pens (kalam) and alum mordants.',
    detailedDescription:
      'Kalamkari—from kalam (pen) and kari (craftsmanship)—is an intricate multi-step cotton dyeing tradition practised across southern India. Sample entry saved as draft for editorial verification in Admin before public release.',
    coverImage: 'plate:kalamkari',
    coverImageAlt: 'Sample Kalamkari natural-dye cotton motif plate with tree-of-life floral scrollwork',
    galleryImages: [],
    visualCharacteristics: {
      summary: 'Warm madder reds, deep indigo, iron-black outlines, and ochre yellows over unbleached milk-treated cotton.',
      coloursAndPatterns: 'Alizarin crimson, indigo blue, myrobalan mustard yellow, and dense floral tree-of-life scrolls.',
      shapesAndComposition: 'Flowing narrative registers and dense Persian-South Indian floral medallions.',
      materialsAndStyle: 'Handspun cotton treated with myrobalan and buffalo milk, iron-jaggery black ink, and natural plant dyes.',
    },
    materialsAndTechniques:
      'Cotton fabric undergoes over a dozen washing, milk-soaking, freehand drawing with a bamboo kalam pen, mordanting, boiling in madder root, and indigo vat dyeing steps.',
    culturalAndHistoricalContext:
      'Historic temple hangings from Srikalahasti and block-printed chintz trade textiles from Machilipatnam carried Indian mordant-dye mastery across Asia and Europe.',
    regionalVariations:
      'Srikalahasti specialises in freehand narrative scroll painting, while Machilipatnam is renowned for carved teakwood block printing.',
    relatedArtFormIds: ['ao-artform-batik', 'ao-artform-madhubani-painting'],
    sourceReferences: [
      {
        id: 'ref-kalamkari-1',
        title: 'Painted and Printed Textiles of South India',
        authorOrInstitution: 'Calico Museum of Textiles, Ahmedabad',
        notes: 'Historical documentation of mordant-dyed Srikalahasti and Machilipatnam cottons.',
      },
    ],
    publicationStatus: 'draft',
    isSampleRecord: true,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
];
