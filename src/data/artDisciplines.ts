import {
  Music,
  Palette,
  Camera,
  PenTool,
  Activity,
  Film,
  Sparkles,
  Utensils,
  Scissors,
  Layers,
  HelpCircle,
  Users,
  Laptop,
  Video,
  Compass,
  GraduationCap,
  Award,
  User,
  Building2,
  Star,
} from 'lucide-react';
import type { CreativeCategory, UserType, ProfileType } from '../types';

export const USER_TYPES: { type: UserType; title: string; desc: string; icon: any; circlesBadge: string }[] = [
  {
    type: 'Art Explorer',
    title: 'Art Explorer',
    desc: 'Multi-discipline collector & curator. Auto-enrolled into 3 regional circles per discipline (1 disc = 3 circles, 3 discs = 9 circles).',
    circlesBadge: 'Multi-Discipline · 3 Circles per Discipline',
    icon: Compass,
  },
  {
    type: 'Art Student',
    title: 'Art Student',
    desc: 'Apprentice developing craft in a single discipline. Auto-enrolled into 3 regional circles by default.',
    circlesBadge: 'Single Discipline · 3 Default Circles',
    icon: GraduationCap,
  },
  {
    type: 'Professional Artist',
    title: 'Professional Artist',
    desc: 'Active creator & performer in a single discipline. Auto-enrolled into 3 regional circles by default.',
    circlesBadge: 'Single Discipline · 3 Default Circles',
    icon: Award,
  },
];

export const PROFILE_TYPES: { type: ProfileType; title: string; desc: string; emoji: string; icon: any }[] = [
  {
    type: 'Individual',
    title: 'Individual',
    desc: 'Solo creator, student, collector, or practitioner',
    emoji: '👤',
    icon: User,
  },
  {
    type: 'Music Band / Ensemble',
    title: 'Music Band / Ensemble',
    desc: 'Band, choir, orchestra, or musical collective',
    emoji: '🎵',
    icon: Music,
  },
  {
    type: 'Collective / Troupe',
    title: 'Collective / Troupe',
    desc: 'Dance group, theatre troupe, artist collective',
    emoji: '🎭',
    icon: Sparkles,
  },
  {
    type: 'Art School',
    title: 'Art School',
    desc: 'Academy, college, or training institution',
    emoji: '🏫',
    icon: GraduationCap,
  },
  {
    type: 'Organization',
    title: 'Organization',
    desc: 'Trust, NGO, foundation, cultural institution',
    emoji: '🏢',
    icon: Building2,
  },
  {
    type: 'Public Figure',
    title: 'Public Figure',
    desc: 'Recognized artist, maestro, celebrity, influencer',
    emoji: '⭐',
    icon: Star,
  },
];

export const ART_DISCIPLINES: {
  category: CreativeCategory;
  name: string;
  subtitle: string;
  icon: any;
  accentBg: string;
  accentText: string;
}[] = [
  { category: 'Music', name: 'Music', subtitle: 'Vocals, instruments, scoring', icon: Music, accentBg: 'bg-violet-50', accentText: 'text-violet-600' },
  { category: 'Visual Art', name: 'Visual Art', subtitle: 'Painting, sculpture, sketching', icon: Palette, accentBg: 'bg-rose-50', accentText: 'text-rose-600' },
  { category: 'Photography', name: 'Photography', subtitle: 'Portraits, documentary, aerial', icon: Camera, accentBg: 'bg-cyan-50', accentText: 'text-cyan-600' },
  { category: 'Writing', name: 'Writing', subtitle: 'Poetry, fiction, literature', icon: PenTool, accentBg: 'bg-amber-50', accentText: 'text-amber-600' },
  { category: 'Dance', name: 'Dance', subtitle: 'Classical, contemporary, street', icon: Activity, accentBg: 'bg-fuchsia-50', accentText: 'text-fuchsia-600' },
  { category: 'Film', name: 'Film', subtitle: 'Cinema, directing, cinematography', icon: Film, accentBg: 'bg-orange-50', accentText: 'text-orange-600' },
  { category: 'Makup Artist', name: 'Makeup Artist', subtitle: 'Bridal, editorial, SFX & stage', icon: Sparkles, accentBg: 'bg-pink-50', accentText: 'text-pink-600' },
  { category: 'Cheff', name: 'Chef', subtitle: 'Culinary arts, gastronomy, pastry', icon: Utensils, accentBg: 'bg-emerald-50', accentText: 'text-emerald-600' },
  { category: 'Digital/IT', name: 'Digital/IT', subtitle: 'Creative tech, GenAI, Web3, code', icon: Laptop, accentBg: 'bg-sky-50', accentText: 'text-sky-600' },
  { category: 'Content Creator', name: 'Content Creator', subtitle: 'Vlogs, podcasts, live streams', icon: Video, accentBg: 'bg-red-50', accentText: 'text-red-600' },
  { category: 'Theatre', name: 'Theatre', subtitle: 'Acting, stagecraft, dramatics', icon: Users, accentBg: 'bg-indigo-50', accentText: 'text-indigo-600' },
  { category: 'Craft', name: 'Craft', subtitle: 'Handicraft, pottery, weaving', icon: Scissors, accentBg: 'bg-yellow-50', accentText: 'text-yellow-700' },
  { category: 'Design', name: 'Design', subtitle: 'Fashion, graphic, industrial', icon: Layers, accentBg: 'bg-teal-50', accentText: 'text-teal-600' },
  { category: 'Other', name: 'Other', subtitle: 'Custom or multidisciplinary art', icon: HelpCircle, accentBg: 'bg-slate-100', accentText: 'text-slate-600' },
];
