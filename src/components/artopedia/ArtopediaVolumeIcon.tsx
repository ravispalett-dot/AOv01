import React from 'react';
import {
  Camera,
  Cpu,
  Feather,
  Film,
  Gem,
  Globe2,
  Hammer,
  Landmark,
  Layers,
  Music,
  Palette,
  PenTool,
  Scissors,
  Theater,
  Wind,
} from 'lucide-react';
import { ArtopediaVolumeIconKey } from '../../data/artopediaVolumesConfig';

interface ArtopediaVolumeIconProps {
  icon: ArtopediaVolumeIconKey;
  className?: string;
}

export const ArtopediaVolumeIcon: React.FC<ArtopediaVolumeIconProps> = ({
  icon,
  className = 'h-4 w-4 shrink-0',
}) => {
  switch (icon) {
    case 'palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'music':
      return <Music className={className} aria-hidden="true" />;
    case 'wind':
      return <Wind className={className} aria-hidden="true" />;
    case 'theater':
      return <Theater className={className} aria-hidden="true" />;
    case 'feather':
      return <Feather className={className} aria-hidden="true" />;
    case 'camera':
      return <Camera className={className} aria-hidden="true" />;
    case 'film':
      return <Film className={className} aria-hidden="true" />;
    case 'hammer':
      return <Hammer className={className} aria-hidden="true" />;
    case 'scissors':
      return <Scissors className={className} aria-hidden="true" />;
    case 'pen-tool':
      return <PenTool className={className} aria-hidden="true" />;
    case 'landmark':
      return <Landmark className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'gem':
      return <Gem className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe2 className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
  }
};
