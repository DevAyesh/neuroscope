'use client';

import React, { useState, useMemo } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { BarChart3, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function LayerHistograms() {
  const { engine, epoch, step, setSelectedNeuron } = useNetworkStore();
  const [selectedLayerIndex, setSelectedLayerIndex] = useState(1);

  const numLayers = engine.layers.length;
  const safeLayerIndex = Math.min(Math.max(1, selectedLayerIndex), Math.max(1, numLayers - 1));
  const currentLayer = engine.layers[safeLayerIndex];

  // 1. Compute weight distribution from incoming synapses
  const { weightBins, weightStats } = useMemo(() => {
    if (safeLayerIndex <= 0 || !engine.synapses[safeLayerIndex - 1]) {
      return { weightBins: [], weightStats: { count: 0, min: 0, max: 0, meanAbs: 0 } };
    }

    const weights: number[] = [];
    const layerSynapses = engine.synapses[safeLayerIndex - 1];
    for (let f = 0; f < layerSynapses.length; f++) {
      for (let t = 0; t < layerSynapses[f].length; t++) {
        weights.push(layerSynapses[f][t].weight);
      }
    }

    if (weights.length === 0) {
      return { weightBins: [], weightStats: { count: 0, min: 0, max: 0, meanAbs: 0 } };
    }

    const min = Math.min(...weights);
    const max = Math.max(...weights);
    const maxAbs = Math.max(0.01, Math.max(Math.abs(min), Math.abs(max)));
    const meanAbs = weights.reduce((acc, w) => acc + Math.abs(w), 0) / weights.length;

    const binCount = 12;
    const binWidth = (2 * maxAbs) / binCount;
    const bins = Array.from({ length: binCount }, (_, i) => ({
      start: -maxAbs + i * binWidth,
      end: -maxAbs + (i + 1) * binWidth,
      count: 0,
    }));

    for (const w of weights) {
      const idx = Math.min(binCount - 1, Math.max(0, Math.floor((w + maxAbs) / binWidth)));
      bins[idx].count++;
    }

    return {
      weightBins: bins,
      weightStats: { count: weights.length, min, max, meanAbs },
    };
  }, [engine, safeLayerIndex, epoch, step]);

  // 2. Compute gradient distribution and detect dead ReLU neurons
  const { gradBins, deadCount, totalNeurons, neuronsSummary } = useMemo(() => {
    if (!currentLayer) {
      return { gradBins: [], deadCount: 0, totalNeurons: 0, neuronsSummary: [] };
    }

    const neurons = currentLayer.neurons;
    const grads = neurons.map((n) => n.gradZ);
    let dead = 0;

    const summary = neurons.map((n) => {
      const isDeadRelu = n.isDead || (currentLayer.activation === 'relu' && Math.abs(n.gradZ) < 1e-6);
      if (isDeadRelu) dead++;
      return {
        id: n.id,
        index: n.neuronIndex,
        label: n.label || `N${n.neuronIndex}`,
        gradZ: n.gradZ,
        gradA: n.gradA,
        isDead: isDeadRelu,
        neuron: n,
      };
    });

    const absGrads = grads.map((g) => Math.abs(g));
    const maxAbsGrad = Math.max(0.001, ...absGrads);

    const activeBinCount = 7;
    const binWidth = maxAbsGrad / activeBinCount;

    const bins = [
      {
        label: '0',
        isZeroBin: true,
        count: dead,
        tooltip: `${dead} dead / zero-gradient neuron(s)`,
      },
      ...Array.from({ length: activeBinCount }, (_, i) => {
        const start = i * binWidth;
        const end = (i + 1) * binWidth;
        const count = grads.filter((g) => {
          const ag = Math.abs(g);
          return ag >= 1e-6 && ag >= start && (i === activeBinCount - 1 ? ag <= end : ag < end);
        }).length;
        return {
          label: `${start.toFixed(2)}`,
          isZeroBin: false,
          count,
          tooltip: `${count} neuron(s) in [${start.toFixed(3)}, ${end.toFixed(3)}]`,
        };
      }),
    ];

    return {
      gradBins: bins,
      deadCount: dead,
      totalNeurons: neurons.length,
      neuronsSummary: summary,
    };
  }, [currentLayer, epoch, step]);

  const maxWeightCount = Math.max(1, ...weightBins.map((b) => b.count));
  const maxGradCount = Math.max(1, ...gradBins.map((b) => b.count));

  return (
    <div className="bg-[#19191b] border border-white/[0.08] rounded-[12px] p-3 flex flex-col h-full justify-between overflow-hidden select-none gap-2">
      {/* Header with Layer Selector */}
      <div className="flex items-center justify-between gap-2 flex-wrap shrink-0">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          <span className="text-[13px] font-medium text-[#ededed]">
            Layer distributions
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {engine.layers.slice(1).map((layer) => {
            const idx = layer.layerIndex;
            const isSelected = idx === safeLayerIndex;
            const isOut = idx === numLayers - 1;
            const title = isOut ? `Out · ${layer.size}` : `H${idx} · ${layer.size}`;

            return (
              <button
                key={idx}
                onClick={() => setSelectedLayerIndex(idx)}
                className={`h-6 px-2 rounded-[6px] text-[11px] font-mono tabular-nums border transition-colors duration-150 shrink-0 ${
                  isSelected
                    ? 'bg-[#232325] border-[#e5a00d]/50 text-[#ededed] font-medium'
                    : 'bg-transparent border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
                }`}
                title={`Layer ${idx} (${layer.size} neurons, ${layer.activation})`}
              >
                {title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Layer Health Status Strip */}
      <div className="shrink-0">
        {deadCount > 0 ? (
          <div className="flex items-center justify-between px-2.5 py-1.5 bg-[#e5484d]/10 border border-[#e5484d]/30 rounded-[8px] text-[12px] text-[#e5484d]">
            <span className="flex items-center gap-1.5 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span className="font-mono tabular-nums">
                {deadCount} dead ReLU neuron{deadCount > 1 ? 's' : ''}
              </span>
            </span>
            <span className="text-[11px] text-[#a1a1a6] hidden sm:inline">
              Switch to Leaky ReLU to revive
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between px-2.5 py-1 bg-[#141415] border border-white/[0.06] rounded-[8px] text-[12px]">
            <span className="flex items-center gap-1.5 text-[#a1a1a6]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#4cc38a] shrink-0" strokeWidth={1.5} />
              <span>All neurons active</span>
            </span>
            <span className="text-[11px] font-mono text-[#85858b]">
              {currentLayer?.activation}
            </span>
          </div>
        )}
      </div>

      {/* Two Histograms: Weights & Gradients */}
      <div className="grid grid-cols-2 gap-2 flex-1 min-h-0">
        {/* 1. Weight Histogram */}
        <div className="bg-[#0f0f10] border border-white/[0.06] rounded-[8px] p-2.5 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between text-[11px] gap-1">
            <span className="text-[#ededed] font-medium">Weights</span>
            <span className="text-[#85858b] font-mono tabular-nums truncate" suppressHydrationWarning>
              avg |w| {weightStats.meanAbs.toFixed(2)}
            </span>
          </div>

          <div className="flex items-end justify-between flex-1 min-h-[56px] pt-2 pb-1 gap-0.5">
            {weightBins.map((bin, i) => {
              const heightPct = Math.round((bin.count / maxWeightCount) * 100);
              const isPositive = bin.end > 0;
              return (
                <div
                  key={i}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative"
                >
                  <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center z-50 pointer-events-none">
                    <div className="bg-[#19191b] border border-white/[0.14] text-[#ededed] text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-[6px] shadow-[0_8px_16px_rgba(0,0,0,0.5)] whitespace-nowrap">
                      [{bin.start.toFixed(2)}, {bin.end.toFixed(2)}]: {bin.count}
                    </div>
                  </div>
                  <div
                    style={{ height: `${Math.max(4, heightPct)}%` }}
                    className={`w-full rounded-t-[2px] transition-colors duration-150 ${
                      isPositive
                        ? 'bg-[#e5a00d]/80 hover:bg-[#e5a00d]'
                        : 'bg-[#a1a1a6]/45 hover:bg-[#a1a1a6]/75'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] text-[#85858b] font-mono tabular-nums">
            <span>{weightStats.min.toFixed(2)}</span>
            <span>0</span>
            <span>+{weightStats.max.toFixed(2)}</span>
          </div>
        </div>

        {/* 2. Gradient Histogram */}
        <div className="bg-[#0f0f10] border border-white/[0.06] rounded-[8px] p-2.5 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between text-[11px] gap-1">
            <span className="text-[#ededed] font-medium">Gradients |∂L/∂z|</span>
            <span className="text-[#85858b] font-mono tabular-nums truncate">
              {totalNeurons} nodes
            </span>
          </div>

          <div className="flex items-end justify-between flex-1 min-h-[56px] pt-2 pb-1 gap-1">
            {gradBins.map((bin, i) => {
              const heightPct = Math.round((bin.count / maxGradCount) * 100);
              const isDeadBar = bin.isZeroBin;

              return (
                <div
                  key={i}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative"
                >
                  <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center z-50 pointer-events-none">
                    <div className="bg-[#19191b] border border-white/[0.14] text-[#ededed] text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-[6px] shadow-[0_8px_16px_rgba(0,0,0,0.5)] whitespace-nowrap">
                      {bin.tooltip}
                    </div>
                  </div>
                  <div
                    style={{ height: `${Math.max(4, heightPct)}%` }}
                    className={`w-full rounded-t-[2px] transition-colors duration-150 ${
                      isDeadBar
                        ? bin.count > 0
                          ? 'bg-[#e5484d] hover:bg-[#e5484d]/90'
                          : 'bg-white/[0.08]'
                        : 'bg-[#5b9bd5]/75 hover:bg-[#5b9bd5]'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] font-mono">
            <span className={deadCount > 0 ? 'text-[#e5484d]' : 'text-[#85858b]'}>0 (dead)</span>
            <span className="text-[#85858b]">Low</span>
            <span className="text-[#a1a1a6]">High</span>
          </div>
        </div>
      </div>

      {/* Per-Neuron Quick Inspect Strip */}
      <div className="pt-2 border-t border-white/[0.06] flex items-center gap-1 overflow-x-auto text-[11px] font-mono tabular-nums shrink-0">
        <span className="text-[#85858b] font-sans text-[11px] mr-1 shrink-0">Nodes</span>
        {neuronsSummary.slice(0, 16).map((n) => (
          <button
            key={n.id}
            onClick={() => setSelectedNeuron(n.neuron)}
            className={`h-5 px-1.5 rounded-[4px] border shrink-0 transition-colors duration-150 ${
              n.isDead
                ? 'bg-[#e5a00d]/15 border-[#e5a00d]/50 text-[#e5a00d]'
                : 'bg-[#141415] border-white/[0.08] text-[#a1a1a6] hover:text-[#ededed] hover:border-white/[0.16]'
            }`}
            title={`Neuron ${n.id} | gradZ: ${n.gradZ.toFixed(4)}`}
          >
            {n.isDead ? `†N${n.index}` : `N${n.index}`}
          </button>
        ))}
        {neuronsSummary.length > 16 && (
          <span className="text-[#85858b] pl-1 shrink-0">+{neuronsSummary.length - 16}</span>
        )}
      </div>
    </div>
  );
}
