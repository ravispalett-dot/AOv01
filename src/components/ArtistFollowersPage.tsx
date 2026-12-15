import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Crown,
  MapPin,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { CreatorProfile } from '../types';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { getArtistOceanId } from '../utils/artistOceanId';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';

interface ArtistFollowersPageProps {
  creator: CreatorProfile;
  followers: CreatorProfile[];
  totalFollowersCount: number;
  isFollowingInApp: (creatorId: string) => boolean;
  onToggleFollow: (creatorId: string) => void;
  onOpenFollowerProfile: (creatorId: string) => void;
  onBackToPublicProfile: () => void;
  activeProfileId?: string;
}

const SERIF_FONT = "'Playfair Display', Georgia, 'Times New Roman', serif";

type FollowerRoleFilter = 'All' | 'Art Explorer' | 'Professional Artist' | 'Art Student' | 'Art School';

export const ArtistFollowersPage: React.FC<ArtistFollowersPageProps> = ({
  creator,
  followers,
  totalFollowersCount,
  isFollowingInApp,
  onToggleFollow,
  onOpenFollowerProfile,
  onBackToPublicProfile,
  activeProfileId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<FollowerRoleFilter>('All');
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const displayName = creator.artistName || creator.name;

  const getRoleCategory = (person: CreatorProfile): Exclude<FollowerRoleFilter, 'All'> => {
    if (isArtSchoolProfile(person)) return 'Art School';
    if (person.userType === 'Art Explorer') return 'Art Explorer';
    if (person.userType === 'Art Student') return 'Art Student';
    return 'Professional Artist';
  };

  const roleCounts = useMemo(() => {
    const counts: Record<FollowerRoleFilter, number> = {
      All: followers.length,
      'Art Explorer': 0,
      'Professional Artist': 0,
      'Art Student': 0,
      'Art School': 0,
    };
    for (const person of followers) {
      const cat = getRoleCategory(person);
      counts[cat] += 1;
    }
    return counts;
  }, [followers]);

  const filteredFollowers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return followers.filter((person) => {
      if (roleFilter !== 'All' && getRoleCategory(person) !== roleFilter) {
        return false;
      }
      if (!q) return true;
      const name = (person.artistName || person.name || '').toLowerCase();
      const cat = (person.primaryCategory || '').toLowerCase();
      const loc = [person.cityVillage, person.locality, person.district, person.state]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      const aoId = getArtistOceanId(person).toLowerCase();
      return name.includes(q) || cat.includes(q) || loc.includes(q) || aoId.includes(q);
    });
  }, [followers, roleFilter, searchQuery]);

  return (
    <div className="w-full min-h-screen bg-[#F8F6F1] text-slate-900 antialiased">
      {/* Minimal Header (Artopedia Style) */}
      <header className="sticky top-0 z-40 w-full bg-[#F8F6F1]/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToPublicProfile}
            className="group flex items-center text-left focus:outline-none rounded-lg transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer shrink-0"
            title={`Return to ${displayName}'s Public Profile`}
            aria-label={`Return to ${displayName}'s Public Profile`}
          >
            <div className="sm:hidden">
              <ArtistOceanLogo isDark={false} size="sm" showText={true} />
            </div>
            <div className="hidden sm:block">
              <ArtistOceanLogo isDark={false} size="md" showText={true} />
            </div>
          </button>

          <button
            type="button"
            onClick={onBackToPublicProfile}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#192868]/15 bg-[#192868] hover:bg-[#101C4D] text-white onboarding-white-text px-3.5 sm:px-4 py-2 text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>Back to Public Profile</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12 space-y-8">
        {/* Masthead & Total Followers Stat */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-stone-200/90">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#9E7422]">
              Community &amp; Patronage
            </div>
            <h1
              style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
              className="text-3xl sm:text-4xl font-bold text-[#192868] leading-tight"
            >
              Followers of {displayName}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Art lovers, collectors, fellow artists, students, and cultural institutions following{' '}
              <span className="font-semibold text-[#192868]">{displayName}</span> on Artist Ocean.
            </p>
          </div>

          <div className="inline-flex items-center gap-3 rounded-2xl border border-[#DFC686] bg-white px-5 py-3.5 shadow-2xs shrink-0 self-start md:self-auto">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FAF6EA] border border-[#E5DAC0] text-[#192868]">
              <Users className="h-5 w-5 text-[#9E7422]" />
            </div>
            <div>
              <div className="text-2xl font-bold text-[#192868] leading-none tabular-nums">
                {totalFollowersCount.toLocaleString()}
              </div>
              <div className="text-xs font-medium text-slate-500 mt-1">
                Total People Following
              </div>
            </div>
          </div>
        </div>

        {/* Search & Role Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'All', label: 'All Followers' },
                { id: 'Art Explorer', label: 'Art Explorers' },
                { id: 'Professional Artist', label: 'Artists' },
                { id: 'Art Student', label: 'Students' },
                { id: 'Art School', label: 'Art Schools' },
              ] as Array<{ id: FollowerRoleFilter; label: string }>
            ).map((tab) => {
              const count = roleCounts[tab.id];
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRoleFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#192868] border-[#192868] text-white onboarding-white-text shadow-xs'
                      : 'bg-white border-stone-200 text-slate-700 hover:border-[#DFC686] hover:text-[#192868]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-[#F5CE67]' : 'text-slate-400'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search followers by name, city, art..."
              className="w-full rounded-xl border border-stone-200 bg-white pl-10 pr-9 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#192868]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Followers Directory Grid */}
        {filteredFollowers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredFollowers.map((person) => {
              const personDisplayName = person.artistName || person.name;
              const personInitial = (personDisplayName || 'A').trim().charAt(0).toUpperCase();
              const personLocation = [
                person.cityVillage || person.locality,
                person.state || person.region,
              ]
                .filter(Boolean)
                .join(', ');
              const personAoId = getArtistOceanId(person);
              const personAvatarFailed = Boolean(failedAvatars[person.id]);
              const personIsFollowed = isFollowingInApp(person.id);
              const personIsSelf = activeProfileId === person.id;
              const personIsVerified = person.verificationStatus === 'verified';
              const personIsPrime = person.tier === 'prime';
              const roleLabel = isArtSchoolProfile(person)
                ? 'Art School'
                : person.userType || 'Art Explorer';

              return (
                <article
                  key={person.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E5DAC0] bg-white hover:border-[#C78C20] hover:shadow-[0_14px_30px_-18px_rgba(9,20,52,0.24)] p-4 sm:p-5 transition-all duration-200"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenFollowerProfile(person.id)}
                        className="relative h-14 w-14 rounded-2xl overflow-hidden border border-[#DFC686] bg-[#FAF6EA] shrink-0 flex items-center justify-center cursor-pointer"
                        aria-label={`View ${personDisplayName}'s public profile`}
                      >
                        {person.avatar && !personAvatarFailed ? (
                          <img
                            src={resolveSafeImageUrl(person.avatar)}
                            alt={personDisplayName}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedAvatars((prev) => ({ ...prev, [person.id]: true }))
                            }
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <span
                            style={{ fontFamily: SERIF_FONT }}
                            className="text-lg font-bold text-[#192868]"
                          >
                            {personInitial}
                          </span>
                        )}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenFollowerProfile(person.id)}
                            className="text-sm font-bold text-[#192868] hover:text-[#9E7422] truncate text-left transition-colors cursor-pointer"
                          >
                            {personDisplayName}
                          </button>
                          {personIsVerified && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                              aria-label="Verified Member"
                            />
                          )}
                          {personIsPrime && (
                            <Crown
                              className="h-3.5 w-3.5 text-amber-500 shrink-0"
                              aria-label="Prime Member"
                            />
                          )}
                        </div>

                        <div className="text-xs font-semibold text-[#9E7422] truncate">
                          {roleLabel}
                          {person.primaryCategory ? ` · ${person.primaryCategory}` : ''}
                        </div>

                        {personLocation && (
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate">
                            <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                            <span className="truncate">{personLocation}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-slate-400 truncate">
                      {personAoId}
                    </div>
                  </div>

                  <div className="pt-3.5 mt-3.5 border-t border-[#EFE8D8] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenFollowerProfile(person.id)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#192868] hover:text-[#9E7422] transition-colors cursor-pointer"
                    >
                      <span>View Profile</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {!personIsSelf && (
                      <button
                        type="button"
                        onClick={() => onToggleFollow(person.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                          personIsFollowed
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-[#FAF6EA] border border-[#DFC686] text-[#192868] hover:bg-[#192868] hover:text-white hover:border-[#192868]'
                        }`}
                      >
                        {personIsFollowed ? (
                          <>
                            <UserCheck className="h-3 w-3" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3 w-3" />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#DFC686] bg-white px-6 py-12 text-center space-y-2">
            <Users className="h-8 w-8 text-[#9E7422] mx-auto opacity-75" />
            <h3 className="text-base font-bold text-[#192868]">No matching followers found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Try clearing your search or selecting a different member category filter.
            </p>
          </div>
        )}

        {/* Footer note when total count exceeds listed directory profiles */}
        {totalFollowersCount > followers.length && roleFilter === 'All' && !searchQuery.trim() && (
          <div className="rounded-xl border border-[#E5DAC0] bg-white/80 px-5 py-3.5 text-center text-xs text-slate-600">
            Showing <strong className="text-[#192868] tabular-nums">{followers.length}</strong> featured community followers out of{' '}
            <strong className="text-[#192868] tabular-nums">{totalFollowersCount.toLocaleString()}</strong> total followers across Artist Ocean.
          </div>
        )}
      </main>
    </div>
  );
};
