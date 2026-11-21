import { NewsRoomArticle } from '../types';
import ceremony2025Img from '../assets/images/awards_ceremony_2025_1795088061469.jpg';
import martHeroImg from '../assets/images/ao_mart_gallery_hero_1795072432590.jpg';
import exhibition2024Img from '../assets/images/awards_exhibition_2024_1795088061750.jpg';
import martPaintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';

export const NEWS_ROOM_IMAGE_PRESETS: Array<{ label: string; url: string }> = [
  { label: 'Awards Ceremony Stage', url: ceremony2025Img },
  { label: 'AO Mart Gallery Showcase', url: martHeroImg },
  { label: 'Fine Arts Exhibition Hall', url: exhibition2024Img },
  { label: 'Curated Studio Paintings', url: martPaintingsImg },
];

export const INITIAL_NEWS_ROOM_ARTICLES: NewsRoomArticle[] = [
  {
    id: 'ao-news-awards-2026',
    headline: 'Amar Ramesh Awards 2026: Fine Arts Nominations Now Open for Registered AO Professional Artists',
    summary:
      'Artist Ocean formally opens the 2026 Amar Ramesh Awards nomination window for Fine Arts, inviting verified Professional Artists to submit nominations with their official AO ID.',
    body: `Artist Ocean is proud to announce that nominations are officially open for the 2026 edition of the Amar Ramesh Awards in the ongoing discipline of Fine Arts. Designed to honour enduring studio dedication, craftsmanship, and original artistic voice, this year’s honour roll celebrates painters, sculptors, printmakers, and mixed-media creators across the country.

To preserve the integrity and authenticity of every citation, nominations are open exclusively to Professional Artists who are registered on Artistocean with a valid 8-character AO Professional Artist ID. Nominators simply enter the artist’s AO ID in the Awards Nomination portal to verify their profile details before submitting a Citation and Body of Work directly to the jury dossier.

Selected laureates will be conferred the official Amar Ramesh Awards Certificate of Achievement and featured prominently across Artist Ocean and AO Mart. Upcoming discipline cycles for Music & Sound, Performing Arts, Literature & Pen, Film & Photography, and Craft & Mentorship will open progressively through the 2026–2027 calendar.`,
    imageUrl: ceremony2025Img,
    category: 'AO Awards',
    author: 'Artist Ocean Editorial Desk',
    publishedAt: '2026-11-18T10:00:00.000Z',
    showInMarquee: true,
    isBreaking: true,
  },
  {
    id: 'ao-news-mart-expansion',
    headline: 'AO Mart Launches Direct Collector Checkout for Original Artworks, Signed Editions & Handcrafted Artifacts',
    summary:
      'Independent Professional Artists can now manage their own storefront outlet inside AO Mart, connecting collectors directly with studio-authenticated works.',
    body: `AO Mart—the official curated marketplace by Artist Ocean—has expanded its seller toolkit to help registered creators turn studio practice into sustainable income without losing touch with their audience.

Artists can now publish original 1-of-1 canvases, signed limited-edition photography prints, sculptures, textiles, and books directly from their Artist Ocean profile. Every listing carries complete provenance details including medium, dimensions, year created, packaging specifications, and dispatch coverage across India and international destinations.

For collectors and art lovers, AO Mart bridges the gap between discovering an artist’s life story and owning a piece of their work—ensuring every purchase supports independent creative practice directly.`,
    imageUrl: martHeroImg,
    category: 'AO Mart',
    author: 'AO Commerce & Curation Team',
    publishedAt: '2026-11-14T09:30:00.000Z',
    showInMarquee: true,
    isBreaking: true,
  },
  {
    id: 'ao-news-job-opportunities',
    headline: 'AO Job Opportunities Introduces Curated Commissions, Residencies & Art Teaching Roles',
    summary:
      'Organisations, galleries, festivals, and institutions can now discover verified creators for paid commissions, stage performances, and creative fellowships.',
    body: `Finding credible creative work shouldn’t require sifting through generic corporate job boards. Artist Ocean has introduced AO Job Opportunities—a dedicated gateway tailored for independent artists, music ensembles, designers, filmmakers, and art educators.

The portal brings together paid art commissions, residency fellowships, stage bookings, studio roles, and institutional teaching positions in one organised directory. Registered artists can apply seamlessly using their live AO Artist Profile, allowing hiring organisations and patrons to review verified portfolios, awards, and regional credentials immediately.

Brands, cultural trusts, and art schools looking to collaborate with emerging or established talent can explore discipline-filtered listings and connect with creators directly across the Artist Ocean ecosystem.`,
    imageUrl: exhibition2024Img,
    category: 'Official Announcement',
    author: 'Artist Ocean Partnerships Desk',
    publishedAt: '2026-11-10T11:15:00.000Z',
    showInMarquee: true,
    isBreaking: false,
  },
  {
    id: 'ao-news-creative-circles',
    headline: 'Regional Creative Circles Expand Across 14 Art Disciplines to Deepen Local Collaboration',
    summary:
      'AO Circles now connects artists by both city and art form, making it easier to host studio salons, rehearsals, exhibitions, and cross-disciplinary collaborations.',
    body: `Creativity flourishes in community. Over the past quarter, Artist Ocean has strengthened AO Circles to bring regional painters, classical and indie musicians, writers, dancers, and craftspeople closer together at the city and district level.

Each registered member is automatically connected with regional creative circles alongside discipline-specific collectives—enabling artists to co-host exhibitions, form musical bands, share rehearsal studios, and exchange constructive critique without the noise of mainstream social feeds.

Combined with AO Walls and AO Explore Artists, every update shared inside the community strengthens an artist’s long-term visibility across the wider Artist Ocean ecosystem.`,
    imageUrl: martPaintingsImg,
    category: 'Community Spotlight',
    author: 'Artist Ocean Community Desk',
    publishedAt: '2026-11-05T08:45:00.000Z',
    showInMarquee: true,
    isBreaking: false,
  },
];
