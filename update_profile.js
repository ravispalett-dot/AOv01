const fs = require('fs');

let file = fs.readFileSync('src/components/ArtExplorerProfile.tsx', 'utf8');

const startMarker = '{/* Assigned Regional Circles Container (Moved from Card 1, Compact Height) */}';
const endMarker = '{/* Collapsible AO Wall Regional Circles Explorer Feed */}';

const startIdx = file.indexOf(startMarker);
const endIdx = file.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  console.error("Markers not found!");
  process.exit(1);
}

const newSection = `{/* Assigned Regional Circles Container (Compact Height, Streamlined Layout with Persona Accent) */}
              <div 
                className="rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-xs space-y-2.5 transition-all"
                style={{ borderTop: \`3px solid \${persona.mainColor}\` }}
              >
                {/* Header: Ultra-Compact Single Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span 
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white shadow-2xs"
                      style={{ backgroundColor: persona.mainColor }}
                    >
                      <i className="fa-etch fa-solid fa-flower text-[10px]" />
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 tracking-tight">
                        Assigned Regional Circles ({explorerCircles.length})
                      </h2>
                      <span 
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: persona.badgeBg,
                          color: persona.badgeText,
                          borderColor: persona.badgeBorder,
                        }}
                      >
                        ● My Circles
                      </span>
                      <span className="text-[11px] text-slate-400 hidden md:inline">
                        (Country · State · District)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* + Add Additional Art Discipline Button (Only for Art Explorer) */}
                    {isExplorer && (
                      <button
                        type="button"
                        onClick={() => setAddDisciplineModalOpen(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer hover:opacity-95 active:scale-95"
                        style={{
                          backgroundColor: persona.badgeBg,
                          color: persona.badgeText,
                          border: \`1px solid \${persona.badgeBorder}\`,
                        }}
                        title="Add another Art Discipline to receive 3 new regional circles"
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[3]" style={{ color: persona.mainColor }} />
                        <span>+ Add Discipline</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCircleId(null);
                        setCurrentView('circles');
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span>Circles Hub</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Art Disciplines Filter & Management Bar (Compact) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-0.5">
                    Discipline:
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveDisciplineFilter('all')}
                    className="px-2 py-0.5 rounded-md text-xs font-bold transition-all cursor-pointer"
                    style={
                      activeDisciplineFilter === 'all'
                        ? { backgroundColor: persona.mainColor, color: '#ffffff' }
                        : { backgroundColor: '#f1f5f9', color: '#475569' }
                    }
                  >
                    All ({explorerCircles.length})
                  </button>
                  {currentDisciplines.map((cat) => {
                    const isSelected = activeDisciplineFilter === cat;
                    const count = explorerCircles.filter((c) => c.category === cat).length || 3;
                    return (
                      <div
                        key={cat}
                        className="inline-flex items-center gap-1.5 pl-2 pr-1 py-0.5 rounded-md text-xs font-semibold transition-all border"
                        style={
                          isSelected
                            ? {
                                borderColor: persona.mainColor,
                                backgroundColor: persona.badgeBg,
                                color: persona.badgeText,
                                fontWeight: 700,
                              }
                            : {
                                borderColor: '#e2e8f0',
                                backgroundColor: '#ffffff',
                                color: '#475569',
                              }
                        }
                      >
                        <span
                          onClick={() => setActiveDisciplineFilter(cat)}
                          className="cursor-pointer hover:underline"
                        >
                          {cat} ({count})
                        </span>
                        {currentDisciplines.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveDiscipline(cat);
                            }}
                            className="h-3.5 w-3.5 rounded-full hover:bg-red-100 hover:text-red-700 text-slate-400 flex items-center justify-center text-[9px] cursor-pointer"
                            title={\`Remove \${cat} discipline\`}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* The Circle Cards Grid (Responsive 1/2/3/4 Columns, Sleek Compact Height) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                  {displayedCircles.map((circle) => {
                    const isCountry = circle.hierarchyLevel === 'country';
                    const isState = circle.hierarchyLevel === 'state';
                    const tierBadge = isCountry
                      ? { label: 'Pan-India', bg: 'bg-amber-50 text-amber-800 border-amber-200/90', dot: 'bg-amber-500' }
                      : isState
                      ? { label: 'State Guild', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/90', dot: 'bg-emerald-500' }
                      : { 
                          label: 'District Hyperlocal', 
                          bg: '', 
                          dot: persona.mainColor,
                          style: {
                            backgroundColor: persona.badgeBg,
                            color: persona.badgeText,
                            borderColor: persona.badgeBorder,
                          }
                        };
                    return (
                      <div
                        key={circle.id}
                        onClick={() => navigateToCircle(circle.id, circle)}
                        className="group cursor-pointer p-2 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50/90 hover:shadow-xs transition-all shadow-2xs flex items-center gap-2 active:scale-[0.99]"
                        style={{}}
                        title={\`Enter \${circle.name}\`}
                      >
                        {/* Artwork Thumbnail with Cultural Emblem */}
                        <div className="relative h-9 w-9 shrink-0 rounded-lg overflow-hidden shadow-2xs border border-slate-200/80 bg-slate-100">
                          <img
                            src={circle.coverImage}
                            alt={circle.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                          <span 
                            className="absolute bottom-0.5 left-0.5 flex items-center justify-center h-3.5 w-3.5 rounded bg-white/95 backdrop-blur-xs shadow-2xs"
                            style={{ color: persona.mainColor }}
                          >
                            <i className="fa-etch fa-solid fa-flower text-[7px]" />
                          </span>
                        </div>

                        {/* Content Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[9px]">
                            <span 
                              className={\`inline-flex items-center gap-1 font-bold px-1.5 py-0.2 rounded border \${tierBadge.bg}\`}
                              style={tierBadge.style}
                            >
                              <span 
                                className="h-1.5 w-1.5 rounded-full" 
                                style={isCountry || isState ? undefined : { backgroundColor: persona.mainColor }}
                              />
                              <span>{tierBadge.label}</span>
                            </span>
                            {circle.category && (
                              <span className="text-slate-500 font-semibold truncate hidden sm:inline-block">
                                {circle.category}
                              </span>
                            )}
                          </div>
                          <h4 
                            className="font-display font-bold text-xs text-slate-900 truncate leading-snug mt-0.5 group-hover:underline"
                            style={{}}
                          >
                            {circle.name}
                          </h4>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5">
                            <span className="truncate text-slate-600 font-medium">
                              {circle.creatorName}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-mono text-slate-500 font-medium shrink-0 flex items-center gap-1">
                              <Users className="h-2.5 w-2.5 text-slate-400" />
                              <span>{circle.memberCount.toLocaleString()}</span>
                            </span>
                          </div>
                        </div>

                        {/* Interactive Arrow Button */}
                        <div 
                          className="shrink-0 flex items-center justify-center h-5 w-5 rounded-md bg-slate-100 text-slate-400 group-hover:text-white transition-colors"
                          style={{}}
                        >
                          <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Read More Button (to toggle showing all cards vs top 3) */}
                {hasMoreCircles && (
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowAllCircles(!showAllCircles)}
                      className="py-1 px-2.5 rounded-lg border font-bold transition-all flex items-center gap-1.5 shadow-2xs group cursor-pointer"
                      style={{
                        backgroundColor: persona.badgeBg,
                        color: persona.badgeText,
                        borderColor: persona.badgeBorder,
                      }}
                    >
                      <i 
                        className="fa-etch fa-solid fa-flower text-xs group-hover:rotate-45 transition-transform" 
                        style={{ color: persona.mainColor }}
                      />
                      <span>
                        {showAllCircles
                          ? 'Show Less · Top 3 Circles Only'
                          : \`Show All \${filteredCircles.length} Circles (+\${filteredCircles.length - 3} More)\`}
                      </span>
                      {showAllCircles ? (
                        <ChevronUp className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
                      )}
                    </button>
                    <span className="text-[10px] text-slate-400">
                      {showAllCircles
                        ? \`Displaying all \${filteredCircles.length} circles\`
                        : \`Showing top 3 of \${filteredCircles.length} circles\`}
                    </span>
                  </div>
                )}
              </div>
              `;

file = file.slice(0, startIdx) + newSection + file.slice(endIdx);
fs.writeFileSync('src/components/ArtExplorerProfile.tsx', file, 'utf8');
console.log('Successfully updated Assigned Regional Circles container in ArtExplorerProfile.tsx');
