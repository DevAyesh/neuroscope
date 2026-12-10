'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { PRESET_SCENARIOS, ActivationType, OptimizerType } from '@/lib/nn-engine';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Shuffle,
  Share2,
  Check,
  Flame,
  Activity,
  ChevronDown,
  Volume2,
  VolumeX,
  GraduationCap,
  BookOpen,
  Undo2,
  MoreHorizontal,
  Download,
  Upload,
  HelpCircle,
} from 'lucide-react';

export default function TopControlBar() {
  const {
    currentPresetId,
    isPlaying,
    learningRate,
    hiddenActivation,
    optimizer,
    deadNeurons,
    killedNeuronsHistory,
    undoLastKill,
    togglePlay,
    stepOnce,
    resetWeights,
    perturbWeights,
    reviveDyingNeurons,
    selectPreset,
    setLearningRate,
    setHiddenActivation,
    setOptimizer,
    getShareableUrl,
    addLog,
    startTour,
    isTourOpen,
    openLearningGuide,
    isAudioMuted,
    toggleAudio,
    exportCheckpoint,
    importCheckpoint,
  } = useNetworkStore();

  const [copied, setCopied] = useState(false);
  const [presetDropdownOpen, setPresetDropdownOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close more dropdown on outside click or Escape key
  useEffect(() => {
    if (!moreOpen) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (!(e.target as Element).closest('#more-dropdown')) setMoreOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    window.addEventListener('keydown', keyHandler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
      window.removeEventListener('keydown', keyHandler);
    };
  }, [moreOpen]);

  // Close preset dropdown on outside click or Escape key
  useEffect(() => {
    if (!presetDropdownOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPresetDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPresetDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [presetDropdownOpen]);

  // Global Keyboard shortcuts: Space = Play/Pause, S = Step, R = Reset, J = Jitter, U = Undo kill
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        stepOnce();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetWeights();
      } else if (e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        perturbWeights();
      } else if (e.key === 'u' || e.key === 'U') {
        e.preventDefault();
        undoLastKill();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, stepOnce, resetWeights, perturbWeights, undoLastKill]);

  const handleShare = () => {
    const url = getShareableUrl();
    if (typeof window !== 'undefined' && window.history) {
      window.history.replaceState(null, '', url);
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopied(true);
      addLog('info', 'Configuration URL copied to clipboard and address bar.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenWelcome = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('neuroscope:open-welcome'));
    }
  };

  const currentPreset = PRESET_SCENARIOS.find((p) => p.id === currentPresetId) || PRESET_SCENARIOS[0];

  const optimizerLabels: Record<OptimizerType, string> = {
    sgd: 'SGD',
    momentum: 'Momentum',
    adam: 'Adam',
  };

  return (
    <header className="h-12 bg-[#19191b] border-b border-white/[0.08] flex items-center justify-between px-3 sm:px-4 z-40 relative select-none w-full shrink-0">
      {/* Left: Brand, Scenario Selector & Learning Navigation */}
      <div className="flex items-center gap-2 shrink-0 min-w-0">
        {/* Flat Wordmark + Instrument Glyph */}
        <div className="flex items-center gap-2 shrink-0 pr-1">
          <div className="w-7 h-7 rounded-[6px] bg-[#232325] border border-white/[0.08] flex items-center justify-center">
            <Activity className="w-4 h-4 text-[#e5a00d]" strokeWidth={1.5} />
          </div>
          <span className="font-sans font-semibold text-[15px] leading-none text-[#ededed]">
            NeuroScope
          </span>
        </div>

        <div className="h-4 w-px bg-white/[0.08] hidden md:block" />

        {/* Scenario Preset Selector */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setPresetDropdownOpen(!presetDropdownOpen)}
            aria-haspopup="listbox"
            aria-expanded={presetDropdownOpen}
            className={`h-8 flex items-center gap-2 px-3 rounded-[8px] border text-[13px] font-medium transition-colors duration-150 ease-instrument ${
              presetDropdownOpen
                ? 'bg-[#2b2b2e] border-white/[0.16] text-[#ededed]'
                : 'bg-[#232325] hover:bg-[#2b2b2e] border-white/[0.08] text-[#ededed]'
            }`}
          >
            <span className="truncate max-w-[110px] sm:max-w-[160px] xl:max-w-[210px]">
              {currentPreset.title}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#85858b] shrink-0 transition-transform duration-150 ease-instrument ${
                presetDropdownOpen ? 'rotate-180 text-[#ededed]' : ''
              }`}
              strokeWidth={1.5}
            />
          </button>

          {presetDropdownOpen && (
            <div
              role="listbox"
              aria-label="Training scenarios"
              className="absolute left-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] bg-[#19191b] border border-white/[0.12] rounded-[12px] shadow-[0_16px_40px_rgba(0,0,0,0.55)] p-2 z-50 max-h-[calc(100vh-5rem)] overflow-y-auto"
            >
              <div className="px-2 py-1.5 mb-1 flex items-center justify-between border-b border-white/[0.08]">
                <span className="text-[12px] font-medium text-[#a1a1a6]">Scenarios</span>
                <kbd className="keycap">Esc</kbd>
              </div>
              <div className="space-y-1">
                {PRESET_SCENARIOS.map((preset) => {
                  const isSelected = currentPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        selectPreset(preset.id);
                        setPresetDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-[8px] transition-colors duration-150 ease-instrument flex flex-col gap-0.5 border ${
                        isSelected
                          ? 'bg-[#232325] border-white/[0.12] text-[#ededed]'
                          : 'border-transparent hover:bg-[#232325]/60 text-[#a1a1a6] hover:text-[#ededed]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-4 h-4 flex items-center justify-center shrink-0">
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-[#e5a00d]" strokeWidth={1.75} />
                            )}
                          </span>
                          <span className="font-medium text-[13px] truncate">{preset.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-[#85858b] shrink-0">
                          {preset.topology.join('·')}
                        </span>
                      </div>
                      <span className="text-[12px] text-[#85858b] truncate pl-6">
                        {preset.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Lesson & Guide Links */}
        <button
          onClick={() => startTour()}
          title="Start 5-step guided lesson"
          className={`h-8 flex items-center gap-2 px-2.5 rounded-[8px] text-[13px] font-medium border transition-colors duration-150 ease-instrument ${
            isTourOpen
              ? 'bg-[#232325] text-[#ededed] border-white/[0.12]'
              : 'border-transparent text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325]'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-[#85858b] shrink-0" strokeWidth={1.5} />
          <span className="hidden md:inline">Lesson</span>
        </button>

        <button
          onClick={openLearningGuide}
          title="Open learning guide"
          aria-label="Open learning guide"
          className="h-8 flex items-center gap-2 px-2.5 rounded-[8px] text-[13px] font-medium border border-transparent text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-instrument"
        >
          <BookOpen className="w-4 h-4 text-[#85858b] shrink-0" strokeWidth={1.5} />
          <span className="hidden md:inline">Guide</span>
        </button>
      </div>

      {/* Center: Playback & Intervention Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={togglePlay}
          title={isPlaying ? 'Pause simulation (Space)' : 'Start training (Space)'}
          className={`h-8 flex items-center gap-2 px-3 rounded-[8px] text-[13px] font-medium transition-colors duration-150 ease-instrument active:scale-[0.98] ${
            isPlaying
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14] hover:bg-[#2b2b2e] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
              : 'bg-[#ededed] text-[#141415] border border-transparent hover:bg-white'
          }`}
        >
          {isPlaying ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#e5a00d] shrink-0" />
              <Pause className="w-3.5 h-3.5 text-[#ededed]" strokeWidth={1.75} />
              <span className="hidden sm:inline">Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} />
              <span className="hidden sm:inline">Train</span>
            </>
          )}
        </button>

        <button
          onClick={stepOnce}
          title="Step forward 1 epoch (S)"
          className="h-8 px-2.5 bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border border-white/[0.08] rounded-[8px] text-[13px] font-medium flex items-center gap-2 transition-colors duration-150 ease-instrument active:scale-[0.98]"
        >
          <SkipForward className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
          <span className="hidden lg:inline">Step</span>
          <kbd className="keycap hidden lg:inline-flex">S</kbd>
        </button>

        <button
          onClick={resetWeights}
          title="Reset weights and biases (R)"
          className="h-8 px-2.5 bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border border-white/[0.08] rounded-[8px] text-[13px] font-medium flex items-center gap-2 transition-colors duration-150 ease-instrument active:scale-[0.98]"
        >
          <RotateCcw className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
          <span className="hidden lg:inline">Reset</span>
          <kbd className="keycap hidden lg:inline-flex">R</kbd>
        </button>

        <button
          onClick={perturbWeights}
          title="Perturb weights with noise (J)"
          className="h-8 px-2.5 bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border border-white/[0.08] rounded-[8px] text-[13px] font-medium flex items-center gap-2 transition-colors duration-150 ease-instrument active:scale-[0.98]"
        >
          <Shuffle className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
          <span className="hidden 2xl:inline">Jitter</span>
          <kbd className="keycap hidden 2xl:inline-flex">J</kbd>
        </button>

        {killedNeuronsHistory.length > 0 && (
          <button
            onClick={undoLastKill}
            title="Restore last severed neuron (U)"
            className="h-8 flex items-center gap-1.5 px-2.5 bg-[#232325] hover:bg-[#2b2b2e] border border-[#e5a00d]/40 text-[#e5a00d] rounded-[8px] text-[13px] font-medium transition-colors duration-150 ease-instrument"
          >
            <Undo2 className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Undo kill</span>
          </button>
        )}

        {deadNeurons > 0 && (
          <button
            onClick={reviveDyingNeurons}
            title={`Revive ${deadNeurons} dead neurons with Leaky ReLU`}
            className="h-8 flex items-center gap-1.5 px-2.5 bg-[#e5484d]/15 hover:bg-[#e5484d]/25 border border-[#e5484d]/40 text-[#e5484d] rounded-[8px] text-[13px] font-medium transition-colors duration-150 ease-instrument"
          >
            <Flame className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline font-mono tabular-nums">Revive ({deadNeurons})</span>
          </button>
        )}
      </div>

      {/* Right: Quick Hyperparameters, Audio, Help & More */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Learning Rate Slider (2xl screens; also in sidebar) */}
        <div className="hidden 2xl:flex items-center gap-2 h-8 bg-[#232325] px-2.5 rounded-[8px] border border-white/[0.08]">
          <span className="text-[12px] text-[#85858b]">LR</span>
          <input
            type="range"
            min="0.0001"
            max="1.0"
            step="0.0005"
            value={learningRate}
            onChange={(e) => setLearningRate(parseFloat(e.target.value))}
            className="w-16 cursor-pointer"
          />
          <span className="text-[12px] font-mono tabular-nums text-[#ededed] w-12 text-right">
            {learningRate.toFixed(4)}
          </span>
        </div>

        {/* Activation Selector */}
        <div className="h-8 flex items-center gap-1.5 bg-[#232325] px-2.5 rounded-[8px] border border-white/[0.08] shrink-0">
          <span className="text-[12px] text-[#85858b] hidden sm:inline">Activation</span>
          <select
            value={hiddenActivation}
            onChange={(e) => setHiddenActivation(e.target.value as ActivationType)}
            aria-label="Hidden activation function"
            className="bg-transparent text-[#ededed] text-[13px] font-medium outline-none cursor-pointer"
          >
            <option value="relu" className="bg-[#19191b] text-[#ededed]">ReLU</option>
            <option value="leaky_relu" className="bg-[#19191b] text-[#ededed]">Leaky ReLU</option>
            <option value="sigmoid" className="bg-[#19191b] text-[#ededed]">Sigmoid</option>
            <option value="tanh" className="bg-[#19191b] text-[#ededed]">Tanh</option>
            <option value="linear" className="bg-[#19191b] text-[#ededed]">Linear</option>
          </select>
        </div>

        {/* Optimizer Segmented Toggle (2xl screens) */}
        <div className="hidden 2xl:flex items-center gap-0.5 h-8 bg-[#141415] p-0.5 rounded-[8px] border border-white/[0.08] shrink-0">
          {(['sgd', 'momentum', 'adam'] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setOptimizer(opt)}
              title={
                opt === 'adam'
                  ? 'Adaptive Moment Estimation — per-parameter adaptive learning rate with bias-corrected moments'
                  : opt === 'momentum'
                  ? 'Polyak Momentum — velocity accumulation smooths gradient trajectory'
                  : 'Standard SGD — direct gradient step'
              }
              className={`h-7 px-2 rounded-[6px] text-[12px] font-medium transition-colors duration-150 ease-instrument ${
                optimizer === opt
                  ? 'bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-[#85858b] hover:text-[#ededed]'
              }`}
            >
              {optimizerLabels[opt]}
            </button>
          ))}
        </div>

        {/* Audio Sonification Toggle */}
        <button
          onClick={toggleAudio}
          title={isAudioMuted ? 'Unmute acoustic synthesizer' : 'Mute acoustic synthesizer'}
          aria-label={isAudioMuted ? 'Unmute acoustic synthesizer' : 'Mute acoustic synthesizer'}
          className={`h-8 flex items-center gap-1.5 px-2.5 rounded-[8px] text-[13px] font-medium border transition-colors duration-150 ease-instrument shrink-0 ${
            !isAudioMuted
              ? 'bg-[#232325] border-[#e5a00d]/40 text-[#ededed]'
              : 'bg-transparent border-transparent text-[#85858b] hover:text-[#ededed] hover:bg-[#232325]'
          }`}
        >
          {!isAudioMuted ? (
            <Volume2 className="w-4 h-4 text-[#e5a00d]" strokeWidth={1.5} />
          ) : (
            <VolumeX className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          )}
          <span className="hidden xl:inline">{!isAudioMuted ? 'Sound on' : 'Sound'}</span>
        </button>

        {/* Help / Welcome Guide Trigger (relocated from overlapping bottom-right circle) */}
        <button
          onClick={handleOpenWelcome}
          title="Quick overview"
          aria-label="Open quick overview"
          className="h-8 w-8 flex items-center justify-center rounded-[8px] text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-instrument shrink-0"
        >
          <HelpCircle className="w-4 h-4" strokeWidth={1.5} />
        </button>

        {/* More Actions Dropdown (Export, Import, Share) */}
        <div id="more-dropdown" className="relative shrink-0">
          <button
            onClick={() => setMoreOpen((o) => !o)}
            aria-haspopup="true"
            aria-expanded={moreOpen}
            title="Export, import, or share configuration"
            className={`h-8 flex items-center gap-1.5 px-2.5 rounded-[8px] text-[13px] font-medium border transition-colors duration-150 ease-instrument ${
              moreOpen
                ? 'bg-[#2b2b2e] border-white/[0.16] text-[#ededed]'
                : 'bg-[#232325] border-white/[0.08] hover:bg-[#2b2b2e] text-[#ededed]'
            }`}
          >
            <MoreHorizontal className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span className="hidden sm:inline">More</span>
          </button>

          {moreOpen && (
            <div className="absolute right-0 top-full mt-2 z-50 bg-[#19191b] border border-white/[0.12] rounded-[12px] shadow-[0_16px_40px_rgba(0,0,0,0.55)] min-w-[184px] flex flex-col p-1.5 text-[13px]">
              <button
                onClick={() => {
                  exportCheckpoint();
                  setMoreOpen(false);
                }}
                className="h-8 px-2.5 text-left text-[#ededed] hover:bg-[#232325] rounded-[8px] flex items-center gap-2.5 transition-colors duration-150 ease-instrument"
              >
                <Download className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                <span>Export checkpoint</span>
              </button>

              <label
                className="h-8 px-2.5 text-left text-[#ededed] hover:bg-[#232325] rounded-[8px] flex items-center gap-2.5 cursor-pointer transition-colors duration-150 ease-instrument"
              >
                <Upload className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                <span>Import checkpoint</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => importCheckpoint(ev.target?.result as string);
                    reader.readAsText(file);
                    e.target.value = '';
                    setMoreOpen(false);
                  }}
                />
              </label>

              <div className="my-1 border-t border-white/[0.08]" />

              <button
                onClick={() => {
                  handleShare();
                  setMoreOpen(false);
                }}
                className="h-8 px-2.5 text-left text-[#ededed] hover:bg-[#232325] rounded-[8px] flex items-center gap-2.5 transition-colors duration-150 ease-instrument"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
                ) : (
                  <Share2 className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                )}
                <span>{copied ? 'Link copied' : 'Copy share link'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
