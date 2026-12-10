'use client';

import React, { useState } from 'react';
import LossOscilloscope from './LossOscilloscope';
import LayerHistograms from './LayerHistograms';
import TerminalLogs from './TerminalLogs';
import DecisionBoundary from './DecisionBoundary';
import StepMathXRay from './StepMathXRay';
import { useNetworkStore } from '@/store/useNetworkStore';
import { formatLoss } from '@/lib/nn-engine';
import {
  ChevronUp,
  ChevronDown,
  SlidersHorizontal,
  Info,
} from 'lucide-react';

export default function DiagnosticsDrawer() {
  const { epoch, currentLoss, currentAccuracy, valLoss, valAccuracy, currentPresetId, uiMode } =
    useNetworkStore();
  const [isOpen, setIsOpen] = useState(true);
  const [activeDeckTab, setActiveDeckTab] = useState<'all' | 'chart' | 'boundary' | 'histograms' | 'terminal'>('all');

  // Auto-expand drawer if user switches to step math mode
  React.useEffect(() => {
    if (currentPresetId === 'step_math_xray') {
      setIsOpen(true);
    }
  }, [currentPresetId]);

  // Reset tab if user switches to beginner mode while viewing expert-only tab
  React.useEffect(() => {
    if (uiMode === 'beginner' && (activeDeckTab === 'histograms' || activeDeckTab === 'terminal')) {
      setActiveDeckTab('all');
    }
  }, [uiMode, activeDeckTab]);

  const is2DMode = currentPresetId === '2d_classifier';
  const isMathMode = currentPresetId === 'step_math_xray';

  const tabs: { id: 'all' | 'chart' | 'boundary' | 'histograms' | 'terminal'; label: string; show: boolean }[] = [
    { id: 'all', label: 'All', show: true },
    { id: 'chart', label: 'Loss', show: true },
    { id: 'boundary', label: '2D pad', show: is2DMode },
    { id: 'histograms', label: 'Histograms', show: uiMode === 'expert' },
    { id: 'terminal', label: 'Logs', show: uiMode === 'expert' },
  ];

  return (
    <div
      className={`border-t border-white/[0.08] bg-[#141415] flex flex-col z-30 select-none shrink-0 ${
        isOpen ? (activeDeckTab === 'chart' ? 'h-96 sm:h-[368px]' : 'h-80') : 'h-10'
      }`}
    >
      {/* Telemetry Header Bar */}
      <div className="h-10 bg-[#19191b] px-3 sm:px-4 flex items-center justify-between border-b border-white/[0.08] shrink-0">
        {/* Left: Deck Title & Tab Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#ededed] shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
            <span className="hidden sm:inline">Diagnostics</span>
            <span className="sm:hidden">Metrics</span>
          </div>

          {isOpen && (
            <div className="hidden lg:flex items-center gap-0.5 bg-[#141415] p-0.5 rounded-[8px] border border-white/[0.08] text-[12px]">
              {tabs
                .filter((t) => t.show)
                .map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveDeckTab(tab.id)}
                    className={`h-6 px-2.5 rounded-[6px] font-medium transition-colors duration-150 ease-instrument ${
                      activeDeckTab === tab.id
                        ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'text-[#85858b] hover:text-[#ededed]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Right: Aligned Tabular Telemetry Readouts & Drawer Toggle */}
        <div className="flex items-center gap-3 text-[12px]">
          <div className="flex items-center gap-1.5">
            <span className="text-[#85858b]">Epoch</span>
            <span className="font-mono tabular-nums font-medium text-[#ededed] min-w-[36px] text-right">
              {epoch.toLocaleString()}
            </span>
          </div>

          <div className="h-3.5 w-px bg-white/[0.08] hidden sm:block" />

          <div className="flex items-center gap-1.5" title="Training loss">
            <span className="text-[#85858b]">Train</span>
            <span className="font-mono tabular-nums font-medium text-[#e5a00d]">
              {formatLoss(currentLoss)}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5" title="Validation loss">
            <span className="text-[#85858b]">Val</span>
            <span className="font-mono tabular-nums font-medium text-[#5b9bd5]">
              {formatLoss(valLoss)}
            </span>
          </div>

          <div className="h-3.5 w-px bg-white/[0.08] hidden md:block" />

          <div className="hidden md:flex items-center gap-1.5" title="Training accuracy">
            <span className="text-[#85858b]">Train acc</span>
            <span className="font-mono tabular-nums font-medium text-[#4cc38a]">
              {(currentAccuracy <= 1 ? currentAccuracy * 100 : currentAccuracy).toFixed(1)}%
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-1.5" title="Validation accuracy">
            <span className="text-[#85858b]">Val acc</span>
            <span className="font-mono tabular-nums font-medium text-[#a1a1a6]">
              {(valAccuracy <= 1 ? valAccuracy * 100 : valAccuracy).toFixed(1)}%
            </span>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            title={isOpen ? 'Collapse diagnostics drawer' : 'Expand diagnostics drawer'}
            className="h-7 flex items-center gap-1.5 px-2.5 rounded-[6px] bg-[#232325] hover:bg-[#2b2b2e] border border-white/[0.08] text-[#ededed] text-[12px] font-medium transition-colors duration-150 ease-instrument"
          >
            <span className="hidden sm:inline">{isOpen ? 'Collapse' : 'Expand'}</span>
            {isOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Drawer Content */}
      {isOpen && (
        <div className="flex-1 p-3 min-h-0 flex flex-col gap-2 overflow-hidden">
          {/* Quiet Beginner Mode Notice */}
          {uiMode === 'beginner' && (
            <div className="text-[#a1a1a6] text-[12px] px-3 py-1.5 bg-[#19191b] border border-white/[0.08] rounded-[8px] flex items-center gap-2 shrink-0">
              <Info className="w-4 h-4 text-[#85858b] shrink-0" strokeWidth={1.5} />
              <span>
                Beginner view is active. Switch to Expert mode in the left sidebar to inspect layer histograms and training logs.
              </span>
            </div>
          )}

          <div
            className={`flex-1 min-h-0 ${
              activeDeckTab === 'chart' || activeDeckTab === 'boundary'
                ? 'flex flex-col overflow-hidden'
                : 'grid grid-cols-1 md:grid-cols-12 gap-3 overflow-hidden'
            }`}
          >
            {/* Primary Chart: Loss & Accuracy Plot (given leading width hierarchy) */}
            {(activeDeckTab === 'all' || activeDeckTab === 'chart') && (
              <div
                className={
                  activeDeckTab === 'chart'
                    ? 'w-full h-full flex flex-col min-h-0'
                    : uiMode === 'beginner'
                    ? is2DMode || isMathMode
                      ? 'md:col-span-7 lg:col-span-8 h-full min-h-0'
                      : 'md:col-span-12 h-full min-h-0'
                    : is2DMode
                    ? 'md:col-span-6 lg:col-span-4 h-full min-h-0'
                    : isMathMode
                    ? 'md:col-span-6 lg:col-span-4 h-full min-h-0'
                    : 'md:col-span-5 lg:col-span-5 h-full min-h-0'
                }
              >
                <LossOscilloscope />
              </div>
            )}

            {/* 2D Decision Boundary (2D mode) */}
            {(activeDeckTab === 'all' || activeDeckTab === 'boundary') && is2DMode && (
              <div
                className={
                  activeDeckTab === 'boundary'
                    ? 'w-full h-full flex flex-col min-h-0'
                    : uiMode === 'beginner'
                    ? 'md:col-span-5 lg:col-span-4 h-full min-h-0'
                    : 'md:col-span-6 lg:col-span-2 h-full min-h-0'
                }
              >
                <DecisionBoundary />
              </div>
            )}

            {/* Step Math X-Ray (Math mode) */}
            {activeDeckTab === 'all' && isMathMode && (
              <div
                className={
                  uiMode === 'beginner'
                    ? 'md:col-span-5 lg:col-span-4 h-full min-h-0'
                    : 'md:col-span-6 lg:col-span-4 h-full min-h-0'
                }
              >
                <StepMathXRay />
              </div>
            )}

            {/* Layer Histograms (Expert mode) */}
            {uiMode === 'expert' && (activeDeckTab === 'all' || activeDeckTab === 'histograms') && (
              <div
                className={
                  activeDeckTab === 'histograms'
                    ? 'md:col-span-12 h-full min-h-0'
                    : is2DMode
                    ? 'md:col-span-6 lg:col-span-3 h-full min-h-0'
                    : isMathMode
                    ? 'md:col-span-6 lg:col-span-4 h-full min-h-0'
                    : 'md:col-span-4 lg:col-span-4 h-full min-h-0'
                }
              >
                <LayerHistograms />
              </div>
            )}

            {/* Output Probabilities & Telemetry Logs (Expert mode) */}
            {uiMode === 'expert' && (activeDeckTab === 'all' || activeDeckTab === 'terminal') && (
              <div
                className={
                  activeDeckTab === 'terminal'
                    ? 'md:col-span-12 h-full min-h-0'
                    : is2DMode
                    ? 'md:col-span-6 lg:col-span-3 h-full min-h-0'
                    : isMathMode
                    ? 'hidden'
                    : 'md:col-span-3 lg:col-span-3 h-full min-h-0'
                }
              >
                <TerminalLogs />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
