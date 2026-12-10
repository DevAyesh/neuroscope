'use client';

import React from 'react';
import { ActivationType, ACTIVATIONS } from '@/lib/nn-engine';

interface ActivationGraphProps {
  activation: ActivationType;
  currentZ?: number;
  currentA?: number;
  width?: number;
  height?: number;
}

export default function ActivationGraph({
  activation,
  currentZ = 0,
  currentA,
  width = 160,
  height = 90,
}: ActivationGraphProps) {
  const actInfo = ACTIVATIONS[activation] || ACTIVATIONS.relu;
  const computedA = currentA !== undefined ? currentA : actInfo.fn(currentZ);
  const derivative = actInfo.df(currentZ, computedA);

  const padding = 12;
  const plotWidth = width - padding * 2;
  const plotHeight = height - padding * 2;

  // Domain for z: [-3.5, 3.5]
  const zMin = -3.5;
  const zMax = 3.5;

  // Range for a: depends on activation
  let aMin = -1.2;
  let aMax = 1.2;
  if (activation === 'relu' || activation === 'leaky_relu') {
    aMin = -0.5;
    aMax = 3.5;
  } else if (activation === 'sigmoid') {
    aMin = -0.1;
    aMax = 1.1;
  } else if (activation === 'linear') {
    aMin = -3.5;
    aMax = 3.5;
  }

  const mapX = (z: number) => padding + ((z - zMin) / (zMax - zMin)) * plotWidth;
  const mapY = (a: number) => padding + plotHeight - ((a - aMin) / (aMax - aMin)) * plotHeight;

  // Generate curve points
  const points: string[] = [];
  const samples = 48;
  for (let i = 0; i <= samples; i++) {
    const z = zMin + (i / samples) * (zMax - zMin);
    const a = actInfo.fn(z);
    const px = mapX(z);
    const py = Math.max(padding - 2, Math.min(height - padding + 2, mapY(a)));
    points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  const polylineStr = points.join(' ');

  // Current operating point coordinates
  const curX = Math.max(padding, Math.min(width - padding, mapX(currentZ)));
  const curY = Math.max(padding, Math.min(height - padding, mapY(computedA)));

  const zeroX = mapX(0);
  const zeroY = mapY(0);

  return (
    <div className="bg-[#0f0f10] border border-white/[0.06] rounded-[8px] p-2.5 select-none">
      <div className="flex items-center justify-between text-[11px] mb-1.5">
        <span className="text-[#ededed] font-medium">{actInfo.name} curve</span>
        <span className="font-mono tabular-nums text-[#85858b]">
          f′(z) = {derivative.toFixed(3)}
        </span>
      </div>

      <div className="relative mx-auto flex items-center justify-center">
        <svg width={width} height={height} className="block overflow-hidden rounded-[6px] bg-[#141415]">
          {/* Grid Zero Axes */}
          {zeroY >= padding && zeroY <= height - padding && (
            <line
              x1={padding}
              y1={zeroY}
              x2={width - padding}
              y2={zeroY}
              stroke="rgba(237, 237, 237, 0.14)"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          )}
          {zeroX >= padding && zeroX <= width - padding && (
            <line
              x1={zeroX}
              y1={padding}
              x2={zeroX}
              y2={height - padding}
              stroke="rgba(237, 237, 237, 0.14)"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          )}

          {/* Activation Curve */}
          <polyline
            fill="none"
            stroke="#5b9bd5"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylineStr}
          />

          {/* Tangent Slope Line at Current Point */}
          {derivative !== undefined && (
            <line
              x1={curX - 16}
              y1={curY + 16 * derivative * (plotHeight / plotWidth)}
              x2={curX + 16}
              y2={curY - 16 * derivative * (plotHeight / plotWidth)}
              stroke="#e5a00d"
              strokeWidth="1.25"
              strokeDasharray="2,2"
              opacity="0.9"
            />
          )}

          {/* Current Operating Dot */}
          <circle cx={curX} cy={curY} r="3.5" fill="#e5a00d" stroke="#141415" strokeWidth="1.25" />
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#85858b] mt-1.5 px-0.5">
        <span>
          z <span className="text-[#ededed]">{currentZ.toFixed(2)}</span>
        </span>
        <span>
          a <span className="text-[#ededed]">{computedA.toFixed(2)}</span>
        </span>
      </div>
    </div>
  );
}
