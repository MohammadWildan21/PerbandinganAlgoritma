import { useMemo, useState } from 'react';
import { Database, GitBranch, Layers, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { RecursionTraceStep, TreeNode } from '../../algorithms/traces';

interface RecursionTreeVisualizerProps {
  step: RecursionTraceStep;
  useMemoization: boolean;
}

interface PositionedNode {
  node: TreeNode;
  x: number;
  y: number;
}

function layoutTree(nodes: TreeNode[]): {
  positioned: PositionedNode[];
  width: number;
  height: number;
} {
  if (nodes.length === 0) {
    return { positioned: [], width: 640, height: 220 };
  }

  const childrenMap = new Map<string | null, TreeNode[]>();
  for (const nd of nodes) {
    const arr = childrenMap.get(nd.parentId) ?? [];
    arr.push(nd);
    childrenMap.set(nd.parentId, arr);
  }

  const roots = childrenMap.get(null) ?? [];
  if (roots.length === 0) {
    return { positioned: [], width: 640, height: 220 };
  }

  let leafIndex = 0;
  const xMap = new Map<string, number>();
  let maxDepth = 0;

  function assignPositions(node: TreeNode) {
    maxDepth = Math.max(maxDepth, node.depth);
    const children = childrenMap.get(node.id) ?? [];
    if (children.length === 0) {
      xMap.set(node.id, leafIndex * 74 + 48);
      leafIndex++;
      return;
    }
    for (const child of children) {
      assignPositions(child);
    }
    const firstX = xMap.get(children[0].id)!;
    const lastX = xMap.get(children[children.length - 1].id)!;
    xMap.set(node.id, (firstX + lastX) / 2);
  }

  assignPositions(roots[0]);

  const width = Math.max(660, leafIndex * 74 + 48);
  const levelHeight = 76;
  const height = Math.max(240, (maxDepth + 1) * levelHeight + 48);

  const positioned: PositionedNode[] = nodes.map((nd) => ({
    node: nd,
    x: xMap.get(nd.id) ?? 60,
    y: nd.depth * levelHeight + 44,
  }));

  return { positioned, width, height };
}

function getNodeColors(node: TreeNode, isActive: boolean, useMemoization: boolean) {
  if (isActive) {
    return {
      fill: 'rgba(34, 211, 238, 0.28)',
      stroke: '#22D3EE',
      boxClass: 'border-cyan-400 bg-cyan-500/18 ring-1 ring-cyan-400/70',
      badge: 'Aktif',
      badgeColor: 'text-cyan-400',
    };
  }
  if (node.status === 'cache-hit') {
    return {
      fill: 'rgba(16, 185, 129, 0.26)',
      stroke: '#34D399',
      boxClass: 'border-emerald-400 bg-emerald-500/18',
      badge: 'Cache Hit',
      badgeColor: 'text-emerald-400',
    };
  }
  if (node.status === 'cache-miss') {
    return {
      fill: 'rgba(245, 158, 11, 0.22)',
      stroke: '#FBBF24',
      boxClass: 'border-amber-400 bg-amber-500/16',
      badge: 'Cache Miss',
      badgeColor: 'text-amber-400',
    };
  }
  if (!useMemoization && node.isDuplicate) {
    return {
      fill: 'rgba(244, 63, 94, 0.2)',
      stroke: '#FB7185',
      boxClass: 'border-rose-400/80 bg-rose-500/14',
      badge: 'Submasalah Berulang',
      badgeColor: 'text-rose-400',
    };
  }
  if (node.status === 'computed') {
    return {
      fill: 'rgba(59, 130, 246, 0.22)',
      stroke: '#60A5FA',
      boxClass: 'border-blue-400/70 bg-blue-500/15',
      badge: 'Selesai',
      badgeColor: 'text-blue-400',
    };
  }
  return {
    fill: 'rgba(168, 85, 247, 0.18)',
    stroke: '#C084FC',
    boxClass: 'border-purple-400/70 bg-purple-500/15',
    badge: 'Menunggu Anak',
    badgeColor: 'text-purple-400',
  };
}

export function RecursionTreeVisualizer({
  step,
  useMemoization,
}: RecursionTreeVisualizerProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'boxes' | 'tree'>('both');

  const { positioned, width, height } = useMemo(() => layoutTree(step.nodes), [step.nodes]);

  const posById = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const p of positioned) map.set(p.node.id, p);
    return map;
  }, [positioned]);

  const nodeById = useMemo(() => {
    const map = new Map<string, TreeNode>();
    for (const nd of step.nodes) map.set(nd.id, nd);
    return map;
  }, [step.nodes]);

  // Active call stack frames from root down to activeNodeId
  const activeCallStack = useMemo(() => {
    const stack: TreeNode[] = [];
    let curId = step.activeNodeId;
    while (curId) {
      const nd = nodeById.get(curId);
      if (!nd) break;
      stack.unshift(nd);
      curId = nd.parentId;
    }
    return stack;
  }, [step.activeNodeId, nodeById]);

  const inspectedNode =
    step.nodes.find((n) => n.id === selectedNodeId) ??
    step.nodes.find((n) => n.id === step.activeNodeId) ??
    step.nodes[0] ??
    null;

  const duplicateCount = step.nodes.filter((nd) => nd.isDuplicate).length;

  return (
    <div className="space-y-5">
      {/* Live Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-subtle rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Pemanggilan Fungsi
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--accent-cyan)] tabular-nums">
            {step.callCount}
          </div>
        </div>
        <div className="glass-subtle rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Kotak Panggilan
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {step.nodes.length}
          </div>
        </div>

        {useMemoization ? (
          <>
            <div className="glass-subtle rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-emerald-400 uppercase">Cache Hit</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-400 tabular-nums">
                {step.cacheHits}
              </div>
            </div>
            <div className="glass-subtle rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-amber-400 uppercase">Cache Miss</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-amber-400 tabular-nums">
                {step.cacheMisses}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="glass-subtle rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-rose-400 uppercase">
                Submasalah Berulang
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-rose-400 tabular-nums">
                {duplicateCount}
              </div>
            </div>
            <div className="glass-subtle rounded-xl p-3.5">
              <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                Kedalaman Maks
              </div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                {step.nodes.reduce((acc, nd) => Math.max(acc, nd.depth), 0)}
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass-subtle inline-flex items-center gap-1 rounded-xl p-1">
          {(
            [
              { id: 'both', label: 'Kotak Bersusun + Pohon' },
              { id: 'boxes', label: 'Fokus Kotak Bersusun' },
              { id: 'tree', label: 'Fokus Pohon Rekursi' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === mode.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Aktif
          </span>
          {useMemoization ? (
            <>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Cache Hit
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Cache Miss
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Dihitung Berulang
            </span>
          )}
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-400" /> Selesai
          </span>
        </div>
      </div>

      {/* Stacked Recursion Boxes + Active Call Stack */}
      {viewMode !== 'tree' && (
        <div className="grid gap-5 xl:grid-cols-12">
          {/* Chronological Indented Call Blocks (Kotak-kotak bersusun sesuai alur rekursi) */}
          <div className="glass-subtle rounded-2xl p-4 xl:col-span-8 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[var(--accent-cyan)]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Susunan Kotak Eksekusi Rekursif (Berjenjang sesuai Kedalaman)
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Klik kotak untuk detail
              </span>
            </div>

            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {step.nodes.map((nd, idx) => {
                const isActive = nd.id === step.activeNodeId;
                const isSelected = nd.id === inspectedNode?.id;
                const colors = getNodeColors(nd, isActive, useMemoization);
                const indentPx = Math.min(nd.depth * 20, 100);

                return (
                  <motion.div
                    key={nd.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15 }}
                    style={{ marginLeft: `${indentPx}px` }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(nd.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                        colors.boxClass
                      } ${isSelected ? 'ring-2 ring-[var(--accent-secondary)]' : ''}`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--bg-panel)] font-mono text-[11px] font-bold text-[var(--text-muted)]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-[var(--text-primary)]">
                              D({nd.n})
                            </span>
                            <span className={`font-mono text-[11px] font-bold ${colors.badgeColor}`}>
                              {colors.badge}
                            </span>
                            {nd.depth > 0 && (
                              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                                · Level {nd.depth}
                              </span>
                            )}
                          </div>
                          <div className="truncate font-mono text-[11px] text-[var(--text-secondary)]">
                            {nd.formulaText}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 rounded-lg bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-xs font-extrabold text-[var(--accent-cyan)] tabular-nums">
                        {nd.value !== null ? `= ${nd.value}` : '...'}
                      </div>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Active Call Stack Tower (Kotak Call Stack Aktif) */}
          <div className="glass-subtle rounded-2xl p-4 xl:col-span-4 space-y-3">
            <div className="text-xs font-bold tracking-wider text-[var(--accent-cyan)] uppercase">
              Tumpukan Call Stack Aktif
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Jalur fungsi yang sedang aktif menunggu nilai kembalian dari anak rekursinya:
            </p>
            <div className="space-y-2">
              {activeCallStack.map((frame, i) => {
                const isTop = i === activeCallStack.length - 1;
                return (
                  <div
                    key={frame.id}
                    className={`rounded-xl border px-3 py-2.5 font-mono text-xs ${
                      isTop
                        ? 'border-cyan-400 bg-cyan-500/20 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        Stack #{i + 1}: D({frame.n})
                      </span>
                      <span className="text-[10px] text-[var(--accent-cyan)]">
                        {isTop ? 'Sedang Dieksekusi' : 'Menunggu'}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-[var(--text-muted)]">
                      {frame.formulaText}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Split: Tree SVG + Inspector & Live Cache Memory Table */}
      <div className="grid gap-5 xl:grid-cols-12">
        {viewMode !== 'boxes' && (
          <div className="glass-subtle flex flex-col rounded-2xl p-4 xl:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[var(--accent-cyan)]" aria-hidden="true" />
                <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Pohon Rekursi (Klik node untuk detail)
                </span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]/70 p-2">
              <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className="mx-auto block"
                role="img"
                aria-label="Diagram pohon rekursi algoritma derangement"
              >
                {positioned.map(({ node, x, y }) => {
                  if (!node.parentId) return null;
                  const parent = posById.get(node.parentId);
                  if (!parent) return null;
                  const isActiveEdge =
                    node.id === step.activeNodeId || parent.node.id === step.activeNodeId;
                  return (
                    <line
                      key={`edge-${node.id}`}
                      x1={parent.x}
                      y1={parent.y + 20}
                      x2={x}
                      y2={y - 20}
                      stroke={isActiveEdge ? '#22D3EE' : 'rgba(148, 163, 184, 0.35)'}
                      strokeWidth={isActiveEdge ? 2.2 : 1.3}
                      strokeDasharray={node.status === 'cache-hit' ? '4 3' : undefined}
                    />
                  );
                })}

                {positioned.map(({ node, x, y }) => {
                  const isActive = node.id === step.activeNodeId;
                  const isSelected = node.id === inspectedNode?.id;
                  const colors = getNodeColors(node, isActive, useMemoization);

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${x}, ${y})`}
                      onClick={() => setSelectedNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId(node.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Node D(${node.n})${node.value !== null ? ` bernilai ${node.value}` : ''}`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <rect
                        x={-28}
                        y={-21}
                        width={56}
                        height={42}
                        rx={11}
                        fill={colors.fill}
                        stroke={isSelected ? '#A855F7' : colors.stroke}
                        strokeWidth={isSelected || isActive ? 2.4 : 1.5}
                      />
                      <text
                        x={0}
                        y={-3}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        D({node.n})
                      </text>
                      <text
                        x={0}
                        y={12}
                        textAnchor="middle"
                        fill={node.value !== null ? '#22D3EE' : 'var(--text-muted)'}
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.value !== null ? `= ${node.value}` : '...'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}

        {/* Right Side: Inspector + Live Cache Memory Boxes */}
        <div
          className={`space-y-4 ${viewMode === 'boxes' ? 'xl:col-span-12' : 'xl:col-span-4'}`}
        >
          {inspectedNode && (
            <div className="glass-subtle rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-cyan)]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Inspektor Node</span>
                </div>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  Kedalaman {inspectedNode.depth}
                </span>
              </div>
              <div className="font-mono text-lg font-extrabold text-[var(--text-primary)]">
                D({inspectedNode.n}){' '}
                {inspectedNode.value !== null ? `= ${inspectedNode.value}` : '(sedang dihitung)'}
              </div>
              <div className="mt-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)]/60 p-2.5 font-mono text-xs text-[var(--text-secondary)]">
                {inspectedNode.formulaText}
              </div>
              <div className="mt-2 text-xs text-[var(--text-muted)]">
                Status:{' '}
                <strong className="text-[var(--text-primary)]">
                  {
                    getNodeColors(
                      inspectedNode,
                      inspectedNode.id === step.activeNodeId,
                      useMemoization
                    ).badge
                  }
                </strong>
              </div>
            </div>
          )}

          {useMemoization && (
            <div className="glass-subtle rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Kotak Memori Cache (memo[0..n])
                </h3>
              </div>

              {/* Box Grid for Cache Memory */}
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {step.cacheTable.map((entry) => {
                  const boxClass =
                    entry.status === 'hit'
                      ? 'border-emerald-400 bg-emerald-500/20 ring-1 ring-emerald-400'
                      : entry.status === 'miss'
                        ? 'border-amber-400 bg-amber-500/18'
                        : entry.status === 'stored'
                          ? 'border-blue-400/60 bg-blue-500/14'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] opacity-75';

                  return (
                    <div key={entry.n} className={`rounded-xl border p-2.5 font-mono ${boxClass}`}>
                      <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                        <span className="font-bold">memo[{entry.n}]</span>
                        {entry.hits > 0 && (
                          <span className="font-bold text-emerald-400">{entry.hits}×</span>
                        )}
                      </div>
                      <div className="mt-1 truncate text-sm font-extrabold text-[var(--text-primary)] tabular-nums">
                        {entry.value !== null ? entry.value : '—'}
                      </div>
                      <div className="mt-0.5 text-[10px] capitalize text-[var(--text-muted)]">
                        {entry.status === 'empty'
                          ? 'kosong'
                          : entry.status === 'hit'
                            ? 'hit!'
                            : entry.status === 'miss'
                              ? 'miss'
                              : 'tersimpan'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
