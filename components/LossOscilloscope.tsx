'use client';

import React, { useState, useRef } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { formatLoss } from '@/lib/nn-engine';
import { Activity } from 'lucide-react';

export default function LossOscilloscope() {
  const { lossHistory, currentLoss, currentAccuracy, valLoss, valAccuracy, epoch } = useNetworkStore();
  const [viewWindow, setViewWindow] = useState<'full' | 'last100'>('last100');
  const [isLogScale, setIsLogScale] = useState(false);
  const [isZeroBaseline, setIsZeroBaseline] = useState(true);
  const [showLoss, setShowLoss] = useState(true);
  const [showAcc, setShowAcc] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);

  const displayedHistory =
    viewWindow === 'full'
      ? lossHistory.length > 300
        ? lossHistory.filter((_, i) => i % Math.ceil(lossHistory.length / 300) === 0)
        : lossHistory
      : lossHistory.slice(-100);

  const viewBoxW = 800;
  const viewBoxH = 220;
  const padLeft = 56;
  const padRight = 46;
  const padTop = 16;
  const padBottom = 24;
  const plotW = viewBoxW - padLeft - padRight;
  const plotH = viewBoxH - padTop - padBottom;

  let trainLossPoints = '';
  let valLossPoints = '';
  let trainAccPoints = '';
  let valAccPoints = '';

  let lossTop = 1.0;
  let lossBottom = 0.0;
  const hasData = displayedHistory.length > 1;

  if (hasData) {
    const allLosses = displayedHistory.flatMap((h) => [h.loss, h.valLoss ?? h.loss]);
    const maxLossRaw = Math.max(0.01, ...allLosses);
    const minLossRaw = Math.max(1e-6, Math.min(...allLosses));

    if (isLogScale) {
      lossBottom = Math.floor(Math.log10(minLossRaw));
      lossTop = Math.max(lossBottom + 1, Math.ceil(Math.log10(maxLossRaw)));
    } else if (isZeroBaseline) {
      lossBottom = 0;
      lossTop = Math.max(0.05, maxLossRaw * 1.15);
    } else {
      const span = Math.max(0.001, maxLossRaw - minLossRaw);
      lossBottom = Math.max(0, minLossRaw - span * 0.1);
      lossTop = maxLossRaw + span * 0.1;
    }

    const calcLossY = (l: number) => {
      if (isLogScale) {
        const logVal = Math.log10(Math.max(1e-6, l));
        const norm = (logVal - lossBottom) / Math.max(0.1, lossTop - lossBottom);
        return padTop + plotH - Math.max(0, Math.min(1, norm)) * plotH;
      }
      const norm = (l - lossBottom) / Math.max(0.001, lossTop - lossBottom);
      return padTop + plotH - Math.max(0, Math.min(1, norm)) * plotH;
    };

    const calcAccY = (acc: number) => {
      const norm = Math.max(0, Math.min(100, acc || 0)) / 100;
      return padTop + plotH - norm * plotH;
    };

    trainLossPoints = displayedHistory
      .map((h, i) => {
        const x = padLeft + (i / (displayedHistory.length - 1)) * plotW;
        const y = calcLossY(h.loss);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    valLossPoints = displayedHistory
      .map((h, i) => {
        const x = padLeft + (i / (displayedHistory.length - 1)) * plotW;
        const y = calcLossY(h.valLoss ?? h.loss);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    // 5-point moving average smoothing on accuracy points
    const smoothedTrainAcc = displayedHistory.map((_, i) => {
      const slice = displayedHistory.slice(Math.max(0, i - 2), Math.min(displayedHistory.length, i + 3));
      return slice.reduce((sum, h) => sum + (h.accuracy || 0), 0) / slice.length;
    });

    const smoothedValAcc = displayedHistory.map((_, i) => {
      const slice = displayedHistory.slice(Math.max(0, i - 2), Math.min(displayedHistory.length, i + 3));
      return slice.reduce((sum, h) => sum + (h.valAccuracy ?? h.accuracy ?? 0), 0) / slice.length;
    });

    trainAccPoints = smoothedTrainAcc
      .map((acc, i) => {
        const x = padLeft + (i / (displayedHistory.length - 1)) * plotW;
        const y = calcAccY(acc);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

    valAccPoints = smoothedValAcc
      .map((acc, i) => {
        const x = padLeft + (i / (displayedHistory.length - 1)) * plotW;
        const y = calcAccY(acc);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  const hGrid = [0, 0.333, 0.667, 1.0].map((frac) => {
    const y = padTop + (1 - frac) * plotH;
    let lossLabel = '';
    if (isLogScale) {
      const val = lossBottom + frac * (lossTop - lossBottom);
      lossLabel = `1e${val.toFixed(0)}`;
    } else {
      const val = lossBottom + frac * (lossTop - lossBottom);
      lossLabel = formatLoss(val);
    }
    const accLabel = `${Math.round(frac * 100)}%`;
    return { y, lossLabel, accLabel, frac };
  });

  const vGrid = [0, 0.333, 0.667, 1.0].map((frac) => {
    const x = padLeft + frac * plotW;
    let epochLabel = '';
    if (hasData) {
      const idx = Math.min(displayedHistory.length - 1, Math.round(frac * (displayedHistory.length - 1)));
      epochLabel = `${displayedHistory[idx]?.epoch ?? 0}`;
    }
    return { x, epochLabel, frac };
  });

  const hoveredPoint = hoverIndex !== null && displayedHistory[hoverIndex] ? displayedHistory[hoverIndex] : null;
  const hoverX = hoveredPoint && hasData ? padLeft + (hoverIndex! / (displayedHistory.length - 1)) * plotW : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!hasData || !svgContainerRef.current) return;
    const rect = svgContainerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const scaleX = rect.width / viewBoxW;
    const padLeftPx = padLeft * scaleX;
    const plotWPx = plotW * scaleX;

    const frac = (mouseX - padLeftPx) / plotWPx;
    const idx = Math.round(frac * (displayedHistory.length - 1));
    if (idx >= 0 && idx < displayedHistory.length) {
      setHoverIndex(idx);
    } else {
      setHoverIndex(null);
    }
  };

  return (
    <div className="bg-[#19191b] border border-white/[0.08] rounded-[12px] p-3 flex flex-col h-full min-h-0 select-none">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-2 flex-wrap gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          <span className="text-[13px] font-medium text-[#ededed]">
            Loss &amp; accuracy
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] flex-wrap">
          {/* Series Visibility Toggles */}
          <button
            onClick={() => setShowLoss(!showLoss)}
            className={`h-6 px-2 rounded-[6px] font-medium border transition-colors duration-150 ${
              showLoss
                ? 'bg-[#232325] border-white/[0.14] text-[#ededed]'
                : 'bg-transparent border-white/[0.06] text-[#85858b] hover:text-[#a1a1a6]'
            }`}
            title={showLoss ? 'Hide loss curves' : 'Show loss curves'}
          >
            <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${showLoss ? 'bg-[#e5a00d]' : 'bg-[#85858b]'}`} />
            Loss
          </button>

          <button
            onClick={() => setShowAcc(!showAcc)}
            className={`h-6 px-2 rounded-[6px] font-medium border transition-colors duration-150 ${
              showAcc
                ? 'bg-[#232325] border-white/[0.14] text-[#ededed]'
                : 'bg-transparent border-white/[0.06] text-[#85858b] hover:text-[#a1a1a6]'
            }`}
            title={showAcc ? 'Hide accuracy curves' : 'Show accuracy curves'}
          >
            <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${showAcc ? 'bg-[#4cc38a]' : 'bg-[#85858b]'}`} />
            Acc
          </button>

          {/* Scale Toggle */}
          <button
            onClick={() => setIsLogScale(!isLogScale)}
            className={`h-6 px-2 rounded-[6px] font-medium border transition-colors duration-150 ${
              isLogScale
                ? 'bg-[#232325] border-white/[0.14] text-[#ededed]'
                : 'bg-transparent border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
            }`}
            title={isLogScale ? 'Switch to linear scale' : 'Switch to log10 scale'}
          >
            {isLogScale ? 'Log10' : 'Linear'}
          </button>

          {!isLogScale && (
            <button
              onClick={() => setIsZeroBaseline(!isZeroBaseline)}
              className={`h-6 px-2 rounded-[6px] font-medium border transition-colors duration-150 ${
                !isZeroBaseline
                  ? 'bg-[#232325] border-white/[0.14] text-[#ededed]'
                  : 'bg-transparent border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
              }`}
              title={isZeroBaseline ? 'Auto-zoom Y axis' : 'Pin Y axis to 0'}
            >
              {isZeroBaseline ? '0-base' : 'Auto'}
            </button>
          )}

          {/* Window Switcher */}
          <div className="flex items-center rounded-[6px] border border-white/[0.08] bg-[#141415] p-0.5">
            <button
              onClick={() => setViewWindow('full')}
              className={`h-5 px-2 rounded-[4px] font-medium transition-colors duration-150 ${
                viewWindow === 'full'
                  ? 'bg-[#232325] text-[#ededed]'
                  : 'text-[#85858b] hover:text-[#ededed]'
              }`}
              title="Show entire recorded history"
            >
              Full
            </button>
            <button
              onClick={() => setViewWindow('last100')}
              className={`h-5 px-2 rounded-[4px] font-medium transition-colors duration-150 ${
                viewWindow === 'last100'
                  ? 'bg-[#232325] text-[#ededed]'
                  : 'text-[#85858b] hover:text-[#ededed]'
              }`}
              title="Show last 100 recorded epochs"
            >
              Last 100
            </button>
          </div>
        </div>
      </div>

      {/* SVG Plot Well */}
      <div
        ref={svgContainerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIndex(null)}
        className="relative w-full flex-1 min-h-0 bg-[#0f0f10] border border-white/[0.06] rounded-[8px] overflow-hidden cursor-crosshair flex flex-col"
      >
        {hasData ? (
          <svg
            className="w-full h-full block"
            viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
            preserveAspectRatio="none"
          >
            {hGrid.map((g, idx) => (
              <g key={`h-${idx}`}>
                <line
                  x1={padLeft}
                  y1={g.y}
                  x2={padLeft + plotW}
                  y2={g.y}
                  stroke="rgba(237, 237, 237, 0.07)"
                  strokeWidth="1"
                  strokeDasharray={g.frac === 0 || g.frac === 1 ? 'none' : '3,3'}
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={padLeft - 8}
                  y={g.y + 3}
                  textAnchor="end"
                  fill="#85858b"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {g.lossLabel}
                </text>
                {showAcc && (
                  <text
                    x={padLeft + plotW + 8}
                    y={g.y + 3}
                    textAnchor="start"
                    fill="#85858b"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {g.accLabel}
                  </text>
                )}
              </g>
            ))}

            {vGrid.map((v, idx) => (
              <g key={`v-${idx}`}>
                <line
                  x1={v.x}
                  y1={padTop}
                  x2={v.x}
                  y2={padTop + plotH}
                  stroke="rgba(237, 237, 237, 0.05)"
                  strokeWidth="1"
                  strokeDasharray="2,3"
                  vectorEffect="non-scaling-stroke"
                />
                <text
                  x={v.x}
                  y={padTop + plotH + 15}
                  textAnchor="middle"
                  fill="#85858b"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {v.epochLabel}
                </text>
              </g>
            ))}

            {/* Axes */}
            <line
              x1={padLeft}
              y1={padTop}
              x2={padLeft}
              y2={padTop + plotH}
              stroke="rgba(237, 237, 237, 0.14)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={padLeft + plotW}
              y1={padTop}
              x2={padLeft + plotW}
              y2={padTop + plotH}
              stroke="rgba(237, 237, 237, 0.14)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />

            {/* Val Accuracy (Muted Dashed) */}
            {showAcc && (
              <polyline
                fill="none"
                stroke="#a1a1a6"
                strokeOpacity="0.6"
                strokeWidth="1.25"
                strokeDasharray="3,3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={valAccPoints}
              />
            )}

            {/* Train Accuracy (Positive Dashed) */}
            {showAcc && (
              <polyline
                fill="none"
                stroke="#4cc38a"
                strokeWidth="1.5"
                strokeDasharray="4,3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={trainAccPoints}
              />
            )}

            {/* Val Loss (Series Blue Solid) */}
            {showLoss && (
              <polyline
                fill="none"
                stroke="#5b9bd5"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={valLossPoints}
              />
            )}

            {/* Train Loss (Lead Instrument Amber Solid) */}
            {showLoss && (
              <polyline
                fill="none"
                stroke="#e5a00d"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={trainLossPoints}
              />
            )}

            {/* Crosshair */}
            {hoverX !== null && (
              <line
                x1={hoverX}
                y1={padTop}
                x2={hoverX}
                y2={padTop + plotH}
                stroke="rgba(237, 237, 237, 0.35)"
                strokeWidth="1"
                strokeDasharray="2,2"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
        ) : (
          <div className="flex items-center justify-center h-full text-[12px] text-[#85858b]">
            Collecting training samples...
          </div>
        )}

        {/* Hover Inspector Readout */}
        {hoveredPoint && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-[#19191b] border border-white/[0.14] shadow-[0_8px_24px_rgba(0,0,0,0.5)] px-3 py-1 rounded-[6px] flex items-center gap-3 text-[11px] font-mono tabular-nums pointer-events-none z-10">
            <span className="text-[#ededed] font-medium">Epoch {hoveredPoint.epoch}</span>
            {showLoss && (
              <>
                <span className="text-[#e5a00d]">Train {formatLoss(hoveredPoint.loss)}</span>
                <span className="text-[#5b9bd5]">Val {formatLoss(hoveredPoint.valLoss)}</span>
              </>
            )}
            {showAcc && (
              <>
                <span className="text-[#4cc38a]">{(hoveredPoint.accuracy || 0).toFixed(1)}%</span>
                <span className="text-[#a1a1a6]">{(hoveredPoint.valAccuracy || 0).toFixed(1)}%</span>
              </>
            )}
          </div>
        )}

        {/* Quiet Inline Series Legend */}
        <div className="absolute bottom-2 right-3 flex items-center gap-3 text-[11px] bg-[#141415]/90 px-2 py-0.5 rounded-[6px] border border-white/[0.08] pointer-events-none">
          {showLoss && (
            <>
              <span className="flex items-center gap-1.5 text-[#a1a1a6]">
                <span className="w-2.5 h-0.5 bg-[#e5a00d] inline-block" />
                <span>Train loss</span>
              </span>
              <span className="flex items-center gap-1.5 text-[#a1a1a6]">
                <span className="w-2.5 h-0.5 bg-[#5b9bd5] inline-block" />
                <span>Val loss</span>
              </span>
            </>
          )}
          {showAcc && (
            <>
              <span className="flex items-center gap-1.5 text-[#a1a1a6]">
                <span className="w-2.5 h-0.5 border-b border-dashed border-[#4cc38a] inline-block" />
                <span>Train acc</span>
              </span>
              <span className="flex items-center gap-1.5 text-[#85858b]">
                <span className="w-2.5 h-0.5 border-b border-dashed border-[#a1a1a6] inline-block" />
                <span>Val acc</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Calibrated Footer Bar */}
      <div className="flex items-center justify-between mt-2 text-[11px] font-mono tabular-nums text-[#85858b] shrink-0">
        <span>
          Window{' '}
          <span className="text-[#a1a1a6]">
            {displayedHistory[0]?.epoch ?? 0}–{displayedHistory[displayedHistory.length - 1]?.epoch ?? 0}
          </span>
        </span>
        <span>
          Live{' '}
          <span className="text-[#e5a00d]">{formatLoss(currentLoss)}</span>
          {' / '}
          <span className="text-[#4cc38a]">{(currentAccuracy || 0).toFixed(1)}%</span>
        </span>
        <span className="hidden sm:inline">
          {lossHistory.length} pts · Epoch {epoch.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
