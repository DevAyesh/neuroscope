'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { Grid, Trash2, RotateCcw, Paintbrush } from 'lucide-react';

export default function DecisionBoundary() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    engine,
    currentDataset,
    currentPresetId,
    epoch,
    addCustomPoint,
    clearCustomDataset,
    resetDatasetToPreset,
  } = useNetworkStore();

  const is2DMode = currentPresetId === '2d_classifier' || engine.topology[0] === 2;

  const [isDrawing, setIsDrawing] = useState(false);
  const [activeBrush, setActiveBrush] = useState<0 | 1>(0);
  const drawingClassRef = useRef<0 | 1>(0);
  const lastDrawnPosRef = useRef<{ x: number; y: number } | null>(null);

  // Render 32x32 Heatmap and Dataset Points
  useEffect(() => {
    if (!is2DMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 140;
    const height = 140;
    const resolution = 32;
    const cellWidth = width / resolution;
    const cellHeight = height / resolution;

    for (let gx = 0; gx < resolution; gx++) {
      for (let gy = 0; gy < resolution; gy++) {
        const nx = ((gx + 0.5) / resolution) * 3.0 - 1.5;
        const ny = ((gy + 0.5) / resolution) * 3.0 - 1.5;

        const out = engine.predict([nx, ny]);
        if (out.length === 3) {
          const p0 = out[0] ?? 0;
          const p1 = out[1] ?? 0;
          const p2 = out[2] ?? 0;
          const maxP = Math.max(p0, p1, p2);
          const alpha = Math.max(0.2, Math.min(0.95, maxP));
          if (p0 >= p1 && p0 >= p2) {
            ctx.fillStyle = `rgba(229, 72, 77, ${alpha})`;
          } else if (p1 >= p0 && p1 >= p2) {
            ctx.fillStyle = `rgba(76, 195, 138, ${alpha})`;
          } else {
            ctx.fillStyle = `rgba(91, 155, 213, ${alpha})`;
          }
        } else {
          let prob = 0.5;
          if (out.length >= 2) {
            prob = out[1] / (out[0] + out[1] + 1e-9);
          } else if (out.length === 1) {
            prob = out[0];
          }

          // Color interpolation: Series Blue (Class 0) vs Instrument Amber (Class 1)
          const r = Math.round(229 * (1 - prob) + 91 * prob);
          const g = Math.round(160 * (1 - prob) + 155 * prob);
          const b = Math.round(13 * (1 - prob) + 213 * prob);

          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        }
        ctx.fillRect(gx * cellWidth, gy * cellHeight, cellWidth + 0.5, cellHeight + 0.5);
      }
    }

    // Draw coordinate axes
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.22)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Overlay Dataset Samples
    for (const sample of currentDataset) {
      if (!sample.coords) continue;
      const [sx, sy] = sample.coords;
      const px = ((sx + 1.5) / 3.0) * width;
      const py = ((sy + 1.5) / 3.0) * height;

      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        ctx.beginPath();
        ctx.arc(px, py, 3.0, 0, Math.PI * 2);

        if (sample.targets.length === 3) {
          const t0 = sample.targets[0] ?? 0;
          const t1 = sample.targets[1] ?? 0;
          const t2 = sample.targets[2] ?? 0;
          if (t0 >= t1 && t0 >= t2) {
            ctx.fillStyle = '#e5484d';
            ctx.strokeStyle = '#141415';
          } else if (t1 >= t0 && t1 >= t2) {
            ctx.fillStyle = '#4cc38a';
            ctx.strokeStyle = '#141415';
          } else {
            ctx.fillStyle = '#5b9bd5';
            ctx.strokeStyle = '#141415';
          }
        } else {
          const isBlue = (sample.targets[1] ?? sample.targets[0]) > 0.5;
          ctx.fillStyle = isBlue ? '#93c5fd' : '#fde68a';
          ctx.strokeStyle = '#141415';
        }
        ctx.lineWidth = 1.0;
        ctx.fill();
        ctx.stroke();
      }
    }
  }, [engine, currentDataset, is2DMode, epoch]);

  const handlePlaceCoord = useCallback(
    (clientX: number, clientY: number, classType: 0 | 1) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const clickX = clientX - rect.left;
      const clickY = clientY - rect.top;

      const nx = Math.max(-1.45, Math.min(1.45, (clickX / rect.width) * 3.0 - 1.5));
      const ny = Math.max(-1.45, Math.min(1.45, (clickY / rect.height) * 3.0 - 1.5));

      if (lastDrawnPosRef.current) {
        const dist = Math.hypot(nx - lastDrawnPosRef.current.x, ny - lastDrawnPosRef.current.y);
        if (dist < 0.08) return;
      }

      lastDrawnPosRef.current = { x: nx, y: ny };
      addCustomPoint(nx, ny, classType);
    },
    [addCustomPoint]
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const isAmber = e.button === 2 || (e.buttons & 2) === 2 || e.shiftKey || activeBrush === 1;
    const classToDraw: 0 | 1 = isAmber ? 1 : 0;
    drawingClassRef.current = classToDraw;
    setIsDrawing(true);
    handlePlaceCoord(e.clientX, e.clientY, classToDraw);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const isAmber = (e.buttons & 2) === 2 || e.shiftKey || drawingClassRef.current === 1;
    handlePlaceCoord(e.clientX, e.clientY, isAmber ? 1 : 0);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    lastDrawnPosRef.current = null;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    setIsDrawing(true);
    drawingClassRef.current = activeBrush;
    handlePlaceCoord(touch.clientX, touch.clientY, activeBrush);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || e.touches.length === 0) return;
    const touch = e.touches[0];
    handlePlaceCoord(touch.clientX, touch.clientY, drawingClassRef.current);
  };

  const handleTouchEnd = () => {
    setIsDrawing(false);
    lastDrawnPosRef.current = null;
  };

  if (!is2DMode) return null;

  return (
    <div className="bg-[#19191b] border border-white/[0.08] rounded-[12px] p-3 text-[12px] flex flex-col justify-between select-none h-full min-h-0 overflow-hidden gap-2">
      {/* Header & Actions */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <Grid className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          <span className="text-[13px] font-medium text-[#ededed]">2D boundary</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={clearCustomDataset}
            title="Clear points"
            aria-label="Clear custom points"
            className="w-6 h-6 flex items-center justify-center rounded-[6px] bg-[#232325] hover:bg-[#e5484d]/20 hover:text-[#e5484d] border border-white/[0.08] text-[#85858b] transition-colors duration-150"
          >
            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
          <button
            onClick={resetDatasetToPreset}
            title="Reset to preset dataset"
            aria-label="Reset dataset"
            className="w-6 h-6 flex items-center justify-center rounded-[6px] bg-[#232325] hover:bg-[#2b2b2e] hover:text-[#ededed] border border-white/[0.08] text-[#85858b] transition-colors duration-150"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Class Brush Selector */}
      <div className="flex items-center gap-1 bg-[#141415] p-0.5 rounded-[8px] border border-white/[0.06] shrink-0">
        <button
          onClick={() => setActiveBrush(0)}
          className={`flex-1 h-6 px-2 rounded-[6px] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 ${
            activeBrush === 0
              ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
          title="Left-click or tap to place Class 0"
        >
          <span className="w-2 h-2 rounded-full bg-[#5b9bd5] inline-block" />
          <span>Class 0</span>
        </button>
        <button
          onClick={() => setActiveBrush(1)}
          className={`flex-1 h-6 px-2 rounded-[6px] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 ${
            activeBrush === 1
              ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
          title="Right-click, Shift-click, or tap to place Class 1"
        >
          <span className="w-2 h-2 rounded-full bg-[#e5a00d] inline-block" />
          <span>Class 1</span>
        </button>
      </div>

      {/* Heatmap Canvas */}
      <div className="relative mx-auto border border-white/[0.1] rounded-[8px] overflow-hidden group shrink-0">
        <canvas
          ref={canvasRef}
          width={140}
          height={140}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onContextMenu={(e) => e.preventDefault()}
          className="block w-[140px] h-[140px] cursor-crosshair touch-none"
          title="Left-click: Class 0 | Right-click or Shift-click: Class 1"
        />
        <div className="absolute bottom-1.5 right-1.5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-[#141415]/90 text-[10px] px-1.5 py-0.5 rounded-[4px] border border-white/[0.1] text-[#ededed] flex items-center gap-1">
          <Paintbrush className="w-3 h-3 text-[#a1a1a6]" strokeWidth={1.5} />
          <span>Draw</span>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-[11px] font-mono tabular-nums text-[#85858b] text-center truncate shrink-0">
        {currentDataset.length} points · Left C0 · Right C1
      </div>
    </div>
  );
}
