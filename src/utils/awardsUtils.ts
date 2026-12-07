import type { ArtistAward, CreatorProfile } from '../types';

export const getDefaultAwardsForCreator = (creator: CreatorProfile): ArtistAward[] => {
  if (Array.isArray(creator.awards)) {
    return creator.awards;
  }

  const isStudent = creator.userType === 'Art Student';
  const category = creator.primaryCategory || 'Visual Art';
  const stateName = creator.state || 'Karnataka';
  const styleLabel = creator.artStyle || category;

  if (isStudent) {
    return [
      {
        id: `default-award-${creator.id}-1`,
        awardName: `National Young Scholar Merit Award in ${category}`,
        awardedYear: '2024',
        awardGrantedYear: '2025',
        awardPhotos: [
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=1200&q=80',
        ],
        awardDescription: `Conferred for outstanding studio research, material experimentation, and academic excellence in ${styleLabel} at the ${stateName} Annual Student Fine Arts & Cultural Conclave.`,
        createdAt: '2025-01-15',
      },
      {
        id: `default-award-${creator.id}-2`,
        awardName: `${stateName} State Youth Biennale Jury Commendation`,
        awardedYear: '2023',
        awardGrantedYear: '2024',
        awardPhotos: [
          'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
        ],
        awardDescription: `Awarded first-place student honours and citation scroll for emerging contribution to ${category} (${styleLabel}) and collaborative peer studio workshops.`,
        createdAt: '2024-06-20',
      },
    ];
  }

  return [
    {
      id: `default-award-${creator.id}-1`,
      awardName: `National Akademi Excellence Samman in ${category}`,
      awardedYear: '2023',
      awardGrantedYear: '2024',
      awardPhotos: [
        'https://images.unsplash.com/photo-1578269174936-2709b6aeb913?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      ],
      awardDescription: `Prestigious national recognition honoring ${creator.artistName || creator.name} for sustained mastery, heritage preservation, and pioneering contributions to ${category} (${styleLabel}).`,
      createdAt: '2024-03-10',
    },
    {
      id: `default-award-${creator.id}-2`,
      awardName: `${stateName} State Cultural Gaurav Puraskar`,
      awardedYear: '2021',
      awardGrantedYear: '2022',
      awardPhotos: [
        'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
      ],
      awardDescription: `State-level felicitation, bronze plaque, and citation scroll presented for excellence in ${styleLabel} and mentorship across regional ${stateName} cultural guilds.`,
      createdAt: '2022-11-01',
    },
  ];
};
