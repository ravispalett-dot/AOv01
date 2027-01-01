import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  PenTool,
  BookOpen,
  Feather,
  Plus,
  Heart,
  Share2,
  X,
  Globe2,
  Maximize2,
  Pencil,
  Trash2,
  Check,
  Upload,
  Copy,
  ExternalLink,
  Eye,
  Grid,
  List,
  Search,
  Sparkles,
  Book,
  FileText,
  Clock,
  Compass,
  AlignLeft,
  Type,
  Sun,
  Moon,
  Coffee,
  Bookmark,
  Languages,
  Scroll,
  ShoppingCart,
  BookMarked,
  Layers,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type WritingFilterType =
  | 'All'
  | 'Publications & Books'
  | 'Poetry'
  | 'Short Story'
  | 'Essay'
  | 'Flash Fiction'
  | 'Screenplay'
  | 'Other';

interface WritingShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
  hideTopCard?: boolean;
}

// Preset museum-grade literature demo items (Poetry, Short Fiction, Essay, Ghazal)
const PRESET_WRITING_ITEMS: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    writingType: 'Poetry' | 'Short Story' | 'Essay' | 'Flash Fiction' | 'Screenplay' | 'Other';
    concept: string;
    description: string;
    content: string;
    wordCount: number;
    readingTimeMinutes: number;
    language: string;
    publishedIn?: string;
    mediaUrl: string;
    circleName: string;
    likesCount: number;
    year: number;
    style: string;
  }
> = [
  {
    id: 'demo-writing-1',
    title: 'The Monsoon Postcard',
    writingType: 'Poetry',
    concept: 'Ancestral Memory, Petrichor & Riparian Longing',
    description:
      'A lyrical meditation on rainfall over Ashtamudi Lake, where monsoon currents unearth childhood echoes and wet clay memories.',
    content: `When the sky bruises purple over Ashtamudi Lake,
the old boatmen fold their palms into the grey tide,
whispering syllables the water has known for three hundred monsoons.

The first drop does not strike the earth;
it strikes the bronze bell of an unpainted verandah,
ringing through the smell of roasted cardamom and wet red clay.

My grandmother used to say:
Rain is only the earth reciting what the clouds forgot to keep.
And so we leave our windows open to the salt-wind,
waiting for the drowned ink of old letters to dry
upon the palms of those who never learned to say farewell.

The water hyacinths part like emerald eyelids,
watching a wooden skiff dissolve into the silver horizon,
leaving no wake,
no signature,
only the slow, rhythmic cadence of water returning to water.`,
    wordCount: 135,
    readingTimeMinutes: 1,
    language: 'English',
    publishedIn: 'Malabar Review of Letters (2024)',
    mediaUrl:
      'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1200&q=80',
    circleName: 'India → Literature & Writing Circle',
    likesCount: 184,
    year: 2024,
    style: 'Free Verse Poetry',
  },
  {
    id: 'demo-writing-2',
    title: 'Midnight at the Chai Stall by Howrah',
    writingType: 'Short Story',
    concept: 'Fleeting Urban Intimacy & Kolkata Night Vignettes',
    description:
      'At 2:40 AM on the cantilever bridge, a retired tram driver and a nocturne violinist share steaming earthen bhar cups of ginger tea.',
    content: `At two in the morning, Howrah Bridge ceases to be an artery and becomes an immense iron ribcage breathing mist into the Hooghly.

Bishu’s stall was wedged between two rusted girders, illuminated by a solitary tungsten bulb that buzzed like a trapped beetle. The brass degchi simmered with crushed ginger, cloves, and milk so rich it formed a caramel skin each time the stove wheezed.

"One half-cup, Bishu-da," Soumitra said, setting his worn violin case upright against the wooden plank bench. His fingers were stiff from three hours of accompanying a ghazal singer at a marriage hall in north Kolkata.

Beside him sat an older man in a faded khaki coat—Mr. Mukherjee, who had spent thirty-four years piloting the Number 24 tram from Esplanade to Gariahat. When the trams were decommissioned on his route, he simply shifted his waking hours.

"You played the Bhairavi tonight?" Mukherjee asked without turning his head, blowing softly across the rim of his clay bhar.

"A variation," Soumitra replied, wrapping cold palms around the earthen cup. "The groom’s father kept requesting film melodies, but in the final hour, before dawn, the room quieted down. The ragas belong to the hour when everyone else is asleep."

Mukherjee nodded, his gaze fixed on a cargo barge drifting soundlessly down the black water below. "The tram rails make that same pitch when you round the curved corner at Wellington Square. If you don't grease the flanges at midnight, the metal sings an exact E-minor. People thought it was noise. To me, it was the city's pulse speaking through steel."

They sat in silence for ten minutes. No smartphones, no hurried glances at watches. Only the dry clink of empty terracotta cups tossed into Bishu’s wicker basket, returning earth to earth while the city slept beneath an overcast sky.`,
    wordCount: 312,
    readingTimeMinutes: 2,
    language: 'English',
    publishedIn: 'Ganges Anthology of Contemporary Fiction',
    mediaUrl:
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
    circleName: 'West Bengal → Authors & Poets Guild',
    likesCount: 236,
    year: 2024,
    style: 'Contemporary Fiction',
  },
  {
    id: 'demo-writing-3',
    title: 'On the Architecture of Silence',
    writingType: 'Essay',
    concept: 'Philosophical Inquiries into Vedic Pauses & Modern Noise',
    description:
      'An aesthetic inquiry examining why the pauses between notes in Indian classical music are not absences, but sacred structural chambers.',
    content: `We live in an epoch terrified of the unsaid. In our digital squares, an unfilled second is interpreted as latency, an unanswered dispatch as grievance, and an empty sentence as intellectual bankruptcy.

Yet in the Dhrupad tradition, the music does not begin when the vocalist sounds the Sa; it begins in the quiet inhalation preceding it. That pause is called the avakasha—the luminous room of space. Without that empty chamber, resonance suffocates.

Architecturally, the ancient rock-cut caves of Ellora demonstrate this identical principle. The artisans did not construct the Kailash temple by assembling granite blocks into the air; they sculpted it by chiseling away fifty thousand tons of basalt, revealing the temple through deliberate evacuation of matter. The sacred sanctuary exists because space was given permission to occupy stone.

When we write, the whitespace surrounding a stanza is not paper left over from economy; it is the oxygen without which metaphor cannot burn. To read deeply is to dwell in the margins. If literature is to survive the onslaught of instant, frictionless language generation, it will not be because our prose became louder, but because we preserved the courage to let our words breathe in silence.`,
    wordCount: 198,
    readingTimeMinutes: 1,
    language: 'English',
    publishedIn: 'Kala Darshan Journal of Aesthetics',
    mediaUrl:
      'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
    circleName: 'India → Literature & Writing Circle',
    likesCount: 162,
    year: 2023,
    style: 'Philosophical Essay',
  },
  {
    id: 'demo-writing-4',
    title: 'Ghazal of the Handloom Shuttle',
    writingType: 'Poetry',
    concept: 'Varanasi Weaver Craft, Rhythm of Weft & Dying Heritage',
    description:
      'A formal Ghazal capturing the hypnotic rhythm of the wooden handloom in Madanpura, weaving golden zari into twilight silk.',
    content: `The wooden shuttle flies between the warp of gold,
A thousand sleepless hours inside this scarp of gold.

The lantern flickers low above the pit-loom floor,
The master weaves a song upon a harp of gold.

His father dyed the silk in midnight indigo,
Then etched the borders sharp with a sharp of gold.

They say the power machines will silence every hand,
Yet who can match this breath, this slow usurp of gold?

O craftsman of Kashi, your fingers know no rest—
You wrap our mortal days within this tarp of gold.`,
    wordCount: 88,
    readingTimeMinutes: 1,
    language: 'English / Hindustani',
    publishedIn: 'Banaras Literary Review',
    mediaUrl:
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    circleName: 'Uttar Pradesh → Writers Collective',
    likesCount: 209,
    year: 2024,
    style: 'Formal Ghazal Verse',
  },
];

// Preset Author Publications (Physical Books & Online Editions with Linked Purchase Buttons)
const PRESET_PUBLICATIONS: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    isPublication: true;
    publicationType: 'Physical Book' | 'Online';
    concept: string;
    description: string;
    wordCount: number;
    mediaUrl: string;
    purchaseLink1: string;
    purchaseLabel1: string;
    purchaseLink2: string;
    purchaseLabel2: string;
    publisher: string;
    year: number;
    circleName: string;
    likesCount: number;
  }
> = [
  {
    id: 'demo-pub-1',
    title: 'Monsoon Whispers & Riverstones',
    isPublication: true,
    publicationType: 'Physical Book',
    concept: 'Ecological Poetry & Sahyadri Riparian Folktales',
    description:
      'A hardbound collector edition of sixty-four lyrical poems tracing the seasonal water systems of the Western Ghats. Printed on archival deckle-edge rag paper with original woodcut illustrations, this collection reflects over seven years of field documentation in riparian hamlets between Goa and Pune. Includes bilingual annotations in Marathi and English with an introduction by contemporary ecocriticism scholars.',
    wordCount: 56,
    mediaUrl:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80',
    purchaseLink1: 'https://www.amazon.in',
    purchaseLabel1: 'Order Hardcover on Amazon',
    purchaseLink2: 'https://notionpress.com',
    purchaseLabel2: 'Order from Publisher Direct',
    publisher: 'Sahitya Vriksha Press, Pune',
    year: 2024,
    circleName: 'India → Literature & Writing Circle',
    likesCount: 148,
  },
  {
    id: 'demo-pub-2',
    title: 'The Architecture of Silence & Sacred Chambers',
    isPublication: true,
    publicationType: 'Online',
    concept: 'Philosophical Inquiries into Dhrupad Pauses & Basalt Temples',
    description:
      'An interactive digital monograph exploring the geometry of meditative pauses in Indian classical aesthetic traditions. This digital edition features high-resolution interactive plates of rock-cut caves at Ellora and Ajanta, linked audio annotations of Vedic chants, and critical essays on architectural emptiness and contemporary mindfulness.',
    wordCount: 46,
    mediaUrl:
      'https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?auto=format&fit=crop&w=1000&q=80',
    purchaseLink1: 'https://www.amazon.in/Kindle-Store',
    purchaseLabel1: 'Kindle E-Book Edition',
    purchaseLink2: 'https://play.google.com/store/books',
    purchaseLabel2: 'Google Play Books Edition',
    publisher: 'Kala Darshan Digital Editions',
    year: 2024,
    circleName: 'Maharashtra → Authors & Poets Guild',
    likesCount: 112,
  },
];

export const WritingShowcase: React.FC<WritingShowcaseProps> = ({
  creator,
  isOwnProfile,
  persona,
  isStudent = false,
  isArtist = false,
  isExplorer = false,
  explorerCircles = [],
  hideTopCard = false,
}) => {
  const {
    creations,
    addCreation,
    updateCreation,
    deleteCreation,
    addPost,
    toggleLikeCreation,
    likedCreationIds,
    showToast,
  } = useApp();

  // Normalize location
  const creatorLocation =
    creator.locality || creator.cityVillage || creator.district || creator.state || 'India';

  // Filter creator's writing creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Writing' ||
          cr.mediaType === 'text' ||
          cr.writingType ||
          cr.isPublication ||
          (cr.style &&
            (cr.style.toLowerCase().includes('writ') ||
              cr.style.toLowerCase().includes('poet') ||
              cr.style.toLowerCase().includes('essay') ||
              cr.style.toLowerCase().includes('story') ||
              cr.style.toLowerCase().includes('fiction') ||
              cr.style.toLowerCase().includes('publication') ||
              cr.style.toLowerCase().includes('book') ||
              cr.style.toLowerCase().includes('prose'))))
    );
  }, [creations, creator.id]);

  // Track deleted items locally for immediate feedback
  const [removedItemIds, setRemovedItemIds] = useState<string[]>([]);

  // Primary regional circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    if (explorerCircles && explorerCircles.length > 0) {
      return explorerCircles.slice(0, 3);
    }
    const stateName = creator.state || 'Karnataka';
    const locName = creatorLocation;
    return [
      { id: 'c-ind-writing', name: 'India → Literature & Writing Circle' },
      { id: 'c-reg-writing', name: `${stateName} → Authors & Poets Guild` },
      { id: 'c-city-writing', name: `${locName} → Writers Collective` },
    ];
  }, [explorerCircles, creator.state, creatorLocation]);

  // Filter Publications
  const allPublications = useMemo(() => {
    const livePubs = creatorCreations.filter(
      (c) => c.isPublication && !removedItemIds.includes(c.id)
    );
    if (livePubs.length > 0) return livePubs;
    return PRESET_PUBLICATIONS.filter((p) => !removedItemIds.includes(p.id)) as unknown as Creation[];
  }, [creatorCreations, removedItemIds]);

  // Combine live creations with preset demo items for written works
  const allWritingPieces = useMemo(() => {
    const liveList = creatorCreations.filter(
      (c) => !c.isPublication && !removedItemIds.includes(c.id)
    );
    if (liveList.length > 0) {
      return liveList;
    }
    return PRESET_WRITING_ITEMS.filter((p) => !removedItemIds.includes(p.id)) as unknown as Creation[];
  }, [creatorCreations, removedItemIds]);

  // Filter & Search state
  const [selectedFilter, setSelectedFilter] = useState<WritingFilterType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'table'>('cards');

  // Filtered writings
  const filteredWritings = useMemo(() => {
    if (selectedFilter === 'Publications & Books') return [];

    return allWritingPieces.filter((item) => {
      // 1. Category / Form filter
      if (selectedFilter !== 'All') {
        const itemType = item.writingType || item.style || '';
        if (
          !itemType.toLowerCase().includes(selectedFilter.toLowerCase()) &&
          !(
            selectedFilter === 'Other' &&
            !['Poetry', 'Short Story', 'Essay', 'Flash Fiction'].includes(item.writingType || '')
          )
        ) {
          return false;
        }
      }

      // 2. Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = item.title?.toLowerCase().includes(query);
        const matchConcept = item.concept?.toLowerCase().includes(query);
        const matchDesc = item.description?.toLowerCase().includes(query);
        const matchContent = item.content?.toLowerCase().includes(query);
        const matchLang = item.language?.toLowerCase().includes(query);
        return matchTitle || matchConcept || matchDesc || matchContent || matchLang;
      }

      return true;
    });
  }, [allWritingPieces, selectedFilter, searchQuery]);

  // Filtered publications
  const filteredPublications = useMemo(() => {
    if (
      selectedFilter !== 'All' &&
      selectedFilter !== 'Publications & Books'
    ) {
      return [];
    }
    if (!searchQuery.trim()) return allPublications;
    const query = searchQuery.toLowerCase().trim();
    return allPublications.filter((pub) => {
      const matchTitle = pub.title?.toLowerCase().includes(query);
      const matchConcept = pub.concept?.toLowerCase().includes(query);
      const matchDesc = pub.description?.toLowerCase().includes(query);
      const matchPub = pub.publisher?.toLowerCase().includes(query);
      return matchTitle || matchConcept || matchDesc || matchPub;
    });
  }, [allPublications, selectedFilter, searchQuery]);

  // Summary statistics
  const totalStats = useMemo(() => {
    const totalWords = allWritingPieces.reduce((acc, curr) => acc + (curr.wordCount || 150), 0);
    const totalLikes =
      allWritingPieces.reduce((acc, curr) => acc + (curr.likesCount || 0), 0) +
      allPublications.reduce((acc, curr) => acc + (curr.likesCount || 0), 0);
    const totalReadingMinutes = allWritingPieces.reduce(
      (acc, curr) => acc + (curr.readingTimeMinutes || Math.ceil((curr.wordCount || 150) / 200)),
      0
    );
    return {
      totalWorks: allWritingPieces.length,
      totalPublications: allPublications.length,
      totalWords,
      totalLikes,
      totalReadingMinutes,
    };
  }, [allWritingPieces, allPublications]);

  // Full-Screen Reader Modal State
  const [readingPiece, setReadingPiece] = useState<Creation | null>(null);
  const [readerTheme, setReaderTheme] = useState<'light' | 'sepia' | 'dark'>('sepia');
  const [readerFont, setReaderFont] = useState<'serif' | 'sans' | 'mono'>('serif');
  const [readerFontSize, setReaderFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');

  // Post New Writing Modal State
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postWritingType, setPostWritingType] = useState<
    'Poetry' | 'Short Story' | 'Essay' | 'Flash Fiction' | 'Screenplay' | 'Other'
  >('Poetry');
  const [postTitle, setPostTitle] = useState('');
  const [postConcept, setPostConcept] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postLanguage, setPostLanguage] = useState('English');
  const [postPublishedIn, setPostPublishedIn] = useState('');
  const [postYear, setPostYear] = useState(new Date().getFullYear().toString());
  const [postCoverUrl, setPostCoverUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // =========================================================================
  // SHARE PUBLICATION MODAL STATE (Physical Book / Online, Cover, 600 words, Links)
  // =========================================================================
  const [isPublicationModalOpen, setIsPublicationModalOpen] = useState(false);
  const [pubType, setPubType] = useState<'Physical Book' | 'Online'>('Physical Book');
  const [pubTitle, setPubTitle] = useState('');
  const [pubConcept, setPubConcept] = useState('');
  const [pubCoverUrl, setPubCoverUrl] = useState('');
  const [pubDescription, setPubDescription] = useState('');
  const [pubPurchaseLink1, setPubPurchaseLink1] = useState('');
  const [pubPurchaseLabel1, setPubPurchaseLabel1] = useState('Order on Amazon');
  const [pubPurchaseLink2, setPubPurchaseLink2] = useState('');
  const [pubPurchaseLabel2, setPubPurchaseLabel2] = useState('Order from Publisher');
  const [pubPublisher, setPubPublisher] = useState('');
  const [pubYear, setPubYear] = useState(new Date().getFullYear().toString());
  const pubFileInputRef = useRef<HTMLInputElement>(null);

  // Calculate publication description word count (strictly limited to 600 words)
  const pubDescriptionWordCount = useMemo(() => {
    if (!pubDescription.trim()) return 0;
    return pubDescription.trim().split(/\s+/).filter(Boolean).length;
  }, [pubDescription]);

  // Edit Publication Modal State
  const [editingPublication, setEditingPublication] = useState<Creation | null>(null);
  const [editPubType, setEditPubType] = useState<'Physical Book' | 'Online'>('Physical Book');
  const [editPubTitle, setEditPubTitle] = useState('');
  const [editPubConcept, setEditPubConcept] = useState('');
  const [editPubCoverUrl, setEditPubCoverUrl] = useState('');
  const [editPubDescription, setEditPubDescription] = useState('');
  const [editPubPurchaseLink1, setEditPubPurchaseLink1] = useState('');
  const [editPubPurchaseLabel1, setEditPubPurchaseLabel1] = useState('');
  const [editPubPurchaseLink2, setEditPubPurchaseLink2] = useState('');
  const [editPubPurchaseLabel2, setEditPubPurchaseLabel2] = useState('');
  const [editPubPublisher, setEditPubPublisher] = useState('');
  const [editPubYear, setEditPubYear] = useState('');

  const editPubDescriptionWordCount = useMemo(() => {
    if (!editPubDescription.trim()) return 0;
    return editPubDescription.trim().split(/\s+/).filter(Boolean).length;
  }, [editPubDescription]);

  // Edit Piece Modal State (for normal poems/stories)
  const [editingPiece, setEditingPiece] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editConcept, setEditConcept] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editLanguage, setEditLanguage] = useState('English');
  const [editCoverUrl, setEditCoverUrl] = useState('');

  // Delete Confirmation Modal State
  const [pieceToDelete, setPieceToDelete] = useState<Creation | null>(null);

  // Expanded publication description tracking
  const [expandedPubIds, setExpandedPubIds] = useState<Record<string, boolean>>({});

  const toggleExpandPub = (id: string) => {
    setExpandedPubIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Clipboard share toast
  const [isCopied, setIsCopied] = useState(false);

  // Handle local file upload (.jpg, .jpeg, .png) for regular writing
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Please upload a .jpg, .jpeg or .png image file.');
      return;
    }

    compressImageFile(file, 800, 1200, 0.78).then((dataUrl) => {
      if (!dataUrl) return;
      setPostCoverUrl(dataUrl);
      showToast('Book cover image uploaded successfully!');
    });
  };

  // Handle local file upload (.jpg, .jpeg, .png) for Publication Book Cover
  const handleLocalPublicationCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Please upload a .jpg, .jpeg or .png image file.');
      return;
    }

    compressImageFile(file, 800, 1200, 0.78).then((dataUrl) => {
      if (!dataUrl) return;
      setPubCoverUrl(dataUrl);
      showToast('Book cover uploaded successfully!');
    });
  };

  // Submit Post New Writing
  const handlePublishWriting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) {
      showToast('Please enter a title for your literary piece.');
      return;
    }
    if (!postContent.trim()) {
      showToast('Please enter the written content of your piece.');
      return;
    }

    const words = postContent.trim().split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(1, Math.ceil(words / 200));

    const defaultCover =
      postCoverUrl.trim() ||
      DISCIPLINE_COVERS['Writing'] ||
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80';

    const primaryCircle = primaryCircles[0];

    // 1. Add Creation
    const savedCreation = addCreation({
      creatorId: creator.id,
      title: postTitle.trim(),
      description:
        postDescription.trim() ||
        postContent.trim().slice(0, 160) + (postContent.length > 160 ? '...' : ''),
      content: postContent.trim(),
      mediaUrl: defaultCover,
      mediaType: 'text',
      category: 'Writing',
      style: postWritingType,
      writingType: postWritingType,
      concept: postConcept.trim() || 'Literary Composition',
      wordCount: words,
      readingTimeMinutes: readingMinutes,
      language: postLanguage.trim() || 'English',
      publishedIn: postPublishedIn.trim() || undefined,
      year: parseInt(postYear) || new Date().getFullYear(),
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // 2. Automatically reflect in pre-seeded Circles and Circles AO Wall
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `✍️ New ${postWritingType}: "${postTitle.trim()}" (${postConcept.trim() || 'Literature'} · ${words} words). Showcased in ${circle.name}.`,
        defaultCover,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Writing',
        'creation'
      );
    });

    showToast(
      `✍️ "${postTitle.trim()}" published and showcased across your pre-seeded Circles!`
    );
    setIsPostModalOpen(false);
    // Reset form
    setPostTitle('');
    setPostConcept('');
    setPostDescription('');
    setPostContent('');
    setPostCoverUrl('');
  };

  // Submit Share Publication (Physical Book / Online) with 600 words limit & 2 purchase links
  const handlePublishPublication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubTitle.trim()) {
      showToast('Please enter a book or publication title.');
      return;
    }
    if (pubDescriptionWordCount > 600) {
      showToast(
        `Description exceeds the 600 words limit (currently ${pubDescriptionWordCount} words). Please shorten before sharing.`
      );
      return;
    }

    const defaultCover =
      pubCoverUrl.trim() ||
      (pubType === 'Physical Book'
        ? PRESET_PUBLICATIONS[0].mediaUrl
        : PRESET_PUBLICATIONS[1].mediaUrl);

    const primaryCircle = primaryCircles[0];

    // 1. Add Creation as Publication
    const savedCreation = addCreation({
      creatorId: creator.id,
      title: pubTitle.trim(),
      description: pubDescription.trim(),
      mediaUrl: defaultCover,
      mediaType: 'text',
      category: 'Writing',
      style: 'Publication',
      isPublication: true,
      publicationType: pubType,
      concept: pubConcept.trim() || `${pubType} Release`,
      publisher: pubPublisher.trim() || undefined,
      purchaseLink1: pubPurchaseLink1.trim() || undefined,
      purchaseLabel1: pubPurchaseLabel1.trim() || 'Purchase Link 1',
      purchaseLink2: pubPurchaseLink2.trim() || undefined,
      purchaseLabel2: pubPurchaseLabel2.trim() || 'Purchase Link 2',
      wordCount: pubDescriptionWordCount,
      year: parseInt(pubYear) || new Date().getFullYear(),
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // 2. Broadcast to pre-seeded Circles
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `📚 New ${pubType}: "${pubTitle.trim()}" published by ${
          creator.artistName || creator.name
        }. Available to order across ${circle.name}!`,
        defaultCover,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Writing',
        'creation'
      );
    });

    showToast(`📚 "${pubTitle.trim()}" publication shared and broadcast to your Circles!`);
    setIsPublicationModalOpen(false);
    // Reset form
    setPubTitle('');
    setPubConcept('');
    setPubDescription('');
    setPubCoverUrl('');
    setPubPurchaseLink1('');
    setPubPurchaseLink2('');
    setPubPublisher('');
  };

  // Open Edit Publication Modal
  const handleOpenEditPublication = (pub: Creation) => {
    setEditingPublication(pub);
    setEditPubType((pub.publicationType as 'Physical Book' | 'Online') || 'Physical Book');
    setEditPubTitle(pub.title);
    setEditPubConcept(pub.concept || '');
    setEditPubCoverUrl(pub.mediaUrl);
    setEditPubDescription(pub.description || '');
    setEditPubPurchaseLink1(pub.purchaseLink1 || '');
    setEditPubPurchaseLabel1(pub.purchaseLabel1 || 'Purchase Link 1');
    setEditPubPurchaseLink2(pub.purchaseLink2 || '');
    setEditPubPurchaseLabel2(pub.purchaseLabel2 || 'Purchase Link 2');
    setEditPubPublisher(pub.publisher || '');
    setEditPubYear((pub.year || new Date().getFullYear()).toString());
  };

  // Save Edit Publication
  const handleSaveEditPublication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPublication || !editPubTitle.trim()) return;

    if (editPubDescriptionWordCount > 600) {
      showToast(
        `Description exceeds 600 words limit (${editPubDescriptionWordCount} words). Please shorten before saving.`
      );
      return;
    }

    updateCreation(editingPublication.id, {
      title: editPubTitle.trim(),
      concept: editPubConcept.trim() || editingPublication.concept,
      description: editPubDescription.trim(),
      publicationType: editPubType,
      publisher: editPubPublisher.trim() || undefined,
      purchaseLink1: editPubPurchaseLink1.trim() || undefined,
      purchaseLabel1: editPubPurchaseLabel1.trim() || 'Purchase Link 1',
      purchaseLink2: editPubPurchaseLink2.trim() || undefined,
      purchaseLabel2: editPubPurchaseLabel2.trim() || 'Purchase Link 2',
      mediaUrl: editPubCoverUrl.trim() || editingPublication.mediaUrl,
      year: parseInt(editPubYear) || editingPublication.year,
      wordCount: editPubDescriptionWordCount,
    });

    showToast(`Saved modifications to publication "${editPubTitle.trim()}".`);
    setEditingPublication(null);
  };

  // Open Edit Piece Modal
  const handleOpenEdit = (piece: Creation) => {
    if (piece.isPublication) {
      handleOpenEditPublication(piece);
      return;
    }
    setEditingPiece(piece);
    setEditTitle(piece.title);
    setEditConcept(piece.concept || '');
    setEditDescription(piece.description || '');
    setEditContent(piece.content || piece.description || '');
    setEditLanguage(piece.language || 'English');
    setEditCoverUrl(piece.mediaUrl);
  };

  // Save Edit Piece
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPiece || !editTitle.trim()) return;

    const words = editContent.trim().split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(1, Math.ceil(words / 200));

    updateCreation(editingPiece.id, {
      title: editTitle.trim(),
      concept: editConcept.trim() || editingPiece.concept,
      description: editDescription.trim(),
      content: editContent.trim(),
      language: editLanguage.trim(),
      wordCount: words,
      readingTimeMinutes: readingMinutes,
      mediaUrl: editCoverUrl.trim() || editingPiece.mediaUrl,
    });

    showToast(`Saved modifications to "${editTitle.trim()}".`);
    setEditingPiece(null);
  };

  // Confirm Delete Handler
  const handleConfirmDelete = () => {
    if (!pieceToDelete) return;
    const targetId = pieceToDelete.id;
    const targetTitle = pieceToDelete.title;

    deleteCreation(targetId);
    setRemovedItemIds((prev) => [...prev, targetId]);

    if (readingPiece?.id === targetId) {
      setReadingPiece(null);
    }
    if (editingPiece?.id === targetId) {
      setEditingPiece(null);
    }
    if (editingPublication?.id === targetId) {
      setEditingPublication(null);
    }
    setPieceToDelete(null);
    showToast(`Permanently deleted "${targetTitle}" from showcase & Circles.`);
  };

  // Share helpers
  const portfolioShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(portfolioShareUrl);
      setIsCopied(true);
      showToast('Literary portfolio link copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName || creator.name} - Writing Showcase`,
          text: `Read books, poems, essays, and publications by ${
            creator.artistName || creator.name
          } on Artistocean!`,
          url: portfolioShareUrl,
        });
      } catch {
        // Closed native sheet
      }
    } else {
      handleCopyLink();
    }
  };

  // Copy piece text from reader
  const handleCopyPieceText = (piece: Creation) => {
    const textToCopy = `${piece.title}\nBy ${creator.artistName || creator.name}\n\n${piece.content || piece.description}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      showToast('Piece text copied to clipboard!');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. WRITING HERO SHOWCASE CARD (Standardized with Grey Text)               */}
      {/* ========================================================================= */}
      {!hideTopCard && (
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* Square Featured Literary Cover (1:1 Standard) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800 group">
            <img
              src={
                allPublications[0]?.mediaUrl ||
                allWritingPieces[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Writing'] ||
                'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Writing Showcase Featured Cover"
              className="h-full w-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
              <span className="text-xs font-mono font-medium text-amber-200/90 flex items-center gap-1.5 backdrop-blur-xs px-2 py-0.5 rounded-md bg-black/40">
                <Scroll className="h-3 w-3 text-amber-400" />
                Featured Author Folio
              </span>
            </div>
          </div>

          {/* Folio Information & Metadata in Grey */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Literary Showcase
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-bold border"
                style={{
                  backgroundColor: persona.badgeBg,
                  color: persona.badgeText,
                  borderColor: persona.badgeBorder,
                }}
              >
                {isStudent
                  ? 'Art Student Literary Folio'
                  : isExplorer
                  ? 'Curated Literary Anthology'
                  : 'Master Author & Literary Showcase'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-xs font-semibold">
                <BookMarked className="h-3 w-3 text-amber-400" />
                <span>Physical Books · Online Editions · Literary Works</span>
              </span>
            </div>

            {/* Showcase Title Styled in Hero Banner Font & Light Grey for High Readability */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Manuscript & Literary Folio'
                  : isExplorer
                  ? 'Literary Anthology & Poetic Works'
                  : 'Master Literary Showcase & Written Works'}
              </h1>
            </div>

            {/* Creator Byline, Location & Attribution in Grey */}
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-slate-400 flex-wrap">
              <span className="font-semibold text-slate-200">
                By {creator.artistName || creator.name}
              </span>
              <span>•</span>
              <span className="text-slate-300">{creatorLocation}</span>
              <span>•</span>
              <span className="text-amber-300/90 font-bold">
                {allPublications.length} Published Books
              </span>
              <span>•</span>
              <span className="text-slate-300">{allWritingPieces.length} Literary Works</span>
              <span>•</span>
              <span className="text-amber-300/90 font-mono font-medium">
                ~{totalStats.totalWords.toLocaleString()} words
              </span>
            </div>

            {/* Pre-seeded Circles Attribution Bar in Grey */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 text-xs text-slate-400 flex-wrap">
              <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                <Globe2 className="h-3.5 w-3.5 text-amber-400" />
                Pre-seeded to Regional Circles:
              </span>
              {primaryCircles.map((circle, idx) => (
                <span
                  key={circle.id || idx}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/80 text-xs font-mono"
                >
                  {circle.name}
                </span>
              ))}
            </div>

            {/* Action Bar: Includes Requested "Share Publications" Button */}
            <div className="pt-2 flex items-center justify-center md:justify-start gap-3 flex-wrap">
              {isOwnProfile && (
                <>
                  {/* Primary Publish Button */}
                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 hover:opacity-95 cursor-pointer font-display"
                    style={{
                      backgroundColor: persona.buttonBg || '#d97706',
                      color: persona.buttonText || '#ffffff',
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Publish New Writing
                  </button>

                  {/* USER REQUEST: "Add Another Button to Share Publications" */}
                  <button
                    type="button"
                    onClick={() => setIsPublicationModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 hover:opacity-95 cursor-pointer font-display bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white border border-amber-500/40 hover:from-amber-500 hover:to-amber-700"
                  >
                    <Book className="h-4 w-4 text-amber-200" />
                    <span>Share Publications</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
              >
                {isCopied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
                {isCopied ? 'Link Copied!' : 'Share Literary Folio'}
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ========================================================================= */}
      {/* 2. FILTER TABS, SEARCH BAR & LAYOUT SWITCHER                              */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Genre / Form Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(
              [
                'All',
                'Publications & Books',
                'Poetry',
                'Short Story',
                'Essay',
                'Flash Fiction',
                'Other',
              ] as WritingFilterType[]
            ).map((filterKey) => {
              const count =
                filterKey === 'All'
                  ? allWritingPieces.length + allPublications.length
                  : filterKey === 'Publications & Books'
                  ? allPublications.length
                  : allWritingPieces.filter(
                      (p) =>
                        p.writingType === filterKey ||
                        (filterKey === 'Other' &&
                          !['Poetry', 'Short Story', 'Essay', 'Flash Fiction'].includes(
                            p.writingType || ''
                          ))
                    ).length;

              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setSelectedFilter(filterKey)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedFilter === filterKey
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {filterKey === 'Publications & Books' && '📚 '}
                  {filterKey === 'Poetry' && '📜 '}
                  {filterKey === 'Short Story' && '📖 '}
                  {filterKey === 'Essay' && '🖋️ '}
                  {filterKey === 'Flash Fiction' && '⚡ '}
                  {filterKey} ({count})
                </button>
              );
            })}
          </div>

          {/* Search bar & view toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books, poems, essays..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Layout switch */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setLayoutMode('cards')}
                title="Reader Card View"
                className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  layoutMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('table')}
                title="Manuscript List View"
                className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  layoutMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. AUTHOR'S PUBLISHED BOOKS & RELEASES (PHYSICAL & ONLINE WITH PURCHASE)  */}
      {/* ========================================================================= */}
      {filteredPublications.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center border border-amber-200 shadow-2xs">
                <BookMarked className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                  Author's Published Books & Releases
                </h3>
                <p className="text-xs text-slate-500">
                  Physical books and online editions with verified purchase links
                </p>
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setIsPublicationModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-amber-600" />
                Add Publication
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPublications.map((pub) => {
              const isLiked = likedCreationIds.includes(pub.id);
              const isPhysical = pub.publicationType === 'Physical Book';
              const words =
                pub.wordCount ||
                (pub.description ? pub.description.split(/\s+/).filter(Boolean).length : 0);
              const isExpanded = !!expandedPubIds[pub.id];

              return (
                <div
                  key={pub.id}
                  className="group relative bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Header Row: Book Cover & Basic Info */}
                    <div className="flex gap-4 sm:gap-5">
                      {/* Book Cover (Portrait 2:3 Ratio with 3D spine shadow effect) */}
                      <div className="relative shrink-0 w-28 sm:w-32 h-40 sm:h-44 rounded-xl overflow-hidden shadow-lg border-2 border-slate-200 bg-slate-900 group-hover:scale-[1.02] transition-transform">
                        <img
                          src={
                            pub.mediaUrl ||
                            (isPhysical
                              ? PRESET_PUBLICATIONS[0].mediaUrl
                              : PRESET_PUBLICATIONS[1].mediaUrl)
                          }
                          alt={pub.title}
                          className="h-full w-full object-cover rounded-lg"
                        />
                        {/* 3D Book Spine Shadow overlay */}
                        <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/40 via-white/10 to-transparent pointer-events-none" />
                        <div className="absolute bottom-2 left-2 right-2 flex justify-center">
                          <span className="px-1.5 py-0.5 rounded text-xs font-mono font-bold bg-black/70 backdrop-blur-xs text-amber-300 border border-white/20">
                            {pub.year || 2024}
                          </span>
                        </div>
                      </div>

                      {/* Publication Meta Info */}
                      <div className="flex-1 space-y-2 min-w-0">
                        {/* Type Badge: Physical Book vs Online */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1 shadow-2xs ${
                              isPhysical
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                            }`}
                          >
                            {isPhysical ? (
                              <Book className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Globe2 className="h-3 w-3 text-indigo-600" />
                            )}
                            <span>{pub.publicationType || 'Physical Book'}</span>
                          </span>

                          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {words} words
                          </span>
                        </div>

                        {/* Title */}
                        <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors line-clamp-2 leading-snug">
                          {pub.title}
                        </h4>

                        {/* Publisher & Concept */}
                        {pub.publisher && (
                          <p className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                            <Scroll className="h-3 w-3 text-amber-600 shrink-0" />
                            <span className="truncate">{pub.publisher}</span>
                          </p>
                        )}

                        {pub.concept && (
                          <div className="inline-block px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200/60 line-clamp-1">
                            💡 {pub.concept}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Description (Limit up to 600 words, with expansion) */}
                    {pub.description && (
                      <div className="space-y-1.5 pt-1">
                        <div
                          className={`text-xs text-slate-600 leading-relaxed font-sans ${
                            isExpanded ? '' : 'line-clamp-4'
                          }`}
                        >
                          {pub.description}
                        </div>
                        {words > 40 && (
                          <button
                            type="button"
                            onClick={() => toggleExpandPub(pub.id)}
                            className="text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline cursor-pointer"
                          >
                            {isExpanded ? 'Show less' : 'Read full book synopsis...'}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Pre-seeded Circle Tag */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                      <Globe2 className="h-3 w-3 text-amber-500 shrink-0" />
                      <span className="truncate font-mono">
                        Showcased in: {pub.circleName || primaryCircles[0]?.name}
                      </span>
                    </div>

                    {/* USER REQUIREMENT: PURCHASE LINK 1 & PURCHASE LINK 2 LINKED BUTTONS */}
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                        <span>Purchase & Ordering Options</span>
                        <span className="text-xs font-mono text-emerald-600 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Verified
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* Purchase Link 1: Linked Button */}
                        {pub.purchaseLink1 ? (
                          <a
                            href={
                              pub.purchaseLink1.startsWith('http')
                                ? pub.purchaseLink1
                                : `https://${pub.purchaseLink1}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer text-center"
                          >
                            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {pub.purchaseLabel1 || 'Purchase Link 1'}
                            </span>
                            <ExternalLink className="h-3 w-3 opacity-80 shrink-0 ml-0.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              showToast('Purchase Link 1 not configured yet by author.')
                            }
                            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 text-slate-500 cursor-not-allowed opacity-75"
                          >
                            <ShoppingCart className="h-3.5 w-3.5 text-slate-400" />
                            <span>Purchase Link 1</span>
                          </button>
                        )}

                        {/* Purchase Link 2: Linked Button */}
                        {pub.purchaseLink2 ? (
                          <a
                            href={
                              pub.purchaseLink2.startsWith('http')
                                ? pub.purchaseLink2
                                : `https://${pub.purchaseLink2}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 shadow-xs transition-all active:scale-95 cursor-pointer text-center"
                          >
                            <Globe2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            <span className="truncate">
                              {pub.purchaseLabel2 || 'Purchase Link 2'}
                            </span>
                            <ExternalLink className="h-3 w-3 opacity-80 shrink-0 ml-0.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              showToast('Purchase Link 2 not configured yet by author.')
                            }
                            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 text-slate-500 cursor-not-allowed opacity-75"
                          >
                            <Globe2 className="h-3.5 w-3.5 text-slate-400" />
                            <span>Purchase Link 2</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Publication Action Footer */}
                  <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLikeCreation(pub.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isLiked
                          ? 'bg-rose-50 text-rose-600 border border-rose-200'
                          : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                      title={isLiked ? 'Unlike' : 'Like'}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isLiked ? 'fill-rose-500 text-rose-500' : ''
                        }`}
                      />
                      <span>{(pub.likesCount || 0) + (isLiked ? 1 : 0)}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {isOwnProfile && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenEditPublication(pub)}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-all cursor-pointer"
                            title="Edit publication"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPieceToDelete(pub)}
                            className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                            title="Delete publication"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. LITERARY WORKS FEED / CARDS OR TABLE                                   */}
      {/* ========================================================================= */}
      {selectedFilter !== 'Publications & Books' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center border border-amber-200 shadow-2xs">
                <PenTool className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                  Literary Pieces & Manuscripts ({filteredWritings.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Poems, short stories, essays, and creative writings
                </p>
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-amber-600" />
                Add Writing
              </button>
            )}
          </div>

          {filteredWritings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4">
              <div className="h-16 w-16 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                <BookOpen className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">No literary works found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {searchQuery
                    ? `No writings matching "${searchQuery}". Try a different keyword.`
                    : 'No pieces published yet in this category.'}
                </p>
              </div>
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs"
                >
                  <Plus className="h-4 w-4" />
                  Publish First Literary Piece
                </button>
              )}
            </div>
          ) : layoutMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredWritings.map((piece) => {
                const isLiked = likedCreationIds.includes(piece.id);
                const words =
                  piece.wordCount ||
                  (piece.content || piece.description || '').split(/\s+/).filter(Boolean).length;
                const readTime =
                  piece.readingTimeMinutes || Math.max(1, Math.ceil(words / 200));

                return (
                  <div
                    key={piece.id}
                    className="group relative bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                  >
                    {/* Top Image & Header */}
                    <div>
                      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                        <img
                          src={
                            piece.mediaUrl ||
                            DISCIPLINE_COVERS['Writing'] ||
                            'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80'
                          }
                          alt={piece.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />

                        {/* Badge Chips */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-md text-amber-300 border border-amber-300/30 shadow-xs flex items-center gap-1">
                            <Feather className="h-3 w-3 text-amber-400" />
                            {piece.writingType || piece.style || 'Literature'}
                          </span>

                          <span className="px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-black/50 backdrop-blur-md text-slate-200 border border-white/20 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-slate-300" />
                            {readTime} min read · {words}w
                          </span>
                        </div>

                        {/* Pre-seeded Circle tag at bottom of cover */}
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
                          <span className="inline-flex items-center gap-1 font-mono text-xs bg-slate-900/80 backdrop-blur-xs px-2 py-0.5 rounded-md text-amber-200/90 border border-slate-700">
                            <Globe2 className="h-3 w-3 text-amber-400" />
                            {piece.circleName || primaryCircles[0]?.name || 'Pre-seeded Circle'}
                          </span>
                          {piece.year && (
                            <span className="text-xs font-mono text-slate-300 bg-black/40 px-1.5 py-0.5 rounded">
                              {piece.year}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Body Content */}
                      <div className="p-4 sm:p-5 space-y-3">
                        {/* Concept */}
                        {piece.concept && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50/80 text-amber-800 text-xs font-medium border border-amber-200/70">
                            <Sparkles className="h-3 w-3 text-amber-600 shrink-0" />
                            <span className="line-clamp-1 font-semibold">
                              Concept: {piece.concept}
                            </span>
                          </div>
                        )}

                        {/* Title */}
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-amber-800 transition-colors line-clamp-2">
                          {piece.title}
                        </h3>

                        {/* Excerpt with literary quote styling */}
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 italic font-sans leading-relaxed line-clamp-3">
                          "
                          {piece.content
                            ? piece.content.slice(0, 200).trim() + '...'
                            : piece.description}
                          "
                        </div>

                        {/* Metadata line */}
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                          <span className="flex items-center gap-1">
                            <Languages className="h-3 w-3 text-slate-400" />
                            {piece.language || 'English'}
                          </span>
                          {piece.publishedIn && (
                            <span className="text-xs text-slate-400 truncate max-w-[180px]">
                              Pub: {piece.publishedIn}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setReadingPiece(piece)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Read Full Piece
                      </button>

                      <div className="flex items-center gap-1">
                        {/* Like button */}
                        <button
                          type="button"
                          onClick={() => toggleLikeCreation(piece.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            isLiked
                              ? 'bg-rose-50 text-rose-600 border border-rose-200'
                              : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                          title={isLiked ? 'Unlike' : 'Like'}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              isLiked ? 'fill-rose-500 text-rose-500' : ''
                            }`}
                          />
                          <span>{(piece.likesCount || 0) + (isLiked ? 1 : 0)}</span>
                        </button>

                        {/* Share piece */}
                        <button
                          type="button"
                          onClick={() => handleCopyPieceText(piece)}
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-all cursor-pointer"
                          title="Copy piece text"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>

                        {/* Author Edit / Delete */}
                        {isOwnProfile && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(piece)}
                              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-all cursor-pointer"
                              title="Edit piece"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPieceToDelete(piece)}
                              className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                              title="Delete piece"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* TABLE / MANUSCRIPT LIST VIEW */
            <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-xs uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Title & Concept</th>
                      <th className="py-3 px-3">Form</th>
                      <th className="py-3 px-3">Length</th>
                      <th className="py-3 px-3">Language</th>
                      <th className="py-3 px-3">Pre-seeded Circle</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredWritings.map((piece) => {
                      const words =
                        piece.wordCount ||
                        (piece.content || piece.description || '').split(/\s+/).filter(Boolean).length;
                      const readTime =
                        piece.readingTimeMinutes || Math.max(1, Math.ceil(words / 200));

                      return (
                        <tr key={piece.id} className="hover:bg-amber-50/40 transition-colors">
                          <td className="py-3 px-4">
                            <div
                              className="font-bold text-slate-900 text-sm hover:text-amber-800 transition-colors cursor-pointer"
                              onClick={() => setReadingPiece(piece)}
                            >
                              {piece.title}
                            </div>
                            {piece.concept && (
                              <div className="text-xs text-amber-700/90 line-clamp-1 font-mono">
                                Concept: {piece.concept}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100/70 text-amber-800 border border-amber-200">
                              {piece.writingType || piece.style || 'Poetry'}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-600">
                            {readTime}m · {words}w
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {piece.language || 'English'}
                          </td>
                          <td className="py-3 px-3">
                            <span className="text-xs text-slate-600 font-mono">
                              {piece.circleName || primaryCircles[0]?.name}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setReadingPiece(piece)}
                                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs"
                              >
                                Read
                              </button>
                              {isOwnProfile && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(piece)}
                                    className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                                    title="Edit"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPieceToDelete(piece)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. FULL-SCREEN IMMERSIVE READER MODAL                                     */}
      {/* ========================================================================= */}
      {readingPiece && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`relative w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-colors duration-200 border ${
              readerTheme === 'sepia'
                ? 'bg-[#fbf0d9] text-[#433422] border-[#ebd9b7]'
                : readerTheme === 'dark'
                ? 'bg-slate-900 text-slate-200 border-slate-800'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            {/* Reader Controls Top Bar */}
            <div
              className={`p-4 border-b flex items-center justify-between gap-3 flex-wrap ${
                readerTheme === 'sepia'
                  ? 'border-[#ecdcc0] bg-[#f5e7cb]'
                  : readerTheme === 'dark'
                  ? 'border-slate-800 bg-slate-950'
                  : 'border-slate-100 bg-slate-50'
              }`}
            >
              {/* Left: Metadata badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-600 text-white shadow-xs">
                  {readingPiece.writingType || readingPiece.style || 'Literature'}
                </span>
                <span className="text-xs font-mono opacity-70">
                  {readingPiece.wordCount || 200} words ·{' '}
                  {readingPiece.readingTimeMinutes || 1} min read
                </span>
                {readingPiece.language && (
                  <span className="text-xs opacity-70 font-mono">
                    · {readingPiece.language}
                  </span>
                )}
              </div>

              {/* Center & Right: Theme & Font Controls */}
              <div className="flex items-center gap-2">
                {/* Theme Switcher */}
                <div className="flex items-center rounded-xl p-0.5 bg-black/10">
                  <button
                    type="button"
                    onClick={() => setReaderTheme('sepia')}
                    className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                      readerTheme === 'sepia'
                        ? 'bg-[#fbf0d9] text-amber-900 font-bold shadow-xs'
                        : 'opacity-60'
                    }`}
                    title="Sepia Paper Theme"
                  >
                    <Coffee className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReaderTheme('light')}
                    className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                      readerTheme === 'light'
                        ? 'bg-white text-slate-900 font-bold shadow-xs'
                        : 'opacity-60'
                    }`}
                    title="Light Theme"
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReaderTheme('dark')}
                    className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                      readerTheme === 'dark'
                        ? 'bg-slate-800 text-slate-100 font-bold shadow-xs'
                        : 'opacity-60'
                    }`}
                    title="Midnight Dark Theme"
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Font switcher */}
                <div className="flex items-center rounded-xl p-0.5 bg-black/10">
                  <button
                    type="button"
                    onClick={() => setReaderFont('serif')}
                    className={`px-2 py-1 rounded-lg text-xs cursor-pointer ${
                      readerFont === 'serif'
                        ? 'bg-white/90 text-slate-900 font-bold shadow-xs font-sans'
                        : 'opacity-60'
                    }`}
                  >
                    Serif
                  </button>
                  <button
                    type="button"
                    onClick={() => setReaderFont('sans')}
                    className={`px-2 py-1 rounded-lg text-xs cursor-pointer ${
                      readerFont === 'sans'
                        ? 'bg-white/90 text-slate-900 font-bold shadow-xs font-sans'
                        : 'opacity-60'
                    }`}
                  >
                    Sans
                  </button>
                </div>

                {/* Font Size controls */}
                <div className="flex items-center rounded-xl p-0.5 bg-black/10">
                  <button
                    type="button"
                    onClick={() =>
                      setReaderFontSize((prev) =>
                        prev === 'xl' ? 'lg' : prev === 'lg' ? 'md' : 'sm'
                      )
                    }
                    className="px-2 py-1 text-xs opacity-80 hover:opacity-100 font-bold cursor-pointer"
                    title="Smaller Text"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReaderFontSize((prev) =>
                        prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'xl'
                      )
                    }
                    className="px-2 py-1 text-xs opacity-80 hover:opacity-100 font-bold cursor-pointer"
                    title="Larger Text"
                  >
                    A+
                  </button>
                </div>

                {/* Close Reader */}
                <button
                  type="button"
                  onClick={() => setReadingPiece(null)}
                  className="p-2 rounded-full hover:bg-black/10 transition-colors cursor-pointer ml-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Reader Content Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-12 space-y-8">
              {/* Piece Title & Concept */}
              <div className="text-center space-y-3 pb-6 border-b border-black/10">
                <h1
                  className={`text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight ${
                    readerFont === 'serif'
                      ? 'font-sans'
                      : readerFont === 'mono'
                      ? 'font-mono'
                      : 'font-sans'
                  }`}
                >
                  {readingPiece.title}
                </h1>
                <p className="text-xs sm:text-sm opacity-80">
                  By <span className="font-semibold">{creator.artistName || creator.name}</span>
                  {creatorLocation ? ` · ${creatorLocation}` : ''}
                </p>

                {readingPiece.concept && (
                  <div className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 border border-amber-500/20 text-amber-800 dark:text-amber-300">
                    💡 Concept: {readingPiece.concept}
                  </div>
                )}
              </div>

              {/* Formatted Text Content */}
              <div
                className={`max-w-xl mx-auto leading-relaxed whitespace-pre-line ${
                  readerFont === 'serif'
                    ? 'font-sans'
                    : readerFont === 'mono'
                    ? 'font-mono'
                    : 'font-sans'
                } ${
                  readerFontSize === 'sm'
                    ? 'text-sm sm:text-base leading-relaxed'
                    : readerFontSize === 'md'
                    ? 'text-base sm:text-lg leading-loose'
                    : readerFontSize === 'lg'
                    ? 'text-lg sm:text-xl leading-loose'
                    : 'text-xl sm:text-2xl leading-loose'
                }`}
              >
                {readingPiece.content || readingPiece.description}
              </div>

              {/* Bottom Folio Stamp */}
              <div className="max-w-xl mx-auto pt-8 border-t border-black/10 text-center space-y-2 text-xs opacity-70">
                <div className="flex items-center justify-center gap-2">
                  <Scroll className="h-3.5 w-3.5 text-amber-600" />
                  <span>Published to {readingPiece.circleName || primaryCircles[0]?.name}</span>
                </div>
                {readingPiece.publishedIn && (
                  <p className="italic">First appeared in: {readingPiece.publishedIn}</p>
                )}
              </div>
            </div>

            {/* Reader Footer Action Bar */}
            <div
              className={`p-4 border-t flex items-center justify-between gap-3 ${
                readerTheme === 'sepia'
                  ? 'border-[#ecdcc0] bg-[#f5e7cb]'
                  : readerTheme === 'dark'
                  ? 'border-slate-800 bg-slate-950'
                  : 'border-slate-100 bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLikeCreation(readingPiece.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/80 dark:bg-slate-800 border border-black/10 cursor-pointer hover:bg-white transition-all"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      likedCreationIds.includes(readingPiece.id) ? 'fill-rose-500 text-rose-500' : ''
                    }`}
                  />
                  <span>
                    {(readingPiece.likesCount || 0) +
                      (likedCreationIds.includes(readingPiece.id) ? 1 : 0)}{' '}
                    Likes
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyPieceText(readingPiece)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/80 dark:bg-slate-800 border border-black/10 cursor-pointer hover:bg-white transition-all"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Text
                </button>
              </div>

              <button
                type="button"
                onClick={() => setReadingPiece(null)}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. POST NEW WRITING PIECE MODAL (Poem, Story, Essay)                       */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                  <PenTool className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Publish Literary Piece</h3>
                  <p className="text-xs text-slate-400">
                    Showcase poems, stories, and essays to your pre-seeded circles
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handlePublishWriting} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Literary Form Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Literary Form / Category <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {(
                    [
                      'Poetry',
                      'Short Story',
                      'Essay',
                      'Flash Fiction',
                      'Screenplay',
                      'Other',
                    ] as const
                  ).map((formOption) => (
                    <button
                      key={formOption}
                      type="button"
                      onClick={() => setPostWritingType(formOption)}
                      className={`p-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                        postWritingType === formOption
                          ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {formOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Concept */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Piece Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g. Dawn Whispers on Ganges"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Concept / Premise <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={postConcept}
                    onChange={(e) => setPostConcept(e.target.value)}
                    placeholder="e.g. Memory, Petrichor & Monsoon Longing"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Full Content */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Full Literary Content / Stanzas <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs font-mono text-slate-500">
                    {postContent.trim().split(/\s+/).filter(Boolean).length} words · ~
                    {Math.max(
                      1,
                      Math.ceil(
                        postContent.trim().split(/\s+/).filter(Boolean).length / 200
                      )
                    )}{' '}
                    min read
                  </span>
                </div>
                <textarea
                  required
                  rows={8}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Paste or write your poem stanzas, story paragraphs, or essay here..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-sans leading-relaxed"
                />
              </div>

              {/* Language, Year & Publication Note */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Language</label>
                  <input
                    type="text"
                    value={postLanguage}
                    onChange={(e) => setPostLanguage(e.target.value)}
                    placeholder="English, Hindi, etc."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Year</label>
                  <input
                    type="number"
                    value={postYear}
                    onChange={(e) => setPostYear(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Published In (Optional)
                  </label>
                  <input
                    type="text"
                    value={postPublishedIn}
                    onChange={(e) => setPostPublishedIn(e.target.value)}
                    placeholder="Journal / Anthology"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* Optional Cover Image Upload (.jpg, .jpeg, .png) or URL */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Book className="h-3.5 w-3.5 text-amber-600" />
                    Cover / Manuscript Texture (Optional .jpg, .jpeg, .png)
                  </label>
                  <span className="text-xs text-slate-500 font-mono">Max 10MB</span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={handleLocalImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-500" />
                    Upload Image File
                  </button>

                  <span className="text-xs text-slate-400">or enter image URL:</span>
                </div>

                <input
                  type="url"
                  value={postCoverUrl}
                  onChange={(e) => setPostCoverUrl(e.target.value)}
                  placeholder="https://... cover image URL"
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
                />

                {postCoverUrl && (
                  <div className="flex items-center gap-2 pt-1">
                    <img
                      src={resolveSafeImageUrl(postCoverUrl)}
                      alt="Cover Preview"
                      className="h-10 w-10 object-cover rounded-lg border border-slate-300"
                    />
                    <span className="text-xs text-emerald-600 font-medium">
                      Cover image attached
                    </span>
                  </div>
                )}
              </div>

              {/* Pre-seeded Circles notification banner */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-800">
                  <Globe2 className="h-4 w-4 text-amber-600" />
                  Automatic Pre-seeded Circles Distribution
                </div>
                <p className="text-xs text-amber-800/90 leading-relaxed">
                  Upon publishing, this literary piece will instantly be showcased in your 3
                  pre-seeded regional writing circles:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryCircles.map((circle, idx) => (
                    <span
                      key={circle.id || idx}
                      className="px-2 py-0.5 rounded-md bg-white text-amber-900 text-xs font-mono border border-amber-200 shadow-xs"
                    >
                      {circle.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <PenTool className="h-4 w-4" />
                  Publish to Folio & Circles
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. SHARE PUBLICATION MODAL (Physical Book/Online, Cover, 600-word limit,   */}
      {/*    Purchase link 1, Purchase Link 2) - USER REQUEST                       */}
      {/* ========================================================================= */}
      {isPublicationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-amber-900/40">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                  <BookMarked className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    Share Book & Publication
                  </h3>
                  <p className="text-xs text-amber-200/80">
                    Physical Book or Online edition with book cover and purchase links
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPublicationModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handlePublishPublication} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* USER REQ: 1. Type: Physical Book / Online */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-amber-600" />
                  Publication Type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPubType('Physical Book');
                      if (pubPurchaseLabel1 === 'Read on Kindle' || !pubPurchaseLabel1) {
                        setPubPurchaseLabel1('Order Hardcover on Amazon');
                      }
                      if (pubPurchaseLabel2 === 'Google Play Books' || !pubPurchaseLabel2) {
                        setPubPurchaseLabel2('Order from Publisher');
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      pubType === 'Physical Book'
                        ? 'bg-amber-50/90 border-amber-500 ring-2 ring-amber-500/20 text-slate-900 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        pubType === 'Physical Book'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      <Book className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm">Physical Book</div>
                      <div className="text-xs text-slate-500">
                        Hardcover, paperback, or printed chapbook
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPubType('Online');
                      if (
                        pubPurchaseLabel1 === 'Order Hardcover on Amazon' ||
                        !pubPurchaseLabel1
                      ) {
                        setPubPurchaseLabel1('Kindle E-Book Edition');
                      }
                      if (
                        pubPurchaseLabel2 === 'Order from Publisher' ||
                        !pubPurchaseLabel2
                      ) {
                        setPubPurchaseLabel2('Google Play Books / Web');
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      pubType === 'Online'
                        ? 'bg-indigo-50/90 border-indigo-500 ring-2 ring-indigo-500/20 text-slate-900 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        pubType === 'Online'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      <Globe2 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm">Online Publication</div>
                      <div className="text-xs text-slate-500">
                        E-book, digital monograph, or Kindle edition
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Title & Concept */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Publication / Book Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={pubTitle}
                    onChange={(e) => setPubTitle(e.target.value)}
                    placeholder="e.g. Monsoon Whispers & Riverstones"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Concept / Premise / Genre
                  </label>
                  <input
                    type="text"
                    value={pubConcept}
                    onChange={(e) => setPubConcept(e.target.value)}
                    placeholder="e.g. Ecological Poetry & Deccan Folktales"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* USER REQ: 2. upload Book Cover (.jpg, .jpeg, .png supported) */}
              <div className="space-y-2 p-4 rounded-2xl bg-amber-50/40 border border-amber-200/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Book className="h-3.5 w-3.5 text-amber-700" />
                    Upload Book Cover <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-slate-500 font-mono">
                    .jpg, .jpeg, .png (Max 10MB)
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={pubFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={handleLocalPublicationCoverUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => pubFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-amber-700" />
                    Choose Cover Image File
                  </button>

                  <span className="text-xs text-slate-400">or paste cover URL:</span>
                </div>

                <input
                  type="url"
                  value={pubCoverUrl}
                  onChange={(e) => setPubCoverUrl(e.target.value)}
                  placeholder="https://... direct image URL"
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
                />

                {pubCoverUrl && (
                  <div className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-200 pt-2">
                    <img
                      src={resolveSafeImageUrl(pubCoverUrl)}
                      alt="Cover Preview"
                      className="h-14 w-10 object-cover rounded-md shadow-xs border border-slate-300"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Book Cover Attached
                      </div>
                      <div className="text-xs text-slate-500">
                        Will be formatted in 3D bookshelf portrait aspect ratio
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* USER REQ: 3. Description limit to 600 words. */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Book Description / Synopsis <span className="text-rose-500">*</span>
                  </label>
                  <span
                    className={`text-xs font-mono font-bold ${
                      pubDescriptionWordCount > 600
                        ? 'text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200'
                        : pubDescriptionWordCount > 550
                        ? 'text-amber-600 font-bold'
                        : 'text-slate-500'
                    }`}
                  >
                    {pubDescriptionWordCount} / 600 words max
                  </span>
                </div>
                <textarea
                  required
                  rows={5}
                  value={pubDescription}
                  onChange={(e) => setPubDescription(e.target.value)}
                  placeholder="Enter book synopsis, critical blurbs, overview, or author note (strictly up to 600 words)..."
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-hidden focus:ring-2 font-sans leading-relaxed ${
                    pubDescriptionWordCount > 600
                      ? 'border-rose-400 focus:ring-rose-500 bg-rose-50/20'
                      : 'border-slate-200 focus:ring-amber-500'
                  }`}
                />
                {pubDescriptionWordCount > 600 ? (
                  <div className="flex items-center gap-1.5 text-xs text-rose-600 font-semibold">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    Please reduce description by {pubDescriptionWordCount - 600} word
                    {pubDescriptionWordCount - 600 === 1 ? '' : 's'} to meet the 600 words
                    limit.
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Provide context, synopsis, reviews, or ISBN details. Strict limit: 600 words.
                  </p>
                )}
              </div>

              {/* USER REQ: 4. Purchase link 1: linked button & 5. Purchase Link 2: linked button */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ShoppingCart className="h-3.5 w-3.5 text-amber-600" />
                    Purchase Links (Linked Buttons)
                  </div>
                  <span className="text-xs text-slate-500">
                    Rendered as clickable buttons for readers
                  </span>
                </div>

                {/* Purchase Link 1 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Purchase Link 1 URL
                    </label>
                    <input
                      type="url"
                      value={pubPurchaseLink1}
                      onChange={(e) => setPubPurchaseLink1(e.target.value)}
                      placeholder="https://amazon.in/dp/..."
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Button 1 Label
                    </label>
                    <input
                      type="text"
                      value={pubPurchaseLabel1}
                      onChange={(e) => setPubPurchaseLabel1(e.target.value)}
                      placeholder="e.g. Order on Amazon"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>
                </div>

                {/* Purchase Link 2 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Purchase Link 2 URL
                    </label>
                    <input
                      type="url"
                      value={pubPurchaseLink2}
                      onChange={(e) => setPubPurchaseLink2(e.target.value)}
                      placeholder="https://notionpress.com/... or Kindle"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Button 2 Label
                    </label>
                    <input
                      type="text"
                      value={pubPurchaseLabel2}
                      onChange={(e) => setPubPurchaseLabel2(e.target.value)}
                      placeholder="e.g. Order from Publisher / Kindle"
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Publisher & Release Year */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Publisher / Imprint</label>
                  <input
                    type="text"
                    value={pubPublisher}
                    onChange={(e) => setPubPublisher(e.target.value)}
                    placeholder="e.g. Sahitya Vriksha Press or Self-Published"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Publication Year</label>
                  <input
                    type="number"
                    value={pubYear}
                    onChange={(e) => setPubYear(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Pre-seeded Circles destination notification banner */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-800">
                  <Globe2 className="h-4 w-4 text-amber-600" />
                  Showcased in Your 3 Pre-seeded Circles
                </div>
                <p className="text-xs text-amber-800/90 leading-relaxed">
                  Your book will be published to your bookshelf and announced in:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryCircles.map((circle, idx) => (
                    <span
                      key={circle.id || idx}
                      className="px-2 py-0.5 rounded-md bg-white text-amber-900 text-xs font-mono border border-amber-200 shadow-xs"
                    >
                      {circle.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPublicationModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pubDescriptionWordCount > 600}
                  className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-md transition-all flex items-center gap-1.5 ${
                    pubDescriptionWordCount > 600
                      ? 'bg-slate-400 cursor-not-allowed opacity-60'
                      : 'bg-amber-600 hover:bg-amber-700 active:scale-95 cursor-pointer'
                  }`}
                >
                  <BookMarked className="h-4 w-4" />
                  Share Publication to Showcase & Circles
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. EDIT PUBLICATION MODAL                                                 */}
      {/* ========================================================================= */}
      {editingPublication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold">Edit Publication & Purchase Links</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingPublication(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditPublication} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setEditPubType('Physical Book')}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${
                    editPubType === 'Physical Book'
                      ? 'bg-amber-50 border-amber-500 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  Physical Book
                </button>
                <button
                  type="button"
                  onClick={() => setEditPubType('Online')}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${
                    editPubType === 'Online'
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  Online Edition
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Book Title</label>
                <input
                  type="text"
                  required
                  value={editPubTitle}
                  onChange={(e) => setEditPubTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Cover Image URL</label>
                <input
                  type="url"
                  value={editPubCoverUrl}
                  onChange={(e) => setEditPubCoverUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Description (Limit 600 words)
                  </label>
                  <span
                    className={`text-xs font-mono font-bold ${
                      editPubDescriptionWordCount > 600 ? 'text-rose-600' : 'text-slate-500'
                    }`}
                  >
                    {editPubDescriptionWordCount} / 600 words
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={editPubDescription}
                  onChange={(e) => setEditPubDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-sans"
                />
              </div>

              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Purchase Link 1</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="url"
                    value={editPubPurchaseLink1}
                    onChange={(e) => setEditPubPurchaseLink1(e.target.value)}
                    placeholder="URL"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    value={editPubPurchaseLabel1}
                    onChange={(e) => setEditPubPurchaseLabel1(e.target.value)}
                    placeholder="Button Label"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Purchase Link 2</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="url"
                    value={editPubPurchaseLink2}
                    onChange={(e) => setEditPubPurchaseLink2(e.target.value)}
                    placeholder="URL"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    value={editPubPurchaseLabel2}
                    onChange={(e) => setEditPubPurchaseLabel2(e.target.value)}
                    placeholder="Button Label"
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPublication(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editPubDescriptionWordCount > 600}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs"
                >
                  Save Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. EDIT WRITING PIECE MODAL (Poem, Story, Essay)                          */}
      {/* ========================================================================= */}
      {editingPiece && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold">Edit Literary Piece</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingPiece(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Concept</label>
                <input
                  type="text"
                  value={editConcept}
                  onChange={(e) => setEditConcept(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Full Content</label>
                <textarea
                  rows={6}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-sans leading-relaxed"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Cover Image URL</label>
                <input
                  type="url"
                  value={editCoverUrl}
                  onChange={(e) => setEditCoverUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPiece(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs"
                >
                  Save Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 10. DELETE CONFIRMATION DIALOG                                            */}
      {/* ========================================================================= */}
      {pieceToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <Trash2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">
                Delete {pieceToDelete.isPublication ? 'Publication' : 'Literary Piece'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  "{pieceToDelete.title}"
                </span>
                ? This will remove it from your literary showcase and pre-seeded circles.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPieceToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs"
              >
                Delete Piece
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
