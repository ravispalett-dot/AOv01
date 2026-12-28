import { Circle, CreativeCategory, Creation, CreatorProfile, Post } from '../types';
import {
  RegionalCircle,
  generate3RegionalCircles,
  getCreatorRegionalCircles,
  isCreationInRegionalCircle,
  isPostInRegionalCircle,
  matchesCategoryName,
} from './circleUtils';

export const SHOWCASE_POST_PREFIX = 'showcase-post-';

export const isSynthesizedShowcasePostId = (postId: string): boolean =>
  postId.startsWith(SHOWCASE_POST_PREFIX);

export const extractCreationIdFromShowcasePostId = (postId: string): string | null =>
  isSynthesizedShowcasePostId(postId) ? postId.slice(SHOWCASE_POST_PREFIX.length) : null;

/**
 * Returns the 3 pre-seeded regional circles (District, State, Pan-India)
 * associated with a creator and an optional specific discipline.
 */
export const getPreSeededCirclesForItem = (
  author: CreatorProfile | undefined,
  categoryOverride?: CreativeCategory | string
): RegionalCircle[] => {
  if (!author) return [];

  const resolvedCategory = (categoryOverride ||
    author.primaryCategory ||
    author.categories?.[0] ||
    'Visual Art') as CreativeCategory;

  const regional = generate3RegionalCircles({
    category: resolvedCategory,
    artStyle: author.artStyle,
    country: author.country || 'India',
    state: author.state || author.region,
    region: author.state || author.region,
    district: author.district || author.locality || author.cityVillage,
    locality: author.locality || author.cityVillage || author.district,
    creatorId: author.id,
    creatorName: author.artistName || author.name,
  });

  // Order hyperlocal-first: District -> State -> Pan-India
  const order: Record<string, number> = { district: 0, state: 1, country: 2 };
  return [...regional].sort(
    (a, b) => (order[a.hierarchyLevel] ?? 3) - (order[b.hierarchyLevel] ?? 3)
  );
};

/**
 * Resolves the pre-seeded regional circles to display on an AO Wall / Circle post card.
 * Includes the post's explicit circle (if any) plus the author's pre-seeded regional circles
 * for showcase creations or discipline-matched posts.
 */
export const resolvePreSeededCirclesForPost = (
  post: Post,
  author: CreatorProfile | undefined,
  linkedCreation?: Creation,
  extraCircles?: RegionalCircle[]
): RegionalCircle[] => {
  const map = new Map<string, RegionalCircle>();

  if (extraCircles) {
    extraCircles.forEach((c) => {
      if (c && c.id && !map.has(c.id)) {
        map.set(c.id, c);
      }
    });
  }

  const baseCategory = linkedCreation?.category || post.category || author?.primaryCategory;
  const authorCircles = author
    ? getPreSeededCirclesForItem(author, baseCategory)
    : [];

  // If the post explicitly targets one of the author's circles, put it first
  if (post.circleId) {
    const matched = authorCircles.find((c) => c.id === post.circleId);
    if (matched) {
      map.set(matched.id, matched);
    } else if (post.circleName) {
      map.set(post.circleId, {
        id: post.circleId,
        name: post.circleName,
        description: `Pre-seeded AO Circle: ${post.circleName}`,
        category: (baseCategory || 'Visual Art') as CreativeCategory,
        creatorId: author?.id || 'artistocean-network',
        creatorName: author?.artistName || 'Artistocean India',
        memberCount: 1200,
        coverImage: '',
        createdAt: post.createdAt,
        levelLabel: 'India (Default)',
        hierarchyLevel: post.circleName.toLowerCase().includes('india') ? 'country' : 'district',
      });
    }
  }

  // Always attach the author's pre-seeded regional circles (District, State, Pan-India)
  // for this post's discipline so every user post reflects across their pre-seeded groups.
  authorCircles.forEach((c) => {
    if (!map.has(c.id)) {
      map.set(c.id, c);
    }
  });

  // If author is an Art Explorer with multiple circles and none matched yet, include their regional circles
  if (map.size === 0 && author) {
    getCreatorRegionalCircles(author).forEach((c) => {
      if (!map.has(c.id)) map.set(c.id, c);
    });
  }

  return Array.from(map.values());
};

/**
 * Converts a published Creation (My Showcase item) into a rich Post object
 * so it can be presented uniformly as a Post on Global AO Wall and AO Circles Pages.
 */
export const creationToFeedPost = (
  creation: Creation,
  author: CreatorProfile | undefined,
  preferredCircle?: Circle | RegionalCircle | null
): Post => {
  const preSeeded = getPreSeededCirclesForItem(author, creation.category);
  const primaryCircle = preferredCircle || preSeeded[0];

  const resolvedCircleId =
    preferredCircle?.id || creation.circleId || primaryCircle?.id;
  const resolvedCircleName =
    preferredCircle?.name || creation.circleName || primaryCircle?.name;

  const mediaUrl =
    creation.mediaUrl ||
    creation.thumbnail_url ||
    creation.posterUrl ||
    creation.images?.[0] ||
    undefined;

  const cleanDesc = (creation.description || '').trim();
  const typeTag = creation.content_type || creation.style || creation.category;
  const text = cleanDesc
    ? `${creation.title} — ${cleanDesc}`
    : `New ${typeTag} showcase: "${creation.title}"${resolvedCircleName ? ` in ${resolvedCircleName}` : ''}.`;

  return {
    id: `${SHOWCASE_POST_PREFIX}${creation.id}`,
    creatorId: creation.creatorId,
    text,
    mediaUrl,
    creationId: creation.id,
    circleId: resolvedCircleId,
    circleName: resolvedCircleName,
    category: creation.category,
    postType: 'creation',
    state: author?.state || author?.region,
    district: author?.district || author?.locality || author?.cityVillage,
    createdAt: creation.createdAt || creation.updatedAt || new Date().toISOString(),
    likesCount: creation.likesCount || 0,
    commentsCount: 0,
    reachCount: Math.max(120, (creation.likesCount || 0) * 14 + 180),
    comments: [],
  };
};

export interface UnifiedFeedEntry {
  post: Post;
  author?: CreatorProfile;
  linkedCreation?: Creation;
  preSeededCircles: RegionalCircle[];
  isSynthesizedShowcase: boolean;
}

const getPostTimestamp = (iso?: string): number => {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
};

/**
 * Checks if a post belongs to a specific AO Circle (pre-seeded regional or custom/school).
 */
export const doesPostBelongToCircle = (
  post: Post,
  circle: Circle,
  creators: CreatorProfile[]
): boolean => {
  if (post.circleId && post.circleId === circle.id) return true;
  if (
    post.circleName &&
    circle.name &&
    post.circleName.trim().toLowerCase() === circle.name.trim().toLowerCase()
  ) {
    return true;
  }

  const regional = circle as Partial<RegionalCircle>;
  if (regional.hierarchyLevel) {
    return isPostInRegionalCircle(post, circle as RegionalCircle, creators);
  }

  if (circle.isSchoolCircle) {
    return (
      post.circleId === circle.id ||
      post.creatorId === circle.schoolProfileId ||
      post.creatorId === circle.creatorId
    );
  }

  if (post.category && matchesCategoryName(circle.category, post.category)) return true;
  const author = creators.find((c) => c.id === post.creatorId);
  return Boolean(author && matchesCategoryName(circle.category, author.primaryCategory));
};

/**
 * Checks if a creation belongs to a specific AO Circle (pre-seeded regional or custom/school).
 */
export const doesCreationBelongToCircle = (
  creation: Creation,
  circle: Circle,
  creators: CreatorProfile[]
): boolean => {
  if (creation.publishStatus === 'draft') return false;
  if (creation.circleId && creation.circleId === circle.id) return true;
  if (
    creation.circleName &&
    circle.name &&
    creation.circleName.trim().toLowerCase() === circle.name.trim().toLowerCase()
  ) {
    return true;
  }

  const regional = circle as Partial<RegionalCircle>;
  if (regional.hierarchyLevel) {
    return isCreationInRegionalCircle(creation, circle as RegionalCircle, creators);
  }

  if (circle.isSchoolCircle) {
    return (
      creation.creatorId === circle.schoolProfileId ||
      creation.creatorId === circle.creatorId ||
      Boolean(circle.studentProfileIds?.includes(creation.creatorId))
    );
  }

  return matchesCategoryName(circle.category, creation.category);
};

/**
 * Builds a unified reverse-chronological Posts stream combining:
 * 1. All published Posts (including posts published in any pre-seeded group by any user)
 * 2. All published User Showcase Creations (automatically formatted as Posts along with their pre-seeded groups)
 *
 * Automatically deduplicates same-creation broadcast posts so each showcase work appears once
 * with all of its pre-seeded group badges attached.
 */
export const buildUnifiedPostsStream = (params: {
  posts: Post[];
  creations: Creation[];
  creators: CreatorProfile[];
  targetCircle?: Circle | null;
  deduplicateByCreationId?: boolean;
}): UnifiedFeedEntry[] => {
  const {
    posts,
    creations,
    creators,
    targetCircle = null,
    deduplicateByCreationId = true,
  } = params;

  const creatorById = new Map<string, CreatorProfile>();
  creators.forEach((c) => {
    creatorById.set(c.id, c);
    if (c.userId && !creatorById.has(c.userId)) {
      creatorById.set(c.userId, c);
    }
  });

  const creationById = new Map<string, Creation>();
  creations.forEach((cr) => creationById.set(cr.id, cr));

  // Filter real posts if scoped to a specific circle; on Global AO Wall, include ALL posts from all groups/users
  const relevantPosts = targetCircle
    ? posts.filter((p) => doesPostBelongToCircle(p, targetCircle, creators))
    : posts;

  // Group duplicate creationId posts (e.g. legacy 3-circle broadcast) into one entry with combined circles
  const entriesByCreationId = new Map<string, UnifiedFeedEntry>();
  const finalEntries: UnifiedFeedEntry[] = [];
  const coveredCreationIds = new Set<string>();

  for (const post of relevantPosts) {
    const author = creatorById.get(post.creatorId);
    const linkedCreation = post.creationId ? creationById.get(post.creationId) : undefined;

    // Skip posts linked to a draft creation
    if (linkedCreation && linkedCreation.publishStatus === 'draft') {
      continue;
    }

    const postPreSeededCircles = resolvePreSeededCirclesForPost(
      post,
      author,
      linkedCreation
    );

    if (deduplicateByCreationId && post.creationId) {
      const existing = entriesByCreationId.get(post.creationId);
      if (existing) {
        // Merge any additional circle badges onto the canonical post entry
        const mergedMap = new Map<string, RegionalCircle>();
        existing.preSeededCircles.forEach((c) => mergedMap.set(c.id, c));
        postPreSeededCircles.forEach((c) => {
          if (!mergedMap.has(c.id)) mergedMap.set(c.id, c);
        });
        existing.preSeededCircles = Array.from(mergedMap.values());
        // Prefer the newest timestamp or higher engagement
        if (getPostTimestamp(post.createdAt) > getPostTimestamp(existing.post.createdAt)) {
          existing.post = {
            ...post,
            likesCount: Math.max(post.likesCount, existing.post.likesCount),
            commentsCount: Math.max(post.commentsCount, existing.post.commentsCount),
          };
        }
        continue;
      }

      const entry: UnifiedFeedEntry = {
        post,
        author,
        linkedCreation,
        preSeededCircles: postPreSeededCircles,
        isSynthesizedShowcase: false,
      };
      entriesByCreationId.set(post.creationId, entry);
      coveredCreationIds.add(post.creationId);
      finalEntries.push(entry);
      continue;
    }

    if (post.creationId) {
      coveredCreationIds.add(post.creationId);
    }

    finalEntries.push({
      post,
      author,
      linkedCreation,
      preSeededCircles: postPreSeededCircles,
      isSynthesizedShowcase: false,
    });
  }

  // Now append all published Showcase Creations that do not yet have a Post representation
  const relevantCreations = targetCircle
    ? creations.filter((cr) => doesCreationBelongToCircle(cr, targetCircle, creators))
    : creations.filter((cr) => cr.publishStatus !== 'draft');

  for (const creation of relevantCreations) {
    if (coveredCreationIds.has(creation.id)) continue;
    const author = creatorById.get(creation.creatorId);
    const synthesizedPost = creationToFeedPost(creation, author, targetCircle);
    const preSeededCircles = resolvePreSeededCirclesForPost(
      synthesizedPost,
      author,
      creation
    );

    finalEntries.push({
      post: synthesizedPost,
      author,
      linkedCreation: creation,
      preSeededCircles,
      isSynthesizedShowcase: true,
    });
    coveredCreationIds.add(creation.id);
  }

  return finalEntries.sort(
    (a, b) => getPostTimestamp(b.post.createdAt) - getPostTimestamp(a.post.createdAt)
  );
};
