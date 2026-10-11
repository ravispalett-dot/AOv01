import React from 'react';
import { CreatorProfile } from '../types';
import { ArtExplorerProfile } from './ArtExplorerProfile';

interface ProfessionalArtistProfileProps {
  creator: CreatorProfile;
}

// Standardized Professional Artist Profile using master standard
export const ProfessionalArtistProfile: React.FC<ProfessionalArtistProfileProps> = ({ creator }) => {
  return <ArtExplorerProfile creator={creator} />;
};
