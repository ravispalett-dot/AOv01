import { ArtCollection } from '../types';

export const INITIAL_COLLECTIONS: ArtCollection[] = [
  {
    id: 'col-1',
    name: 'Monsoon Ragas & Street Percussion',
    description: 'Acoustic harmonies, live street percussion, and Kannada folk orchestrations that celebrate rain and native rhythm.',
    creatorId: 'user-ashwini',
    creationIds: ['creation-1', 'creation-3'],
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    createdAt: '2026-09-15',
    isPrivate: false,
  },
  {
    id: 'col-2',
    name: 'Karnataka Visual Arts & Icons',
    description: 'Contemporary watercolours, temple sculptures, and experimental mixed media collected from Bengaluru and Mysuru artists.',
    creatorId: 'user-ashwini',
    creationIds: ['creation-2', 'creation-4'],
    coverImage: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80',
    createdAt: '2026-09-22',
    isPrivate: false,
  },
];
