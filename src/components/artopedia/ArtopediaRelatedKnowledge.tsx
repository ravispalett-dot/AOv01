import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe2,
  Link2,
  Network,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  KNOWLEDGE_RECORD_TYPE_LABELS,
  KnowledgeNodeRecord,
  getGroupedRelatedKnowledge,
} from '../../data/artopediaRelationships';
import { ArtopediaKnowledgeMap } from './ArtopediaKnowledgeMap';

interface ArtopediaRelatedKnowledgeProps {
  recordId: string;
  recordTitle: string;
  allowPreviewArticles?: boolean;
  onNavigateNode: (node: KnowledgeNodeRecord) => void;
  onOpenRelationshipManager?: () => void;
  onExploreCountriesDirectory?: () => void;
  onExploreGlobalSearch?: () => void;
}

/**
 * Dedicated "Explore Related Knowledge" section for Artopedia articles and discipline pages.
 * Renders only approved, verified connections organized across groups A–H with expandable
 * categories, optional Interactive Knowledge Map, and contextual "Explore Further" footer.
 */
export const ArtopediaRelatedKnowledge: React.FC<ArtopediaRelatedKnowledgeProps> = ({
  recordId,
  recordTitle,
  allowPreviewArticles = false,
  onNavigateNode,
  onOpenRelationshipManager,
  onExploreCountriesDirectory,
  onExploreGlobalSearch,
}) => {
  const [showKnowledgeMap, setShowKnowledgeMap] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const groupedConnections = useMemo(
    () =>
      getGroupedRelatedKnowledge(recordId, {
        includeSiblingDisciplineLinks: true,
        allowPreviewArticles,
      }),
    [recordId, allowPreviewArticles]
  );

  const totalConnections = useMemo(
    () => groupedConnections.reduce((acc, g) => acc + g.connections.length, 0),
    [groupedConnections]
  );

  const toggleGroup = (groupKey: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  if (groupedConnections.length === 0) return null;

  return (
    <section
      id="explore-related-knowledge"
      aria-labelledby="explore-related-knowledge-heading"
      className="bg-white border border-stone-200/90 p-6 sm:p-8 space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
            <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Verified Knowledge Connection Engine</span>
          </div>
          <h2
            id="explore-related-knowledge-heading"
            className="mt-1.5 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]"
          >
            Explore Related Knowledge
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
            Showing {totalConnections} verified, approved connections linked to{' '}
            <strong className="text-[#0B1E38]">{recordTitle}</strong> across{' '}
            {groupedConnections.length} active knowledge{' '}
            {groupedConnections.length === 1 ? 'category' : 'categories'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKnowledgeMap((prev) => !prev)}
            aria-expanded={showKnowledgeMap}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.13em] border transition-colors cursor-pointer whitespace-nowrap ${
              showKnowledgeMap
                ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                : 'border-[#0B1E38] bg-white text-[#0B1E38] hover:bg-[#0B1E38] hover:text-white'
            }`}
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showKnowledgeMap ? 'Hide Knowledge Map' : 'Visual Knowledge Map'}</span>
          </button>

          {onOpenRelationshipManager && (
            <button
              type="button"
              onClick={onOpenRelationshipManager}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.13em] border border-stone-300 bg-[#FAF9F6] text-stone-700 hover:border-[#0B1E38] hover:text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
              <span>Manage Relationships</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional Interactive Knowledge Map */}
      {showKnowledgeMap && (
        <ArtopediaKnowledgeMap
          centerRecordId={recordId}
          onNavigateNode={onNavigateNode}
        />
      )}

      {/* Expandable Relationship Groups (Only Groups with Approved Records) */}
      <div className="space-y-4">
        {groupedConnections.map(({ group, connections }) => {
          const isCollapsed = Boolean(collapsedGroups[group.key]);
          return (
            <div key={group.key} className="border border-stone-200/90 bg-[#FAF9F6]">
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                aria-expanded={!isCollapsed}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 text-left bg-[#F2EFE8]/80 hover:bg-[#ECE7DD] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-[#0E7490]">
                      GROUP {group.code}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1E38]">
                      {group.title}
                    </h3>
                    <span className="text-xs font-mono text-stone-500 tabular-nums">
                      ({connections.length})
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-stone-600">{group.subtitle}</p>
                </div>
                {isCollapsed ? (
                  <ChevronDown className="h-4 w-4 text-stone-500 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-stone-500 shrink-0" aria-hidden="true" />
                )}
              </button>

              {!isCollapsed && (
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {connections.map((conn) => (
                    <article
                      key={`${conn.relationshipId}-${conn.node.id}`}
                      className="flex flex-col bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 transition-colors p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold uppercase tracking-[0.13em] text-[#0E7490]">
                          {KNOWLEDGE_RECORD_TYPE_LABELS[conn.node.recordType]}
                        </span>
                        <span className="font-semibold text-[#9A5B32]">
                          {conn.directionality === 'bidirectional' ? '↔ ' : '→ '}
                          {conn.relationshipLabel}
                        </span>
                      </div>

                      <h4 className="mt-1.5 text-base font-bold text-[#0B1E38] leading-snug">
                        <button
                          type="button"
                          onClick={() => onNavigateNode(conn.node)}
                          className="text-left hover:text-[#0E7490] transition-colors cursor-pointer"
                        >
                          {conn.node.flag ? `${conn.node.flag} ` : ''}
                          {conn.node.title}
                        </button>
                      </h4>

                      <p className="mt-1.5 text-xs text-stone-600 leading-relaxed line-clamp-2">
                        {conn.node.description}
                      </p>

                      <div className="mt-auto pt-3 mt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] text-stone-500">
                          <ShieldCheck className="h-3 w-3 text-[#0E7490] shrink-0" aria-hidden="true" />
                          <span>Verified Link</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigateNode(conn.node)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.13em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Explore</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Explore Further Contextual Navigation Strip */}
      <div className="pt-5 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <Compass className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
          <span>
            <strong className="text-[#0B1E38]">Explore Further:</strong> Continue navigating across Artopedia&apos;s global search index and 195-country cultural directory.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onExploreGlobalSearch && (
            <button
              type="button"
              onClick={onExploreGlobalSearch}
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.13em] text-[#0E7490] hover:text-[#0B1E38] cursor-pointer whitespace-nowrap"
            >
              <span>Search Artopedia</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {onExploreCountriesDirectory && (
            <button
              type="button"
              onClick={onExploreCountriesDirectory}
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.13em] text-[#0B1E38] hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
            >
              <Globe2 className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
              <span>195-Country Directory</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
