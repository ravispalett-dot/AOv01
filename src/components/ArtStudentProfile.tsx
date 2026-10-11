import React from 'react';
import { CreatorProfile } from '../types';
import { ArtExplorerProfile } from './ArtExplorerProfile';

interface ArtStudentProfileProps {
  creator: CreatorProfile;
}

// Standardized Art Student Profile using master standard
export const ArtStudentProfile: React.FC<ArtStudentProfileProps> = ({ creator }) => {
  return <ArtExplorerProfile creator={creator} />;
};
