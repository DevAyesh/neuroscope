'use client';

import React, { useState, useEffect } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { PRESET_SCENARIOS, ActivationType, OptimizerType, formatScenarioBriefing } from '@/lib/nn-engine';
import {
  Layers,
  Sliders,
  Plus,
  Minus,
  Zap,
  Activity,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';

export default function ControlSidebar() {
  const {
    engine,
    topology,
    totalParameters,
    hiddenActivation,
    learningRate,
    optimizer,
    dropoutRate,
    trainingSpeed,
    showBackpropGradients,
    showOscilloscopes,
    showParticles,
    minWeightThreshold,
    setMinWeightThreshold,
    currentPresetId,
    autoPauseOnConvergence,
    setAutoPauseOnConvergence,
    regenerateData,
    addHiddenLayer,
    removeHiddenLayer,
    setLayerNeuronCount,
    setDropoutRate,
    setTrainingSpeed,
    setShowBackpropGradients,
    setShowOscilloscopes,
    setShowParticles,
    setHiddenActivation,
    setOptimizer,
    setLearningRate,
    batchSize,
    setBatchSize,
    uiMode,
    setUiMode,
  } = useNetworkStore();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [topologyOpen, setTopologyOpen] = useState(true);
  const [kernelOpen, setKernelOpen] = useState(true);
  const [visualizerOpen, setVisualizerOpen] = useState(true);
  const [briefingOpen, setBriefingOpen] = useState(true);
  const currentPreset = PRESET_SCENARIOS.find((p) => p.id === currentPresetId) || PRESET_SCENARIOS[0];

  // Auto-collapse on narrow screens (tablets & mobile) by default
  useEffect(() => {
    const checkWidth = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsCollapsed(true);
      }
    };
    checkWidth();
  }, []);

  const optimizerLabels: Record<OptimizerType, string> = {
    momentum: 'Momentum',
    sgd: 'SGD',
    adam: 'Adam',
  };

  return (
    <>
      {/* Mobile Floating Toggle Button when collapsed on narrow screens */}
      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="fixed left-3 top-14 z-40 md:hidden h-8 px-3 bg-[#19191b] hover:bg-[#232325] border border-white/[0.12] text-[#ededed] rounded-[8px] flex items-center gap-2 text-[13px] font-medium transition-colors duration-150 ease-instrument"
          title="Open controls"
        >
          <Sliders className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          <span>Controls</span>
        </button>
      )}

      <aside
        className={`h-full bg-[#0f0f10] border-r border-white/[0.08] flex flex-col z-30 select-none shrink-0 ${
          isCollapsed ? 'w-0 md:w-10 overflow-hidden' : 'w-72'
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-10 px-3 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
              <span className="font-medium text-[13px] text-[#ededed]">
                Controls
              </span>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-7 h-7 flex items-center justify-center hover:bg-[#232325] text-[#85858b] hover:text-[#ededed] rounded-[6px] transition-colors duration-150 ease-instrument ml-auto"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Workspace Mode Switcher */}
        {!isCollapsed && (
          <div className="px-3 py-2.5 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
            <span className="text-[12px] text-[#85858b]">View mode</span>
            <div className="flex items-center bg-[#19191b] p-0.5 rounded-[8px] border border-white/[0.08]">
              {(['beginner', 'expert'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setUiMode(m)}
                  className={`h-6 px-2.5 text-[12px] font-medium rounded-[6px] transition-colors duration-150 ease-instrument ${
                    uiMode === m
                      ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'text-[#85858b] hover:text-[#a1a1a6]'
                  }`}
                >
                  {m === 'beginner' ? 'Beginner' : 'Expert'}
                </button>
              ))}
            </div>
          </div>
        )}

        {!isCollapsed && (
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* 1. Architecture & Layer Topology */}
            <section className="bg-[#19191b] rounded-[12px] border border-white/[0.08] p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setTopologyOpen(!topologyOpen)}
                  className="flex items-center gap-2 text-[13px] font-medium text-[#ededed] hover:text-white transition-colors duration-150 ease-instrument"
                >
                  <Sliders className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <span>Topology</span>
                  {topologyOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => removeHiddenLayer(topology.length - 2)}
                    disabled={topology.length <= 3}
                    title={topology.length <= 3 ? 'Minimum 1 hidden layer required' : 'Remove hidden layer'}
                    className="h-6 px-2 bg-[#232325] hover:bg-[#2b2b2e] disabled:opacity-35 disabled:cursor-not-allowed border border-white/[0.08] text-[#a1a1a6] hover:text-[#ededed] rounded-[6px] text-[12px] flex items-center gap-1 transition-colors duration-150 ease-instrument"
                  >
                    <Minus className="w-3 h-3" strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={addHiddenLayer}
                    disabled={topology.length >= 8}
                    title={topology.length >= 8 ? 'Maximum 6 hidden layers reached' : 'Add hidden layer'}
                    className="h-6 px-2 bg-[#232325] hover:bg-[#2b2b2e] disabled:opacity-35 disabled:cursor-not-allowed border border-white/[0.08] text-[#ededed] rounded-[6px] text-[12px] flex items-center gap-1 transition-colors duration-150 ease-instrument"
                  >
                    <Plus className="w-3 h-3" strokeWidth={1.5} />
                    <span>Layer</span>
                  </button>
                </div>
              </div>

              {topologyOpen && (
                <>
                  {/* Topology Summary Chain */}
                  <div className="bg-[#141415] p-2 rounded-[8px] border border-white/[0.06] flex items-center flex-wrap gap-1.5">
                    {topology.map((count, idx) => {
                      const isInput = idx === 0;
                      const isOutput = idx === topology.length - 1;
                      const label = isInput ? 'In' : isOutput ? 'Out' : `H${idx}`;

                      return (
                        <React.Fragment key={idx}>
                          <div
                            className="flex items-center gap-1 px-2 py-0.5 rounded-[6px] border border-white/[0.08] bg-[#19191b] text-[12px] font-mono tabular-nums text-[#ededed]"
                            title={`${label} layer: ${count} neurons`}
                          >
                            <span className="text-[#85858b]">{label}</span>
                            <span>{count}</span>
                          </div>
                          {idx < topology.length - 1 && (
                            <span className="text-[#85858b] text-[11px]">→</span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Per-layer Neuron Count Sliders */}
                  <div className="space-y-1">
                    {topology.map((count, layerIdx) => {
                      const isInput = layerIdx === 0;
                      const isOutput = layerIdx === topology.length - 1;
                      const title = isInput
                        ? 'Input'
                        : isOutput
                        ? 'Output'
                        : `Hidden ${layerIdx}`;

                      return (
                        <div
                          key={layerIdx}
                          className="h-8 flex items-center justify-between gap-2 text-[12px]"
                        >
                          <span className="w-16 text-[#a1a1a6] truncate">{title}</span>

                          <div className="flex items-center gap-1.5 flex-1">
                            <button
                              onClick={() => setLayerNeuronCount(layerIdx, Math.max(1, count - 1))}
                              disabled={count <= 1}
                              className="w-5 h-5 flex items-center justify-center bg-[#232325] hover:bg-[#2b2b2e] disabled:opacity-35 rounded-[4px] text-[#a1a1a6] hover:text-[#ededed] border border-white/[0.08] transition-colors duration-150"
                              title="Remove 1 neuron"
                            >
                              <Minus className="w-3 h-3" strokeWidth={1.5} />
                            </button>

                            <input
                              type="range"
                              min="1"
                              max="32"
                              value={count}
                              onChange={(e) =>
                                setLayerNeuronCount(layerIdx, parseInt(e.target.value, 10))
                              }
                              className="w-full cursor-pointer"
                            />

                            <button
                              onClick={() => setLayerNeuronCount(layerIdx, Math.min(32, count + 1))}
                              disabled={count >= 32}
                              className="w-5 h-5 flex items-center justify-center bg-[#232325] hover:bg-[#2b2b2e] disabled:opacity-35 rounded-[4px] text-[#a1a1a6] hover:text-[#ededed] border border-white/[0.08] transition-colors duration-150"
                              title="Add 1 neuron"
                            >
                              <Plus className="w-3 h-3" strokeWidth={1.5} />
                            </button>

                            <span className="w-7 text-right font-mono tabular-nums text-[#ededed]">
                              {count}
                            </span>
                          </div>

                          {!isInput && !isOutput && topology.length > 3 && (
                            <button
                              onClick={() => removeHiddenLayer(layerIdx)}
                              title="Delete hidden layer"
                              className="w-5 h-5 flex items-center justify-center text-[#85858b] hover:text-[#e5484d] rounded-[4px] hover:bg-[#232325] transition-colors duration-150"
                            >
                              <Minus className="w-3 h-3" strokeWidth={1.5} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Architecture Meta Footer */}
                  <div className="flex items-center justify-between text-[12px] text-[#85858b] pt-2 border-t border-white/[0.08] font-mono tabular-nums">
                    <span>{topology.length} layers</span>
                    <span>{topology.reduce((a, b) => a + b, 0)} nodes</span>
                    <span className="text-[#ededed]">{totalParameters.toLocaleString()} params</span>
                  </div>
                </>
              )}
            </section>

            {/* 2. Training & Execution Settings */}
            <section className="bg-[#19191b] rounded-[12px] border border-white/[0.08] p-3 space-y-3">
              <button
                onClick={() => setKernelOpen(!kernelOpen)}
                className="w-full flex items-center justify-between text-[13px] font-medium text-[#ededed] hover:text-white transition-colors duration-150 ease-instrument"
              >
                <span className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <span>Execution</span>
                </span>
                {kernelOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                )}
              </button>

              {kernelOpen && (
                <div className="space-y-3">
                  {/* Learning Rate */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#a1a1a6]">Learning rate</span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        {learningRate.toFixed(4)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.0001"
                      max="1.0"
                      step="0.0005"
                      value={learningRate}
                      onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  {/* Simulation Speed */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#a1a1a6]">Speed</span>
                      <span className="font-mono tabular-nums text-[#ededed]">{trainingSpeed}x</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 bg-[#141415] p-0.5 rounded-[8px] border border-white/[0.06]">
                      {[1, 2, 5, 10].map((speed) => (
                        <button
                          key={speed}
                          onClick={() => setTrainingSpeed(speed)}
                          className={`h-7 rounded-[6px] text-[12px] font-mono tabular-nums transition-colors duration-150 ease-instrument ${
                            trainingSpeed === speed
                              ? 'bg-[#232325] text-[#ededed] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                              : 'text-[#85858b] hover:text-[#ededed]'
                          }`}
                        >
                          {speed}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Activation Dropdown */}
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#a1a1a6]">Activation</span>
                    <select
                      value={hiddenActivation}
                      onChange={(e) => setHiddenActivation(e.target.value as ActivationType)}
                      className="h-7 bg-[#232325] border border-white/[0.08] text-[#ededed] px-2 rounded-[6px] text-[12px] outline-none cursor-pointer hover:border-white/[0.16]"
                    >
                      <option value="relu" className="bg-[#19191b]">ReLU</option>
                      <option value="leaky_relu" className="bg-[#19191b]">Leaky ReLU</option>
                      <option value="sigmoid" className="bg-[#19191b]">Sigmoid</option>
                      <option value="tanh" className="bg-[#19191b]">Tanh</option>
                      <option value="linear" className="bg-[#19191b]">Linear</option>
                    </select>
                  </div>

                  {/* Dropout Rate */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#a1a1a6]">Dropout rate</span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        {(dropoutRate * 100).toFixed(0)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.5"
                      step="0.05"
                      value={dropoutRate}
                      onChange={(e) => setDropoutRate(parseFloat(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  {/* Optimizer Type */}
                  <div className="space-y-1.5">
                    <span className="text-[12px] text-[#a1a1a6] block">Optimizer</span>
                    <div className="grid grid-cols-3 gap-1 bg-[#141415] p-0.5 rounded-[8px] border border-white/[0.06]">
                      {(['momentum', 'sgd', 'adam'] as OptimizerType[]).map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setOptimizer(opt)}
                          title={
                            opt === 'adam'
                              ? 'Adaptive Moment Estimation — per-parameter adaptive LR with bias-corrected moments'
                              : ''
                          }
                          className={`h-7 rounded-[6px] text-[12px] font-medium transition-colors duration-150 ease-instrument ${
                            optimizer === opt
                              ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                              : 'text-[#85858b] hover:text-[#ededed]'
                          }`}
                        >
                          {optimizerLabels[opt]}
                        </button>
                      ))}
                    </div>
                    {optimizer === 'adam' && (
                      <div className="text-[11px] font-mono tabular-nums text-[#85858b] bg-[#141415] px-2.5 py-1.5 rounded-[6px] border border-white/[0.06]">
                        β1 0.9 · β2 0.999 · ε 1e-8 · t={engine.adamT}
                      </div>
                    )}
                  </div>

                  {/* Batch Size */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span
                        className="text-[#a1a1a6]"
                        title="1 = online SGD. 8, 16, or 32 = mini-batch gradient descent."
                      >
                        Batch size
                      </span>
                      <span className="font-mono tabular-nums text-[#ededed]">{batchSize}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1 bg-[#141415] p-0.5 rounded-[8px] border border-white/[0.06]">
                      {[1, 8, 16, 32].map((size) => (
                        <button
                          key={size}
                          onClick={() => setBatchSize(size)}
                          className={`h-7 rounded-[6px] text-[12px] font-mono tabular-nums transition-colors duration-150 ease-instrument ${
                            batchSize === size
                              ? 'bg-[#232325] text-[#ededed] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                              : 'text-[#85858b] hover:text-[#ededed]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    {batchSize > 1 && (
                      <p className="text-[11px] text-[#85858b]">
                        Gradients averaged over {batchSize} samples per step
                      </p>
                    )}
                  </div>

                  {/* Auto-pause Toggle */}
                  <label className="h-8 flex items-center justify-between cursor-pointer pt-2 border-t border-white/[0.08] text-[12px]">
                    <span className="text-[#a1a1a6]">Auto-pause on convergence</span>
                    <input
                      type="checkbox"
                      checked={autoPauseOnConvergence}
                      onChange={(e) => setAutoPauseOnConvergence(e.target.checked)}
                      className="w-4 h-4 rounded-[4px] bg-[#141415] cursor-pointer"
                    />
                  </label>

                  {/* Regenerate Data */}
                  <button
                    onClick={regenerateData}
                    title="Regenerate dataset samples while preserving current weights"
                    className="w-full h-8 px-3 bg-[#232325] hover:bg-[#2b2b2e] border border-white/[0.08] text-[#ededed] rounded-[8px] text-[12px] font-medium flex items-center justify-center gap-2 transition-colors duration-150 ease-instrument active:scale-[0.98]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                    <span>Regenerate data</span>
                  </button>
                </div>
              )}
            </section>

            {/* 3. Visualizer Layers */}
            <section className="bg-[#19191b] rounded-[12px] border border-white/[0.08] p-3 space-y-2.5">
              <button
                onClick={() => setVisualizerOpen(!visualizerOpen)}
                className="w-full flex items-center justify-between text-[13px] font-medium text-[#ededed] hover:text-white transition-colors duration-150 ease-instrument"
              >
                <span className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <span>Visualizer</span>
                </span>
                {visualizerOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                )}
              </button>

              {visualizerOpen && (
                <div className="space-y-1 text-[12px]">
                  <label className="h-8 flex items-center justify-between cursor-pointer">
                    <span className="text-[#a1a1a6]">Backprop gradients</span>
                    <input
                      type="checkbox"
                      checked={showBackpropGradients}
                      onChange={(e) => setShowBackpropGradients(e.target.checked)}
                      className="w-4 h-4 rounded-[4px] cursor-pointer"
                    />
                  </label>

                  <label className="h-8 flex items-center justify-between cursor-pointer">
                    <span className="text-[#a1a1a6]">Input oscilloscopes</span>
                    <input
                      type="checkbox"
                      checked={showOscilloscopes}
                      onChange={(e) => setShowOscilloscopes(e.target.checked)}
                      className="w-4 h-4 rounded-[4px] cursor-pointer"
                    />
                  </label>

                  <label className="h-8 flex items-center justify-between cursor-pointer">
                    <span className="text-[#a1a1a6]">Signal particles</span>
                    <input
                      type="checkbox"
                      checked={showParticles}
                      onChange={(e) => setShowParticles(e.target.checked)}
                      className="w-4 h-4 rounded-[4px] cursor-pointer"
                    />
                  </label>

                  <div className="pt-2.5 mt-1 border-t border-white/[0.08] space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[#a1a1a6]">Hide weights below</span>
                      <span className="font-mono tabular-nums text-[#ededed]">
                        |w| &lt; {minWeightThreshold.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.00"
                      max="0.50"
                      step="0.01"
                      value={minWeightThreshold}
                      onChange={(e) => setMinWeightThreshold(parseFloat(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* 4. Scenario Briefing */}
            <section className="bg-[#19191b] rounded-[12px] border border-white/[0.08] p-3 space-y-2.5">
              <button
                onClick={() => setBriefingOpen(!briefingOpen)}
                className="w-full flex items-center justify-between text-[13px] font-medium text-[#ededed] hover:text-white transition-colors duration-150 ease-instrument"
              >
                <span className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <span>Scenario notes</span>
                </span>
                {briefingOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                )}
              </button>

              {briefingOpen && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[13px] text-[#ededed]">
                      {currentPreset.title}
                    </span>
                    <span className="text-[11px] font-mono text-[#85858b] shrink-0">
                      {currentPreset.badge}
                    </span>
                  </div>

                  <p className="text-[12px] text-[#a1a1a6] leading-relaxed">
                    {formatScenarioBriefing(currentPreset, topology, engine.layers)}
                  </p>

                  <div className="pt-2.5 border-t border-white/[0.08] space-y-1.5">
                    <span className="text-[12px] font-medium text-[#ededed] block">
                      Experiments to try
                    </span>
                    <ul className="text-[12px] text-[#a1a1a6] space-y-1.5 leading-snug">
                      {currentPreset.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#85858b] font-mono text-[11px] mt-0.5">
                            {idx + 1}.
                          </span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </aside>
    </>
  );
}
