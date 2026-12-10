'use client';

import React, { useEffect, useState } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Zap,
  Power,
  RotateCcw,
  Check,
} from 'lucide-react';

interface StepInfo {
  stepNumber: number;
  badge: string;
  title: string;
  subtitle: string;
  mathFormula: string;
  plainEnglishExplanation: string;
}

const TOUR_STEPS: StepInfo[] = [
  {
    stepNumber: 1,
    badge: 'Step 1 of 5 · Sensory digitization',
    title: 'Input oscilloscopes',
    subtitle: 'Continuous wave sampling into discrete numerical vectors',
    mathFormula: 'xᵢ(t) = sin(ωᵢt + φ)  →  x = [x₀, x₁, ..., xₙ₋₁]ᵀ ∈ [-1.0, 1.0]',
    plainEnglishExplanation:
      'Input oscilloscopes sample analog waveforms and quantize them into normalized vectors between -1.0 and +1.0. These floating-point values feed directly into Layer 0.',
  },
  {
    stepNumber: 2,
    badge: 'Step 2 of 5 · Synapse dynamics',
    title: 'Synapses & weight matrix',
    subtitle: 'Excitatory and inhibitory signal propagation',
    mathFormula: 'zⱼ = ∑ (wᵢⱼ · xᵢ) + bⱼ',
    plainEnglishExplanation:
      'Synapse lines scale signals: amber marks positive excitation, while red marks negative inhibition. Each neuron computes the dot product of incoming activations and weights plus its bias.',
  },
  {
    stepNumber: 3,
    badge: 'Step 3 of 5 · Non-linearity',
    title: 'Hidden neurons & activation',
    subtitle: 'Activation functions and manifold bending',
    mathFormula: 'aⱼ = σ(zⱼ) = 1 / (1 + e⁻ᶻʲ)   or   ReLU(zⱼ) = max(0, zⱼ)',
    plainEnglishExplanation:
      'Non-linear activation functions stop stacked layers from collapsing into a single linear transform. The local tangent slope f′(z) controls how much gradient passes backward during training.',
  },
  {
    stepNumber: 4,
    badge: 'Step 4 of 5 · Error correction',
    title: 'Backpropagation & gradient descent',
    subtitle: 'Chain-rule sensitivity and weight updates',
    mathFormula: 'δⱼ = (∂L/∂aⱼ) · σ′(zⱼ),   wᵢⱼ ← wᵢⱼ - η · (∂L/∂wᵢⱼ)',
    plainEnglishExplanation:
      'Backpropagation applies the chain rule from the output loss back through every layer. Each weight shifts in proportion to its gradient sensitivity δ to lower prediction error.',
  },
  {
    stepNumber: 5,
    badge: 'Step 5 of 5 · Fault tolerance',
    title: 'Neuron ablation & recovery',
    subtitle: 'Distributed representation and self-healing dynamics',
    mathFormula: 'a_killed = 0,  w_{*j} = 0  →  L_spike  →  L_recovered → min',
    plainEnglishExplanation:
      'Sever neuron L1-N0 to simulate hardware ablation. Because learned representations are distributed across parallel synapses, surviving paths re-optimize to recover accuracy.',
  },
];

const TOUR_QUIZ = [
  {
    question: 'What do the oscilloscope waveforms on the left represent?',
    options: [
      'Loss over time',
      'Continuous analog input signals sampled into normalized floats',
      'Gradient magnitudes flowing backward',
      'Dropout masks applied during training',
    ],
    correctIdx: 1,
    explanation: 'Each oscilloscope plots xᵢ(t) = sin(ωt + φ), quantized into a normalized float in [-1, 1] for the input layer.',
  },
  {
    question: 'A thick amber spline means the synapse weight is:',
    options: [
      'Zero — the connection is inactive',
      'Large and positive — it amplifies the signal',
      'Large and negative — it inverts the signal',
      'Dead — the neuron is in ReLU necrosis',
    ],
    correctIdx: 1,
    explanation: 'Amber indicates w > 0 (excitatory) and red indicates w < 0 (inhibitory). Line width scales with |w|.',
  },
  {
    question: 'Why cannot a purely linear network classify XOR?',
    options: [
      'Linear networks have too few parameters',
      'Linear networks can only form straight-line decision boundaries',
      'XOR requires convolutional layers',
      'Linear networks always overfit immediately',
    ],
    correctIdx: 1,
    explanation: 'Stacking linear layers collapses to a single affine transform W′x + b′. Non-linear activations fold space to separate XOR.',
  },
  {
    question: "In δⱼ = (Σₖ δₖ · wⱼₖ) · f'(zⱼ), what does f'(zⱼ) represent?",
    options: [
      'The learning rate scaling factor',
      'The instantaneous slope of the activation function at zⱼ',
      'The loss function gradient at the output layer',
      'The mean activation across the layer',
    ],
    correctIdx: 1,
    explanation: "f'(zⱼ) is the activation derivative at the pre-activation. When ReLU dies, f'(zⱼ) = 0, blocking weight updates.",
  },
  {
    question: 'After severing a neuron, the network recovers because:',
    options: [
      'Dead neurons are automatically replaced by newly generated ones',
      'Information is distributed across all synapses — surviving paths re-optimize',
      'The loss function is recalculated from scratch after ablation',
      'Momentum resets all velocity buffers to zero to restart learning',
    ],
    correctIdx: 1,
    explanation: 'Representations are distributed across parallel pathways, so gradient descent compensates through surviving synapses.',
  },
];

export default function GuidedTour() {
  const {
    isTourOpen,
    tourStep,
    spotlightTarget,
    secondarySpotlightTarget,
    nextTourStep,
    prevTourStep,
    closeTour,
    setTourStep,
    triggerBackpropPulse,
    toggleNeuronDisabled,
    engine,
    tourQuizAnswered,
    tourQuizCorrect,
    tourQuizSelectedIdx,
    answerTourQuiz,
    resetTourQuiz,
  } = useNetworkStore();

  const [hasKilledNeuron, setHasKilledNeuron] = useState(false);

  useEffect(() => {
    if (!isTourOpen) return;
    const checkDisabled = () => {
      const anyDisabled = engine.layers.some((l) => l.neurons.some((n) => n.disabled));
      setHasKilledNeuron(anyDisabled);
    };
    checkDisabled();
    const interval = setInterval(checkDisabled, 250);
    return () => clearInterval(interval);
  }, [isTourOpen, engine]);

  useEffect(() => {
    if (!isTourOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeTour();
      } else if (e.key === 'ArrowRight') {
        if (tourQuizAnswered && tourQuizCorrect) {
          nextTourStep();
        }
      } else if (e.key === 'ArrowLeft') {
        prevTourStep();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTourOpen, closeTour, nextTourStep, prevTourStep, tourQuizAnswered, tourQuizCorrect]);

  if (!isTourOpen) return null;

  const currentStep = TOUR_STEPS[tourStep] || TOUR_STEPS[0];
  const isFirstStep = tourStep === 0;
  const isLastStep = tourStep === TOUR_STEPS.length - 1;

  const targetX = spotlightTarget?.x ?? (typeof window !== 'undefined' ? window.innerWidth * 0.25 : 200);
  const targetY = spotlightTarget?.y ?? (typeof window !== 'undefined' ? window.innerHeight * 0.35 : 200);
  const targetWidth = Math.max(90, spotlightTarget?.width ?? 180);
  const targetHeight = Math.max(90, spotlightTarget?.height ?? 180);

  const hasSecondary = secondarySpotlightTarget !== null && secondarySpotlightTarget !== undefined;
  const secX = secondarySpotlightTarget?.x ?? 0;
  const secY = secondarySpotlightTarget?.y ?? 0;
  const secWidth = secondarySpotlightTarget?.width ?? 0;
  const secHeight = secondarySpotlightTarget?.height ?? 0;

  let cardPositionClass = 'top-16 right-4 sm:right-6 max-w-lg';
  if (tourStep === 2) {
    cardPositionClass = 'top-16 left-4 sm:left-8 max-w-sm sm:max-w-md';
  } else if (tourStep === 3) {
    cardPositionClass = 'bottom-6 left-1/2 -translate-x-1/2 max-w-xl';
  }

  return (
    <aside
      aria-label="Interactive guided lesson"
      className="fixed inset-0 z-50 overflow-hidden pointer-events-none select-none"
    >
      {/* Fullscreen SVG Dimming Mask with Cutout Spotlight */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <mask id="tour-spotlight-cutout">
            <rect width="100%" height="100%" fill="white" />
            <rect
              x={targetX - 8}
              y={targetY - 8}
              width={targetWidth + 16}
              height={targetHeight + 16}
              rx={8}
              fill="black"
            />
            {hasSecondary && (
              <rect
                x={secX - 6}
                y={secY - 6}
                width={secWidth + 12}
                height={secHeight + 12}
                rx={8}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.65)"
          mask="url(#tour-spotlight-cutout)"
        />
      </svg>

      {/* Primary Cutout Spotlight Border */}
      <div
        style={{
          left: `${targetX - 8}px`,
          top: `${targetY - 8}px`,
          width: `${targetWidth + 16}px`,
          height: `${targetHeight + 16}px`,
        }}
        onClick={
          tourStep === 4
            ? () => toggleNeuronDisabled(1, 0)
            : tourStep === 3
            ? () => triggerBackpropPulse()
            : undefined
        }
        title={
          tourStep === 4
            ? hasKilledNeuron
              ? 'Click to restore neuron L1-N0'
              : 'Click to sever neuron L1-N0'
            : tourStep === 3
            ? 'Click to trigger backpropagation pulse'
            : undefined
        }
        className={`absolute rounded-[8px] border border-white/30 ${
          tourStep === 4 || tourStep === 3
            ? 'pointer-events-auto cursor-pointer'
            : 'pointer-events-none'
        }`}
      />

      {/* Secondary Cutout Spotlight Border */}
      {hasSecondary && (
        <div
          style={{
            left: `${secX - 6}px`,
            top: `${secY - 6}px`,
            width: `${secWidth + 12}px`,
            height: `${secHeight + 12}px`,
          }}
          className="absolute pointer-events-none rounded-[8px] border border-white/30"
        />
      )}

      {/* Guided Tour Popover Card */}
      <div
        className={`absolute ${cardPositionClass} w-[calc(100vw-32px)] sm:w-auto bg-[#19191b] border border-white/[0.12] rounded-[16px] p-5 text-[#ededed] shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col gap-3.5 pointer-events-auto max-h-[85vh] overflow-y-auto`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
          <span className="text-[12px] font-mono text-[#85858b]">
            {currentStep.badge}
          </span>

          <button
            onClick={closeTour}
            title="Exit guided lesson (Esc)"
            aria-label="Exit guided lesson"
            className="w-7 h-7 flex items-center justify-center rounded-[6px] hover:bg-[#232325] text-[#85858b] hover:text-[#ededed] transition-colors duration-150"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1">
          <h2 className="text-[16px] font-medium text-[#ededed] leading-snug">
            {currentStep.title}
          </h2>
          <p className="text-[13px] text-[#85858b]">
            {currentStep.subtitle}
          </p>
        </div>

        {/* Mathematical Formula */}
        <div className="bg-[#0f0f10] border border-white/[0.06] rounded-[8px] px-3 py-2 font-mono text-[12px] text-[#ededed] overflow-x-auto">
          <code>{currentStep.mathFormula}</code>
        </div>

        {/* Plain English Explanation */}
        <p className="text-[13px] text-[#a1a1a6] leading-relaxed">
          {currentStep.plainEnglishExplanation}
        </p>

        {/* Interactive Step Actions */}
        {tourStep === 3 && (
          <div className="bg-[#141415] border border-white/[0.08] rounded-[8px] px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[12px] text-[#a1a1a6]">Send a backward error wave</span>
            <button
              onClick={triggerBackpropPulse}
              className="h-7 px-3 rounded-[6px] bg-[#232325] hover:bg-[#2b2b2e] border border-white/[0.12] text-[#ededed] text-[12px] font-medium flex items-center gap-1.5 transition-colors duration-150"
            >
              <Zap className="w-3.5 h-3.5 text-[#e5a00d]" strokeWidth={1.5} />
              <span>Pulse</span>
            </button>
          </div>
        )}

        {tourStep === 4 && (
          <div className="bg-[#141415] border border-white/[0.08] rounded-[8px] p-3 space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#a1a1a6]">Ablation experiment</span>
              {hasKilledNeuron && (
                <span className="text-[11px] font-mono text-[#4cc38a]">
                  Severed
                </span>
              )}
            </div>

            <button
              onClick={() => toggleNeuronDisabled(1, 0)}
              className={`w-full h-8 rounded-[8px] text-[12px] font-medium flex items-center justify-center gap-2 transition-colors duration-150 border ${
                hasKilledNeuron
                  ? 'bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border-white/[0.08]'
                  : 'bg-[#e5484d]/15 hover:bg-[#e5484d]/25 text-[#e5484d] border-[#e5484d]/40'
              }`}
            >
              {hasKilledNeuron ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Restore neuron L1-N0</span>
                </>
              ) : (
                <>
                  <Power className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Sever neuron L1-N0</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Step Knowledge Check Quiz */}
        {TOUR_QUIZ[tourStep] && (
          <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#ededed]">
                Knowledge check
              </span>
              {tourQuizAnswered && (
                <span
                  className={`text-[11px] font-medium flex items-center gap-1 ${
                    tourQuizCorrect ? 'text-[#4cc38a]' : 'text-[#e5484d]'
                  }`}
                >
                  {tourQuizCorrect ? (
                    <>
                      <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Correct</span>
                    </>
                  ) : (
                    <>
                      <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Incorrect</span>
                    </>
                  )}
                </span>
              )}
            </div>

            <p className="text-[13px] text-[#ededed] leading-snug">
              {TOUR_QUIZ[tourStep].question}
            </p>

            <div className="grid grid-cols-1 gap-1.5">
              {TOUR_QUIZ[tourStep].options.map((option, idx) => {
                const isSelected = tourQuizSelectedIdx === idx;
                let btnStyle =
                  'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.16] hover:text-[#ededed]';
                if (tourQuizAnswered) {
                  if (isSelected) {
                    btnStyle = tourQuizCorrect
                      ? 'bg-[#4cc38a]/15 border-[#4cc38a]/50 text-[#ededed] font-medium'
                      : 'bg-[#e5484d]/15 border-[#e5484d]/50 text-[#ededed] font-medium';
                  } else if (tourQuizCorrect && idx === TOUR_QUIZ[tourStep].correctIdx) {
                    btnStyle = 'bg-[#19191b] border-[#4cc38a]/40 text-[#4cc38a]';
                  } else {
                    btnStyle = 'bg-[#141415] border-white/[0.04] text-[#85858b] opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={tourQuizAnswered && tourQuizCorrect}
                    onClick={() => answerTourQuiz(idx)}
                    className={`text-left px-3 py-2 rounded-[8px] border text-[12px] transition-colors duration-150 flex items-start gap-2.5 ${btnStyle}`}
                  >
                    <span className="font-mono text-[#85858b] shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="leading-snug">{option}</span>
                  </button>
                );
              })}
            </div>

            {tourQuizAnswered && (
              <div
                className={`p-2.5 rounded-[8px] text-[12px] leading-relaxed border ${
                  tourQuizCorrect
                    ? 'bg-[#4cc38a]/10 border-[#4cc38a]/30 text-[#ededed]'
                    : 'bg-[#e5484d]/10 border-[#e5484d]/30 text-[#ededed]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[#a1a1a6]">{TOUR_QUIZ[tourStep].explanation}</span>
                  {!tourQuizCorrect && (
                    <button
                      onClick={resetTourQuiz}
                      className="shrink-0 h-6 px-2 rounded-[6px] bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border border-white/[0.12] font-medium text-[11px] transition-colors duration-150"
                    >
                      Try again
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer: Progress & Step Navigation */}
        <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setTourStep(idx)}
                title={`Jump to step ${idx + 1}`}
                aria-label={`Jump to step ${idx + 1}`}
                className={`h-1.5 rounded-full transition-colors duration-150 ${
                  idx === tourStep
                    ? 'w-5 bg-[#e5a00d]'
                    : 'w-2 bg-white/[0.14] hover:bg-white/[0.28]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirstStep && (
              <button
                onClick={prevTourStep}
                className="h-8 px-3 rounded-[8px] bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border border-white/[0.08] text-[13px] font-medium flex items-center gap-1 transition-colors duration-150"
              >
                <ChevronLeft className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
                <span>Previous</span>
              </button>
            )}

            {isLastStep ? (
              <button
                disabled={!tourQuizAnswered || !tourQuizCorrect}
                onClick={closeTour}
                className={`h-8 px-3.5 rounded-[8px] text-[13px] font-medium flex items-center gap-1.5 transition-colors duration-150 ${
                  !tourQuizAnswered || !tourQuizCorrect
                    ? 'bg-[#232325] text-[#85858b] cursor-not-allowed border border-white/[0.06]'
                    : 'bg-[#ededed] hover:bg-white text-[#141415]'
                }`}
                title={
                  !tourQuizAnswered || !tourQuizCorrect
                    ? 'Answer the quiz correctly to complete'
                    : 'Complete guided lesson'
                }
              >
                <span>Complete</span>
                <Check className="w-4 h-4" strokeWidth={1.75} />
              </button>
            ) : (
              <button
                disabled={!tourQuizAnswered || !tourQuizCorrect}
                onClick={nextTourStep}
                className={`h-8 px-3.5 rounded-[8px] text-[13px] font-medium flex items-center gap-1 transition-colors duration-150 ${
                  !tourQuizAnswered || !tourQuizCorrect
                    ? 'bg-[#232325] text-[#85858b] cursor-not-allowed border border-white/[0.06]'
                    : 'bg-[#ededed] hover:bg-white text-[#141415]'
                }`}
                title={
                  !tourQuizAnswered || !tourQuizCorrect
                    ? 'Answer the quiz correctly to continue'
                    : 'Next step'
                }
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
