import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Expand,
  List,
  Minus,
  Network,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  KNOWLEDGE_RECORD_TYPE_LABELS,
  KnowledgeMapNode,
  KnowledgeNodeRecord,
  KnowledgeRecordType,
  buildKnowledgeMapGraph,
} from '../../data/artopediaRelationships';

interface ArtopediaKnowledgeMapProps {
  centerRecordId: string;
  onNavigateNode: (node: KnowledgeNodeRecord) => void;
}

interface PositionedNode {
  mapNode: KnowledgeMapNode;
  x: number;
  y: number;
}

const NODE_STYLE_BY_TYPE: Record<
  KnowledgeRecordType,
  { fill: string; stroke: string; shape: 'square' | 'circle' | 'diamond' | 'hex' }
> = {
  'encyclopedia-volume': { fill: '#0B1E38', stroke: '#0B1E38', shape: 'square' },
  discipline: { fill: '#0E7490', stroke: '#0B1E38', shape: 'circle' },
  'sub-discipline': { fill: '#0E7490', stroke: '#0E7490', shape: 'circle' },
  'art-form': { fill: '#9A5B32', stroke: '#7C4522', shape: 'diamond' },
  'style-movement': { fill: '#9A5B32', stroke: '#9A5B32', shape: 'diamond' },
  technique: { fill: '#3F6212', stroke: '#365314', shape: 'square' },
  'country-region': { fill: '#1E40AF', stroke: '#1E3A8A', shape: 'hex' },
  'cultural-tradition': { fill: '#1E40AF', stroke: '#1E40AF', shape: 'hex' },
  'historical-period': { fill: '#6B21A8', stroke: '#581C87', shape: 'diamond' },
  'artist-master': { fill: '#B45309', stroke: '#92400E', shape: 'circle' },
  'material-instrument': { fill: '#475569', stroke: '#334155', shape: 'square' },
  'academic-article': { fill: '#0B1E38', stroke: '#0E7490', shape: 'square' },
  'glossary-term': { fill: '#57534E', stroke: '#44403C', shape: 'circle' },
  'institution-school': { fill: '#334155', stroke: '#1E293B', shape: 'square' },
};

const renderNodeMarker = (
  shape: 'square' | 'circle' | 'diamond' | 'hex',
  r: number,
  fill: string,
  stroke: string,
  isSelected: boolean
) => {
  const sw = isSelected ? 3 : 1.75;
  switch (shape) {
    case 'square':
      return (
        <rect
          x={-r}
          y={-r}
          width={r * 2}
          height={r * 2}
          fill={fill}
          stroke={isSelected ? '#0B1E38' : stroke}
          strokeWidth={sw}
        />
      );
    case 'diamond':
      return (
        <polygon
          points={`0,${-r * 1.2} ${r * 1.2},0 0,${r * 1.2} ${-r * 1.2},0`}
          fill={fill}
          stroke={isSelected ? '#0B1E38' : stroke}
          strokeWidth={sw}
        />
      );
    case 'hex': {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        return `${(Math.cos(angle) * r * 1.15).toFixed(1)},${(
          Math.sin(angle) *
          r *
          1.15
        ).toFixed(1)}`;
      }).join(' ');
      return (
        <polygon
          points={pts}
          fill={fill}
          stroke={isSelected ? '#0B1E38' : stroke}
          strokeWidth={sw}
        />
      );
    }
    default:
      return (
        <circle
          cx={0}
          cy={0}
          r={r}
          fill={fill}
          stroke={isSelected ? '#0B1E38' : stroke}
          strokeWidth={sw}
        />
      );
  }
};

const truncateLabel = (text: string, max = 22) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

export const ArtopediaKnowledgeMap: React.FC<ArtopediaKnowledgeMapProps> = ({
  centerRecordId,
  onNavigateNode,
}) => {
  const [viewMode, setViewMode] = useState<'visual' | 'accessible-text'>('visual');
  const [expandedNodeIds, setExpandedNodeIds] = useState<string[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(centerRecordId);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const graph = useMemo(
    () => buildKnowledgeMapGraph(centerRecordId, expandedNodeIds, 12),
    [centerRecordId, expandedNodeIds]
  );

  // Compute deterministic radial coordinates (Center -> Ring 1 direct -> Ring 2 expanded)
  const positionedNodes = useMemo<PositionedNode[]>(() => {
    if (!graph) return [];
    const cx = 420;
    const cy = 260;

    const hop1 = graph.nodes.filter((n) => n.hop === 1);
    const hop2 = graph.nodes.filter((n) => n.hop === 2);

    const out: PositionedNode[] = [];
    const centerNode = graph.nodes.find((n) => n.hop === 0);
    if (centerNode) {
      out.push({ mapNode: centerNode, x: cx, y: cy });
    }

    const r1 = 155;
    hop1.forEach((n, idx) => {
      const angle = (2 * Math.PI * idx) / Math.max(hop1.length, 1) - Math.PI / 2;
      out.push({
        mapNode: n,
        x: cx + Math.cos(angle) * r1,
        y: cy + Math.sin(angle) * r1,
      });
    });

    const r2 = 245;
    hop2.forEach((n, idx) => {
      const angle = (2 * Math.PI * idx) / Math.max(hop2.length, 1) - Math.PI / 3;
      out.push({
        mapNode: n,
        x: cx + Math.cos(angle) * r2,
        y: cy + Math.sin(angle) * r2,
      });
    });

    return out;
  }, [graph]);

  const positionById = useMemo(
    () => new Map<string, PositionedNode>(positionedNodes.map((p) => [p.mapNode.record.id, p])),
    [positionedNodes]
  );

  if (!graph) return null;

  const selectedMapNode =
    graph.nodes.find((n) => n.record.id === selectedNodeId) || graph.nodes[0];

  const handleToggleExpand = (nodeId: string) => {
    setExpandedNodeIds((prev) =>
      prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
    );
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setExpandedNodeIds([]);
    setSelectedNodeId(centerRecordId);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-node-interactive="true"]')) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.dragging) return;
    setPan({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  return (
    <div className="border border-stone-200 bg-[#FAF9F6]">
      {/* Map Controls Header */}
      <div className="px-4 sm:px-5 py-3.5 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0B1E38]">
          <Network className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
          <span>Interactive Knowledge Map</span>
          <span className="font-normal text-stone-500 normal-case tracking-normal tabular-nums">
            ({graph.nodes.length} approved nodes shown)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Accessible Mode Switch */}
          <div
            role="group"
            aria-label="Knowledge Map display mode"
            className="inline-flex border border-stone-300 bg-[#FAF9F6]"
          >
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              aria-pressed={viewMode === 'visual'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                viewMode === 'visual'
                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                  : 'text-stone-700 hover:text-[#0B1E38]'
              }`}
            >
              <Network className="h-3 w-3" aria-hidden="true" />
              <span>Visual Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('accessible-text')}
              aria-pressed={viewMode === 'accessible-text'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold border-l border-stone-300 cursor-pointer ${
                viewMode === 'accessible-text'
                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                  : 'text-stone-700 hover:text-[#0B1E38]'
              }`}
            >
              <List className="h-3 w-3" aria-hidden="true" />
              <span>Text Alternative</span>
            </button>
          </div>

          {viewMode === 'visual' && (
            <div className="inline-flex items-center border border-stone-300 bg-white">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
                className="p-1.5 text-stone-700 hover:bg-[#F2EFE8] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="px-2 text-[11px] font-mono text-stone-600 tabular-nums border-x border-stone-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
                className="p-1.5 text-stone-700 hover:bg-[#F2EFE8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset map zoom, pan, and expanded nodes"
                className="p-1.5 text-stone-700 hover:bg-[#F2EFE8] border-l border-stone-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {viewMode === 'visual' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive SVG Canvas */}
          <div className="lg:col-span-8 relative bg-[#FAF9F6] border-b lg:border-b-0 lg:border-r border-stone-200 overflow-hidden">
            <svg
              role="img"
              aria-label={`Visual knowledge connection map centered on ${graph.center.title}`}
              viewBox="0 0 840 520"
              className="w-full h-[360px] sm:h-[440px] select-none cursor-grab active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <g transform={`translate(${pan.x} ${pan.y}) translate(420 260) scale(${zoom}) translate(-420 -260)`}>
                {/* Edges */}
                {graph.edges.map((edge) => {
                  const src = positionById.get(edge.sourceId);
                  const tgt = positionById.get(edge.targetId);
                  if (!src || !tgt) return null;
                  const isHighlighted =
                    selectedNodeId === edge.sourceId || selectedNodeId === edge.targetId;
                  const mx = (src.x + tgt.x) / 2;
                  const my = (src.y + tgt.y) / 2;
                  return (
                    <g key={edge.id}>
                      <line
                        x1={src.x}
                        y1={src.y}
                        x2={tgt.x}
                        y2={tgt.y}
                        stroke={isHighlighted ? '#0E7490' : '#CBD5E1'}
                        strokeWidth={isHighlighted ? 2 : 1.25}
                        strokeDasharray={edge.directionality === 'bidirectional' ? '4 3' : undefined}
                      />
                      {isHighlighted && (
                        <text
                          x={mx}
                          y={my - 5}
                          textAnchor="middle"
                          fontSize="9"
                          fill="#0E7490"
                          fontWeight={700}
                        >
                          {edge.directionality === 'bidirectional' ? '↔ ' : '→ '}
                          {edge.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Nodes */}
                {positionedNodes.map(({ mapNode, x, y }) => {
                  const style = NODE_STYLE_BY_TYPE[mapNode.record.recordType];
                  const isCenter = mapNode.hop === 0;
                  const isSelected = selectedNodeId === mapNode.record.id;
                  const radius = isCenter ? 16 : mapNode.hop === 1 ? 11 : 8;
                  const isExpanded = expandedNodeIds.includes(mapNode.record.id);

                  return (
                    <g
                      key={mapNode.record.id}
                      data-node-interactive="true"
                      transform={`translate(${x} ${y})`}
                      onClick={() => setSelectedNodeId(mapNode.record.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={0}
                          cy={0}
                          r={radius + 6}
                          fill="none"
                          stroke="#0E7490"
                          strokeWidth={1.5}
                          strokeDasharray="3 2"
                        />
                      )}
                      {renderNodeMarker(
                        style.shape,
                        radius,
                        isCenter ? '#0B1E38' : style.fill,
                        style.stroke,
                        isSelected
                      )}
                      {mapNode.canExpand && (
                        <text
                          x={radius + 5}
                          y={-radius + 4}
                          fontSize="10"
                          fontWeight={700}
                          fill="#0E7490"
                        >
                          {isExpanded ? '−' : '+'}
                        </text>
                      )}
                      <text
                        x={0}
                        y={radius + 15}
                        textAnchor="middle"
                        fontSize={isCenter ? '11.5' : '10'}
                        fontWeight={isCenter || isSelected ? 700 : 600}
                        fill="#0B1E38"
                      >
                        {truncateLabel(mapNode.record.title, isCenter ? 28 : 20)}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Legend Strip */}
            <div className="px-4 py-2.5 bg-white border-t border-stone-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-stone-600">
              <span className="font-bold text-[#0B1E38]">Markers:</span>
              <span>■ Volume / Article</span>
              <span>● Discipline</span>
              <span>◆ Art Form / Style</span>
              <span>⬢ Country / Tradition</span>
              <span className="text-stone-400">· Drag canvas to pan</span>
            </div>
          </div>

          {/* Right Selected Node Inspector Panel */}
          <div className="lg:col-span-4 p-5 bg-white flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0E7490]">
                {selectedMapNode.hop === 0
                  ? 'Current Focal Record'
                  : KNOWLEDGE_RECORD_TYPE_LABELS[selectedMapNode.record.recordType]}
              </p>
              <h3 className="text-lg font-bold text-[#0B1E38] leading-snug">
                {selectedMapNode.record.flag ? `${selectedMapNode.record.flag} ` : ''}
                {selectedMapNode.record.title}
              </h3>
              <p className="text-xs font-mono text-stone-500">
                {selectedMapNode.record.id}
                {selectedMapNode.relationshipLabel
                  ? ` · ${
                      selectedMapNode.directionality === 'bidirectional' ? '↔' : '→'
                    } ${selectedMapNode.relationshipLabel}`
                  : ''}
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {selectedMapNode.record.description}
              </p>
            </div>

            <div className="pt-4 border-t border-stone-100 space-y-2.5">
              {selectedMapNode.hop === 1 && selectedMapNode.canExpand && (
                <button
                  type="button"
                  onClick={() => handleToggleExpand(selectedMapNode.record.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 border border-stone-300 bg-[#FAF9F6] hover:border-[#0B1E38] px-3.5 py-2 text-xs font-bold uppercase tracking-[0.13em] text-[#0B1E38] transition-colors cursor-pointer"
                >
                  <Expand className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                  <span>
                    {expandedNodeIds.includes(selectedMapNode.record.id)
                      ? 'Collapse Secondary Connections'
                      : 'Expand Secondary Connections'}
                  </span>
                </button>
              )}

              {selectedMapNode.hop !== 0 && (
                <button
                  type="button"
                  onClick={() => onNavigateNode(selectedMapNode.record)}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-[#0B1E38] hover:bg-[#071A48] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white onboarding-white-text transition-colors cursor-pointer"
                >
                  <span>Open Artopedia Page</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Accessible Text-Based Alternative */
        <div className="p-5 sm:p-6 bg-white space-y-4">
          <p className="text-xs text-stone-600">
            Accessible structured outline of approved knowledge connections centered on{' '}
            <strong className="text-[#0B1E38]">{graph.center.title}</strong>:
          </p>
          <ul className="divide-y divide-stone-200/80 border-y border-stone-200/80">
            {graph.nodes
              .filter((n) => n.hop > 0)
              .map((item) => (
                <li
                  key={item.record.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#0E7490]">
                      {KNOWLEDGE_RECORD_TYPE_LABELS[item.record.recordType]} ·{' '}
                      {item.directionality === 'bidirectional' ? '↔' : '→'}{' '}
                      {item.relationshipLabel}
                    </p>
                    <p className="text-sm font-bold text-[#0B1E38]">{item.record.title}</p>
                    <p className="text-xs text-stone-600 line-clamp-1">
                      {item.record.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateNode(item.record)}
                    className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.13em] text-[#0B1E38] hover:text-[#0E7490] cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
};
