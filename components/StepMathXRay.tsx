'use client';

import React from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import ActivationGraph from './ActivationGraph';
import {
  Calculator,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

export default function StepMathXRay() {
  const {
    stepMathTraces,
    stepMathIndex,
    nextMathStep,
    prevMathStep,
    setMathPhase,
    currentPresetId,
    selectedNeuron,
    engine,
  } = useNetworkStore();

  const isMathMode = currentPresetId === 'step_math_xray' || selectedNeuron !== null;
  if (!isMathMode || stepMathTraces.length === 0) return null;

  const currentTrace = stepMathTraces[stepMathIndex] || stepMathTraces[0];
  const layer = engine.layers[currentTrace.currentLayer] || engine.layers[1] || engine.layers[0];
  const actName = layer?.activation || 'relu';

  return (
    <div className="bg-[#19191b] border border-white/[0.08] rounded-[12px] p-3 text-[12px] flex flex-col justify-between h-full overflow-hidden gap-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          <span className="text-[13px] font-medium text-[#ededed]">
            Math step trace
          </span>
        </div>
        <div className="flex items-center gap-1">
          {stepMathTraces.map((t, idx) => (
            <button
              key={idx}
              onClick={() => setMathPhase(idx)}
              className={`w-6 h-6 rounded-[6px] text-[11px] font-mono tabular-nums flex items-center justify-center transition-colors duration-150 border ${
                stepMathIndex === idx
                  ? 'bg-[#232325] border-[#e5a00d]/50 text-[#ededed] font-medium'
                  : 'bg-[#141415] border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
              }`}
              title={t.phaseName}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Card */}
      <div className="space-y-2.5 bg-[#0f0f10] border border-white/[0.06] rounded-[8px] p-2.5 overflow-y-auto flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-medium text-[#ededed]">
            {currentTrace.phaseName}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-[#85858b] shrink-0">
            {stepMathIndex + 1} / 5
          </span>
        </div>

        <p className="text-[12px] text-[#a1a1a6] leading-relaxed">
          {currentTrace.explanation}
        </p>

        {/* Mathematical Formula Block */}
        <div className="p-2 bg-[#141415] border border-white/[0.06] rounded-[6px] font-mono tabular-nums text-[11px] text-[#ededed] overflow-x-auto whitespace-nowrap">
          <code>{currentTrace.formula}</code>
        </div>

        {/* Phase 3: Activation Function Graph */}
        {stepMathIndex === 2 && (
          <ActivationGraph
            activation={actName}
            currentZ={currentTrace.zValue}
            currentA={currentTrace.aValue}
            width={220}
            height={70}
          />
        )}

        {/* Value Readouts */}
        <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums">
          {currentTrace.zValue !== undefined && (
            <div className="px-2 py-1.5 bg-[#141415] rounded-[6px] border border-white/[0.06] flex justify-between">
              <span className="text-[#85858b]">z</span>
              <span className="text-[#e5a00d] font-medium">{currentTrace.zValue.toFixed(4)}</span>
            </div>
          )}

          {currentTrace.aValue !== undefined && (
            <div className="px-2 py-1.5 bg-[#141415] rounded-[6px] border border-white/[0.06] flex justify-between">
              <span className="text-[#85858b]">a</span>
              <span className="text-[#ededed] font-medium">{currentTrace.aValue.toFixed(4)}</span>
            </div>
          )}

          {currentTrace.lossValue !== undefined && (
            <div className="px-2 py-1.5 bg-[#141415] rounded-[6px] border border-white/[0.06] flex justify-between">
              <span className="text-[#85858b]">Loss</span>
              <span className="text-[#e5484d] font-medium">{currentTrace.lossValue.toFixed(6)}</span>
            </div>
          )}

          {currentTrace.gradZ !== undefined && (
            <div className="px-2 py-1.5 bg-[#141415] rounded-[6px] border border-white/[0.06] flex justify-between">
              <span className="text-[#85858b]">δ</span>
              <span className="text-[#4cc38a] font-medium">{currentTrace.gradZ.toFixed(6)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Step Controls */}
      <div className="grid grid-cols-2 gap-2 shrink-0">
        <button
          onClick={prevMathStep}
          className="h-8 flex items-center justify-center gap-1 bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] font-medium rounded-[8px] text-[12px] transition-colors duration-150 border border-white/[0.08]"
        >
          <ChevronLeft className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          <span>Previous</span>
        </button>

        <button
          onClick={nextMathStep}
          className="h-8 flex items-center justify-center gap-1 bg-[#ededed] hover:bg-white text-[#141415] font-medium rounded-[8px] text-[12px] transition-colors duration-150"
        >
          <span>Next step</span>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
