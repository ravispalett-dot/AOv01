import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  FolderTree,
  Layers,
  Link2,
  Search,
  X,
} from 'lucide-react';
import {
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
} from '../../data/artopediaVolumesConfig';
import {
  CLASSIFICATION_LEVELS,
  CLASSIFICATION_LEVEL_MAP,
  DisciplineTaxonomyNode,
  ENTITY_KIND_LABELS,
  FEATURED_CLASSIFICATION_EXEMPLAR_SLUGS,
  FlattenedClassificationEntry,
  TRADITION_LABELS,
  TRADITION_SCOPE_FILTERS,
  TraditionScope,
  findClassificationEntryById,
  getArtopediaDisciplinePath,
  getDisciplinesForVolume,
  getGlobalTaxonomyStats,
  getTaxonomyStatsForVolume,
  searchClassificationNodes,
} from '../../data/artopediaClassification';
import { ArtopediaVolumeIcon } from './ArtopediaVolumeIcon';

interface ArtopediaClassificationExplorerProps {
  mode: 'volume' | 'global';
  volume?: ArtopediaVolumeConfig;
  initialDisciplineId?: string | null;
  onOpenVolume?: (volumeSlug: string) => void;
  onOpenDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
}

const VOLUME_BY_ID = new Map(ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v]));

/** Collect IDs of all ancestor nodes in a branch so expanding a deep node reveals its full path */
const collectAncestorIds = (entry: FlattenedClassificationEntry | null): string[] => {
  if (!entry) return [];
  return entry.lineage.filter((s) => s.level !== 'L1').map((s) => s.id);
};

/** Recursively filter tree nodes by query and tradition scope, keeping parents when any descendant matches */
const filterTaxonomyTree = (
  nodes: DisciplineTaxonomyNode[],
  query: string,
  tradition: TraditionScope | 'all'
): DisciplineTaxonomyNode[] => {
  const q = query.trim().toLowerCase();
  const hasFilter = q.length > 0 || tradition !== 'all';
  if (!hasFilter) return nodes;

  const result: DisciplineTaxonomyNode[] = [];
  for (const node of nodes) {
    const filteredChildren = filterTaxonomyTree(node.children, query, tradition);
    const traditionMatches =
      tradition === 'all' || node.traditions.includes(tradition);
    const textMatches =
      !q ||
      `${node.id} ${node.code} ${node.title} ${node.introduction} ${ENTITY_KIND_LABELS[node.entityKind]}`
        .toLowerCase()
        .includes(q);

    if ((traditionMatches && textMatches) || filteredChildren.length > 0) {
      result.push({
        ...node,
        children: filteredChildren,
      });
    }
  }
  return result;
};

const collectAllExpandableIds = (nodes: DisciplineTaxonomyNode[]): string[] => {
  const ids: string[] = [];
  const walk = (list: DisciplineTaxonomyNode[]) => {
    for (const node of list) {
      if (node.children.length > 0) {
        ids.push(node.id);
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return ids;
};

interface TreeBranchProps {
  nodes: DisciplineTaxonomyNode[];
  selectedId: string | null;
  expandedIds: Set<string>;
  forceExpanded: boolean;
  showDescriptionsOnRoot: boolean;
  onToggleExpand: (id: string) => void;
  onSelectNode: (id: string) => void;
  onOpenDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
  depth?: number;
}

const ClassificationTreeBranch: React.FC<TreeBranchProps> = ({
  nodes,
  selectedId,
  expandedIds,
  forceExpanded,
  showDescriptionsOnRoot,
  onToggleExpand,
  onSelectNode,
  onOpenDiscipline,
  depth = 0,
}) => {
  return (
    <ul
      role={depth === 0 ? 'tree' : 'group'}
      className={
        depth === 0
          ? 'divide-y divide-stone-100'
          : 'border-l border-stone-200 ml-4 pl-2.5 mt-1 space-y-0.5'
      }
    >
      {nodes.map((node) => {
        const hasChildren = node.children.length > 0;
        const isExpanded = forceExpanded || expandedIds.has(node.id);
        const isSelected = selectedId === node.id;
        const detailPath = getArtopediaDisciplinePath(node.primaryVolumeSlug, node.slug);
        const primaryVol = VOLUME_BY_ID.get(node.primaryVolumeId);

        return (
          <li
            key={node.id}
            role="treeitem"
            aria-expanded={hasChildren ? isExpanded : undefined}
          >
            <div
              className={`group px-3 py-3 transition-colors ${
                isSelected
                  ? 'bg-[#F1F5F8] border-l-2 border-[#0E7490]'
                  : 'hover:bg-[#FAF9F6] border-l-2 border-transparent'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleExpand(node.id);
                      }}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${node.title}`}
                      className="mt-0.5 flex h-5 w-5 items-center justify-center text-stone-500 hover:text-[#0B1E38] cursor-pointer shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    <span
                      className="mt-0.5 flex h-5 w-5 items-center justify-center text-stone-300 shrink-0"
                      aria-hidden="true"
                    >
                      <span className="h-1 w-1 bg-stone-300" />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectNode(node.id);
                        if (hasChildren && !isExpanded) {
                          onToggleExpand(node.id);
                        }
                      }}
                      className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-left cursor-pointer focus:outline-none w-full"
                    >
                      <span
                        className={`font-mono text-[11px] font-bold tracking-wider shrink-0 ${
                          isSelected ? 'text-[#0E7490]' : 'text-stone-400'
                        }`}
                      >
                        {node.level}
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          isSelected
                            ? 'font-bold text-[#0B1E38]'
                            : depth === 0
                            ? 'font-semibold text-[#0B1E38] group-hover:text-[#0E7490]'
                            : 'font-medium text-stone-700 group-hover:text-[#0B1E38]'
                        }`}
                      >
                        {node.title}
                      </span>
                      {node.isCrossVolumeReference && primaryVol && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#9A5B32] font-medium">
                          <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Canonical in {primaryVol.volumeNumber}</span>
                        </span>
                      )}
                    </button>

                    {showDescriptionsOnRoot && depth === 0 && (
                      <p className="mt-1 text-xs text-stone-600 leading-relaxed line-clamp-2">
                        {node.introduction}
                      </p>
                    )}
                  </div>
                </div>

                {/* Dedicated Explore Link to Reusable Discipline Detail Page */}
                <div className="flex items-center gap-2 shrink-0 pt-0.5">
                  {hasChildren && (
                    <span className="text-[11px] text-stone-400 tabular-nums hidden sm:inline">
                      {node.children.length} sub
                    </span>
                  )}
                  <a
                    href={detailPath}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenDiscipline(node.primaryVolumeSlug, node.slug);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0E7490] hover:text-[#0B1E38] transition-colors whitespace-nowrap"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {hasChildren && isExpanded && (
              <div className="pb-2">
                <ClassificationTreeBranch
                  nodes={node.children}
                  selectedId={selectedId}
                  expandedIds={expandedIds}
                  forceExpanded={forceExpanded}
                  showDescriptionsOnRoot={showDescriptionsOnRoot}
                  onToggleExpand={onToggleExpand}
                  onSelectNode={onSelectNode}
                  onOpenDiscipline={onOpenDiscipline}
                  depth={depth + 1}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

interface DossierPanelProps {
  entry: FlattenedClassificationEntry | null;
  mode: 'volume' | 'global';
  onSelectNode: (nodeId: string) => void;
  onOpenVolume?: (volumeSlug: string) => void;
  onOpenDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
}

const ClassificationDossierPanel: React.FC<DossierPanelProps> = ({
  entry,
  mode,
  onSelectNode,
  onOpenVolume,
  onOpenDiscipline,
}) => {
  if (!entry) {
    return (
      <div className="border border-stone-200 bg-[#FAF9F6] p-6 sm:p-8 text-center">
        <FolderTree className="mx-auto h-6 w-6 text-stone-400" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-[#0B1E38]">
          Select a Discipline or Classification Record
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Inspect its unique ID, L1–L6 hierarchy lineage, and open its full discipline detail page.
        </p>
      </div>
    );
  }

  const { node, volume, lineage, routePath } = entry;
  const levelMeta = CLASSIFICATION_LEVEL_MAP[node.level];
  const relatedVols = node.relatedVolumeIds
    .map((vid) => VOLUME_BY_ID.get(vid))
    .filter((v): v is ArtopediaVolumeConfig => Boolean(v));

  return (
    <div className="border border-stone-200/90 bg-[#FAF9F6] p-5 sm:p-6 lg:p-7 space-y-5 lg:sticky lg:top-6">
      {/* Classification Header */}
      <div className="pb-4 border-b border-stone-200">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono font-bold uppercase tracking-[0.14em] text-[#0E7490]">
            {node.level} · {ENTITY_KIND_LABELS[node.entityKind]}
          </span>
          <span className="font-mono text-stone-400 tabular-nums">{node.id}</span>
        </div>

        <h3 className="mt-2.5 fredericka-the-great-regular font-fredericka text-2xl sm:text-[26px] text-[#0B1E38] leading-snug">
          {node.title}
        </h3>

        <p className="mt-2.5 text-sm text-stone-700 leading-relaxed">{node.introduction}</p>
      </div>

      {/* Hierarchical Lineage Path (L1 -> Ln) */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-stone-500">
          Classification Lineage (L1 → {node.level})
        </p>
        <ol className="mt-2.5 space-y-1.5">
          {lineage.map((step, index) => {
            const isCurrent = index === lineage.length - 1;
            const isVolumeStep = step.level === 'L1';
            return (
              <li
                key={step.id}
                className="flex items-start gap-2 text-xs leading-snug"
                style={{ paddingLeft: `${Math.min(index, 5) * 10}px` }}
              >
                {index > 0 ? (
                  <CornerDownRight
                    className="h-3.5 w-3.5 text-stone-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <Layers
                    className="h-3.5 w-3.5 text-[#0E7490] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <span className="font-mono text-[11px] font-bold text-[#0E7490] shrink-0">
                  {step.level}
                </span>
                {isCurrent ? (
                  <span className="font-bold text-[#0B1E38]">{step.title}</span>
                ) : isVolumeStep ? (
                  mode === 'global' && onOpenVolume ? (
                    <button
                      type="button"
                      onClick={() => onOpenVolume(volume.slug)}
                      className="text-left font-medium text-stone-600 hover:text-[#0E7490] hover:underline cursor-pointer"
                    >
                      {step.title}
                    </button>
                  ) : (
                    <span className="font-medium text-stone-600">{step.title}</span>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectNode(step.id)}
                    className="text-left font-medium text-stone-600 hover:text-[#0E7490] hover:underline cursor-pointer"
                  >
                    {step.title}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Ruled Archival Metadata Ledger */}
      <dl className="pt-4 border-t border-stone-200 divide-y divide-stone-200/70 text-xs">
        <div className="py-2 flex items-baseline justify-between gap-4">
          <dt className="font-semibold uppercase tracking-[0.14em] text-stone-500">
            Entity Type
          </dt>
          <dd className="text-right font-semibold text-[#0B1E38]">
            {ENTITY_KIND_LABELS[node.entityKind]} ({levelMeta.shortLabel})
          </dd>
        </div>

        <div className="py-2 flex items-baseline justify-between gap-4">
          <dt className="font-semibold uppercase tracking-[0.14em] text-stone-500">
            Tradition Scope
          </dt>
          <dd className="text-right font-medium text-[#0B1E38]">
            {node.traditions.map((t) => TRADITION_LABELS[t]).join(' · ')}
          </dd>
        </div>

        {relatedVols.length > 0 && (
          <div className="py-2 flex items-baseline justify-between gap-4">
            <dt className="font-semibold uppercase tracking-[0.14em] text-stone-500">
              Linked Volumes
            </dt>
            <dd className="text-right font-medium text-[#9A5B32]">
              {relatedVols.map((v) => v.volumeNumber).join(', ')}
            </dd>
          </div>
        )}

        <div className="py-2 flex items-baseline justify-between gap-4">
          <dt className="font-semibold uppercase tracking-[0.14em] text-stone-500">
            Research Status
          </dt>
          <dd className="text-right font-medium text-stone-600">
            Taxonomy Indexed (Research Pending)
          </dd>
        </div>
      </dl>

      {/* Primary Action: Open Dedicated Reusable Discipline Detail Page */}
      <div className="pt-4 border-t border-stone-200 flex flex-col gap-2.5">
        <a
          href={routePath}
          onClick={(e) => {
            e.preventDefault();
            onOpenDiscipline(volume.slug, node.slug);
          }}
          className="w-full inline-flex items-center justify-center gap-2 bg-[#0B1E38] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white onboarding-white-text transition-colors"
        >
          <span>Explore Discipline Detail Page</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        {mode === 'global' && onOpenVolume && (
          <button
            type="button"
            onClick={() => onOpenVolume(volume.slug)}
            className="w-full inline-flex items-center justify-center gap-2 border border-stone-300 bg-white hover:border-[#0B1E38] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] transition-colors cursor-pointer"
          >
            <span>Open {volume.volumeNumber} Overview</span>
          </button>
        )}
      </div>
    </div>
  );
};

export const ArtopediaClassificationExplorer: React.FC<
  ArtopediaClassificationExplorerProps
> = ({ mode, volume, initialDisciplineId = null, onOpenVolume, onOpenDiscipline }) => {
  const [selectedVolumeId, setSelectedVolumeId] = useState<string>(
    volume?.id || ARTOPEDIA_VOLUMES_CONFIG[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTradition, setSelectedTradition] = useState<TraditionScope | 'all'>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(initialDisciplineId);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const activeVolume = useMemo(() => {
    if (mode === 'volume' && volume) return volume;
    return (
      ARTOPEDIA_VOLUMES_CONFIG.find((v) => v.id === selectedVolumeId) ||
      ARTOPEDIA_VOLUMES_CONFIG[0]
    );
  }, [mode, volume, selectedVolumeId]);

  const rawVolumeNodes = useMemo(
    () => getDisciplinesForVolume(activeVolume.id),
    [activeVolume.id]
  );

  useEffect(() => {
    if (mode === 'volume' && volume) {
      setSelectedVolumeId(volume.id);
    }
  }, [mode, volume]);

  useEffect(() => {
    if (initialDisciplineId) {
      const target = findClassificationEntryById(initialDisciplineId);
      if (target && (mode === 'global' || target.volume.id === activeVolume.id)) {
        if (mode === 'global') {
          setSelectedVolumeId(target.volume.id);
        }
        setSelectedNodeId(target.node.id);
        setExpandedIds(new Set(collectAncestorIds(target)));
        return;
      }
    }

    const firstNode = rawVolumeNodes[0];
    if (firstNode) {
      setSelectedNodeId((prev) => {
        const prevEntry = findClassificationEntryById(prev);
        if (
          prevEntry &&
          (prevEntry.volume.id === activeVolume.id ||
            prevEntry.node.relatedVolumeIds.includes(activeVolume.id))
        ) {
          return prev;
        }
        return firstNode.id;
      });
      const firstNestedBranch = rawVolumeNodes.find((n) => n.children.length > 0);
      if (firstNestedBranch) {
        const initialExpand = new Set<string>([firstNestedBranch.id]);
        if (firstNestedBranch.children[0]) {
          initialExpand.add(firstNestedBranch.children[0].id);
        }
        setExpandedIds(initialExpand);
      } else {
        setExpandedIds(new Set());
      }
    } else {
      setSelectedNodeId(null);
    }
  }, [activeVolume.id, initialDisciplineId, mode, rawVolumeNodes]);

  const filteredNodes = useMemo(
    () => filterTaxonomyTree(rawVolumeNodes, searchQuery, selectedTradition),
    [rawVolumeNodes, searchQuery, selectedTradition]
  );

  const crossVolumeSearchMatches = useMemo(() => {
    if (mode !== 'global') return [];
    if (!searchQuery.trim() && selectedTradition === 'all') return [];
    return searchClassificationNodes(searchQuery, selectedTradition).slice(0, 12);
  }, [mode, searchQuery, selectedTradition]);

  const selectedEntry = useMemo(
    () => findClassificationEntryById(selectedNodeId),
    [selectedNodeId]
  );

  const volumeStats = useMemo(
    () => getTaxonomyStatsForVolume(activeVolume.id),
    [activeVolume.id]
  );

  const globalStats = useMemo(() => getGlobalTaxonomyStats(), []);

  const exemplarEntries = useMemo(
    () =>
      FEATURED_CLASSIFICATION_EXEMPLAR_SLUGS.map((slug) =>
        findClassificationEntryById(slug)
      ).filter((e): e is FlattenedClassificationEntry => Boolean(e)),
    []
  );

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectNodeAndExpandAncestors = (nodeId: string) => {
    const entry = findClassificationEntryById(nodeId);
    if (!entry) return;
    if (mode === 'global' && entry.volume.id !== activeVolume.id) {
      setSelectedVolumeId(entry.volume.id);
    }
    setSelectedNodeId(entry.node.id);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      for (const ancestorId of collectAncestorIds(entry)) {
        next.add(ancestorId);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    setExpandedIds(new Set(collectAllExpandableIds(rawVolumeNodes)));
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  const isFiltering = searchQuery.trim().length > 0 || selectedTradition !== 'all';

  // =========================================================================
  // RENDER: GLOBAL MODE (ARTOPEDIA LANDING PAGE SECTION)
  // =========================================================================
  if (mode === 'global') {
    return (
      <section
        id="artopedia-classification"
        aria-labelledby="artopedia-classification-heading"
        className="w-full border-y border-stone-200/90 bg-white scroll-mt-20"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 sm:py-22">
          {/* Section Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                <FolderTree className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Global Art Discipline Classification System</span>
              </div>
              <h2
                id="artopedia-classification-heading"
                className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38] tracking-tight text-balance"
              >
                Six-Level Global Art Taxonomy (L1 – L6)
              </h2>
              <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                An expandable, non-exhaustive starting classification framework organising disciplines, art forms, styles, movements, techniques, and professional roles across all 15 Artopedia volumes—with zero duplicated records across related volumes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-stone-600 tabular-nums shrink-0">
              <div>
                <span className="block text-xl font-bold text-[#0B1E38]">
                  {globalStats.totalVolumes}
                </span>
                <span className="uppercase tracking-[0.14em] text-stone-500">
                  L1 Volumes
                </span>
              </div>
              <div className="h-8 w-px bg-stone-200" aria-hidden="true" />
              <div>
                <span className="block text-xl font-bold text-[#0B1E38]">
                  {globalStats.totalCanonicalRecords}
                </span>
                <span className="uppercase tracking-[0.14em] text-stone-500">
                  Initial Records
                </span>
              </div>
              <div className="h-8 w-px bg-stone-200" aria-hidden="true" />
              <div>
                <span className="block text-xl font-bold text-[#0B1E38]">
                  L1 – L6
                </span>
                <span className="uppercase tracking-[0.14em] text-stone-500">
                  Flexible Depth
                </span>
              </div>
            </div>
          </div>

          {/* 6-Level Schema Architecture Ledger */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 border border-stone-200 bg-[#FAF9F6] divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
            {CLASSIFICATION_LEVELS.map((lvl) => (
              <div key={lvl.level} className="p-4">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#0E7490]">
                  {lvl.level}
                </span>
                <p className="mt-1 text-sm font-bold text-[#0B1E38]">{lvl.label}</p>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  {lvl.description}
                </p>
              </div>
            ))}
          </div>

          {/* Canonical 6-Level Progression Exemplars */}
          <div className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
                Six-Level Classification Examples (Click to Inspect or Explore)
              </h3>
              <span className="text-xs text-stone-500">
                Starting taxonomy only — not an exhaustive global inventory.
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {exemplarEntries.map((ex) => {
                const isActive = selectedNodeId === ex.node.id;
                return (
                  <div
                    key={ex.node.id}
                    className={`p-4 sm:p-5 border transition-colors ${
                      isActive
                        ? 'border-[#0B1E38] bg-[#F8F6F1]'
                        : 'border-stone-200 bg-white hover:border-[#0E7490]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold text-[#0E7490]">
                      <span>{ex.node.id}</span>
                      <span>L1 → {ex.node.level}</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
                      {ex.lineage.map((step, i) => (
                        <React.Fragment key={step.id}>
                          {i > 0 && (
                            <span className="mx-1 text-stone-400" aria-hidden="true">
                              →
                            </span>
                          )}
                          <span
                            className={
                              i === ex.lineage.length - 1
                                ? 'font-bold text-[#0B1E38]'
                                : 'font-medium'
                            }
                          >
                            {step.title}
                          </span>
                        </React.Fragment>
                      ))}
                    </p>
                    <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedTradition('all');
                          handleSelectNodeAndExpandAncestors(ex.node.id);
                        }}
                        className="font-semibold text-stone-600 hover:text-[#0B1E38] cursor-pointer"
                      >
                        Inspect in Tree
                      </button>
                      <a
                        href={ex.routePath}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenDiscipline(ex.volume.slug, ex.node.slug);
                        }}
                        className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.12em] text-[#0E7490] hover:underline"
                      >
                        <span>Explore Record</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Global Taxonomy Explorer */}
          <div className="mt-10 border border-stone-200/90 bg-[#F8F6F1] p-5 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end pb-6 border-b border-stone-200">
              <div className="lg:col-span-5">
                <label
                  htmlFor="artopedia-global-volume-select"
                  className="block text-[11px] font-bold uppercase tracking-[0.16em] text-stone-500 mb-1.5"
                >
                  L1 · Select Encyclopedia Volume
                </label>
                <select
                  id="artopedia-global-volume-select"
                  value={activeVolume.id}
                  onChange={(e) => setSelectedVolumeId(e.target.value)}
                  className="w-full border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0B1E38] focus:border-[#0B1E38] focus:outline-none"
                >
                  {ARTOPEDIA_VOLUMES_CONFIG.map((vol) => {
                    const st = getTaxonomyStatsForVolume(vol.id);
                    return (
                      <option key={vol.id} value={vol.id}>
                        Volume {String(vol.order).padStart(2, '0')} — {vol.title} ({st.majorDisciplineCount} Disciplines)
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="lg:col-span-7">
                <label
                  htmlFor="artopedia-global-classification-search"
                  className="block text-[11px] font-bold uppercase tracking-[0.16em] text-stone-500 mb-1.5"
                >
                  Search Across All 15 Volumes &amp; L2–L6 Records
                </label>
                <div className="flex items-center bg-white border border-stone-300 focus-within:border-[#0B1E38]">
                  <Search
                    className="h-4 w-4 text-stone-400 ml-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    id="artopedia-global-classification-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by discipline name, unique ID, art form, or level..."
                    className="w-full px-3 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:outline-none bg-transparent"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear classification search"
                      className="px-3 text-stone-400 hover:text-[#0B1E38] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Tradition Scope Filter Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filter classification by artistic scope"
                className="flex flex-wrap items-center gap-1.5"
              >
                {TRADITION_SCOPE_FILTERS.map((tf) => {
                  const active = selectedTradition === tf.id;
                  return (
                    <button
                      key={tf.id}
                      type="button"
                      onClick={() => setSelectedTradition(tf.id)}
                      className={`px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                          : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]/50'
                      }`}
                    >
                      {tf.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={handleExpandAll}
                  className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
                >
                  Expand All
                </button>
                <span className="text-stone-300" aria-hidden="true">
                  /
                </span>
                <button
                  type="button"
                  onClick={handleCollapseAll}
                  className="font-semibold text-stone-600 hover:text-[#0B1E38] hover:underline cursor-pointer"
                >
                  Collapse
                </button>
              </div>
            </div>

            {/* Cross-Volume Quick Matches When Searching */}
            {searchQuery.trim().length > 0 && crossVolumeSearchMatches.length > 0 && (
              <div className="mt-5 border border-stone-200 bg-white p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0E7490]">
                  Global Classification Matches ({crossVolumeSearchMatches.length})
                </p>
                <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {crossVolumeSearchMatches.map((match) => (
                    <a
                      key={match.node.id}
                      href={match.routePath}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenDiscipline(match.volume.slug, match.node.slug);
                      }}
                      className="block text-left px-3 py-2 border border-stone-200/80 hover:border-[#0E7490] hover:bg-[#FAF9F6] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
                        <span className="font-bold text-[#0E7490]">
                          {match.node.level} · {match.volume.volumeNumber}
                        </span>
                        <span>{match.node.id}</span>
                      </div>
                      <p className="mt-0.5 text-sm font-bold text-[#0B1E38] truncate">
                        {match.node.title}
                      </p>
                      <p className="text-xs text-stone-500 truncate">{match.lineageText}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Split Tree + Selected Node Dossier */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-white border border-stone-200/90">
                <div className="px-4 py-3.5 border-b border-stone-200 bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ArtopediaVolumeIcon
                      icon={activeVolume.icon}
                      className="h-4 w-4 text-[#0E7490] shrink-0"
                    />
                    <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] truncate">
                      L1 · Volume {String(activeVolume.order).padStart(2, '0')} — {activeVolume.title}
                    </span>
                  </div>
                  <span className="text-xs text-stone-500 tabular-nums">
                    {volumeStats.majorDisciplineCount} Disciplines · Depth {volumeStats.maxDepthLevel}
                  </span>
                </div>

                {filteredNodes.length > 0 ? (
                  <ClassificationTreeBranch
                    nodes={filteredNodes}
                    selectedId={selectedNodeId}
                    expandedIds={expandedIds}
                    forceExpanded={isFiltering}
                    showDescriptionsOnRoot={false}
                    onToggleExpand={handleToggleExpand}
                    onSelectNode={handleSelectNodeAndExpandAncestors}
                    onOpenDiscipline={onOpenDiscipline}
                  />
                ) : (
                  <div className="p-8 text-center text-sm text-stone-600">
                    No disciplines in {activeVolume.volumeNumber} matched the current filter.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTradition('all');
                      }}
                      className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <ClassificationDossierPanel
                  entry={selectedEntry}
                  mode="global"
                  onSelectNode={handleSelectNodeAndExpandAncestors}
                  onOpenVolume={onOpenVolume}
                  onOpenDiscipline={onOpenDiscipline}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // RENDER: VOLUME MODE (EMBEDDED INSIDE ArtopediaVolumePage SECTION D)
  // =========================================================================
  return (
    <div className="mt-6 space-y-5">
      {/* Honest Starting Taxonomy Note & Level Legend */}
      <div className="px-4 py-3.5 bg-[#FAF9F6] border border-stone-200/90 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-stone-600">
            <span className="font-bold text-[#0B1E38]">Hierarchy Levels:</span>
            {CLASSIFICATION_LEVELS.map((lvl, idx) => (
              <React.Fragment key={lvl.level}>
                {idx > 0 && (
                  <span className="text-stone-300" aria-hidden="true">
                    →
                  </span>
                )}
                <span>
                  <strong className="font-mono text-[#0E7490]">{lvl.level}</strong>{' '}
                  {lvl.shortLabel}
                </span>
              </React.Fragment>
            ))}
          </div>
          <span className="font-semibold text-stone-500 tabular-nums">
            {volumeStats.majorDisciplineCount} Disciplines Indexed
          </span>
        </div>
        <p className="text-stone-500">
          Initial starting taxonomy (non-exhaustive). Expand disciplines with nested branches to browse sub-disciplines, or select <strong className="text-[#0B1E38]">Explore</strong> to open any discipline&apos;s detail page.
        </p>
      </div>

      {/* Volume-Scoped Search + Expand Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex-1 flex items-center bg-[#FAF9F6] border border-stone-300 focus-within:border-[#0B1E38] focus-within:bg-white">
          <Search className="h-4 w-4 text-stone-400 ml-3 shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={`Filter disciplines within ${activeVolume.title}`}
            placeholder={`Filter disciplines or sub-disciplines in ${activeVolume.title}...`}
            className="w-full px-3 py-2 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:outline-none bg-transparent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="px-2.5 text-stone-400 hover:text-[#0B1E38] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs shrink-0">
          <button
            type="button"
            onClick={handleExpandAll}
            className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
          >
            Expand All
          </button>
          <span className="text-stone-300" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={handleCollapseAll}
            className="font-semibold text-stone-600 hover:text-[#0B1E38] hover:underline cursor-pointer"
          >
            Collapse
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter volume disciplines by scope"
        className="flex flex-wrap items-center gap-1.5"
      >
        {TRADITION_SCOPE_FILTERS.map((tf) => {
          const active = selectedTradition === tf.id;
          return (
            <button
              key={tf.id}
              type="button"
              onClick={() => setSelectedTradition(tf.id)}
              className={`px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                  : 'border-stone-200 bg-[#FAF9F6] text-stone-700 hover:border-[#0B1E38]/40'
              }`}
            >
              {tf.label}
            </button>
          );
        })}
      </div>

      {/* Split Master-Detail Tree (with brief intro + Explore links) & Selected Dossier */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 border border-stone-200/90 bg-white">
          <div className="px-4 py-3 border-b border-stone-200 bg-[#FAF9F6] flex items-center justify-between gap-2 text-xs">
            <span className="font-bold uppercase tracking-[0.14em] text-[#0B1E38]">
              Major Disciplines &amp; Hierarchy (L2 – {volumeStats.maxDepthLevel})
            </span>
            <span className="text-stone-500 tabular-nums">
              {filteredNodes.length} of {rawVolumeNodes.length} Shown
            </span>
          </div>

          {filteredNodes.length > 0 ? (
            <ClassificationTreeBranch
              nodes={filteredNodes}
              selectedId={selectedNodeId}
              expandedIds={expandedIds}
              forceExpanded={isFiltering}
              showDescriptionsOnRoot={true}
              onToggleExpand={handleToggleExpand}
              onSelectNode={handleSelectNodeAndExpandAncestors}
              onOpenDiscipline={onOpenDiscipline}
            />
          ) : (
            <div className="p-8 text-center text-sm text-stone-600">
              No classifications matched &ldquo;{searchQuery || selectedTradition}&rdquo;.{' '}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTradition('all');
                }}
                className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
              >
                Show all disciplines
              </button>
            </div>
          )}
        </div>

        <div className="xl:col-span-5">
          <ClassificationDossierPanel
            entry={selectedEntry}
            mode="volume"
            onSelectNode={handleSelectNodeAndExpandAncestors}
            onOpenDiscipline={onOpenDiscipline}
          />
        </div>
      </div>
    </div>
  );
};
