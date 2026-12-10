'use client';

import React, { useState, useEffect } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import {
  X,
  GraduationCap,
  Eye,
  Share2,
  ArrowRight,
  Zap,
  Layers,
  Activity,
  Calculator,
  Power,
  Sliders,
  Check,
  Copy,
  Volume2,
  Cpu,
  Compass,
  Play,
  BookOpen,
} from 'lucide-react';

export default function LearningOutcomesModal() {
  const {
    isLearningGuideOpen,
    closeLearningGuide,
    selectPreset,
    startTour,
    getShareableUrl,
    addLog,
  } = useNetworkStore();

  const [activeTab, setActiveTab] = useState<'outcomes' | 'glossary' | 'educators'>('outcomes');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isLearningGuideOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLearningGuide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLearningGuideOpen, closeLearningGuide]);

  if (!isLearningGuideOpen) return null;

  const handleShareClick = () => {
    const url = getShareableUrl();
    if (typeof window !== 'undefined' && window.history) {
      window.history.replaceState(null, '', url);
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          setCopied(true);
          addLog('info', 'Lab configuration permalink copied to clipboard.');
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          setCopied(true);
          addLog('info', 'Lab configuration permalink synced to address bar.');
          setTimeout(() => setCopied(false), 2000);
        });
    } else {
      setCopied(true);
      addLog('info', 'Lab configuration permalink synced to address bar.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const outcomes = [
    {
      num: '01',
      tag: 'Glass-box architecture',
      title: 'Demystifying the black box',
      icon: Activity,
      formula: 'z = ∑(wᵢ · xᵢ) + b  →  a = σ(z)  →  f′(z) = dσ/dz',
      body: 'NeuroScope renders every floating-point state live: incoming scalar products, pre-activations, activation saturations, and backpropagation gradients.',
      telemetry: 'Hover any neuron to inspect exact dot products and live input oscilloscope waveforms.',
      footerLabel: 'Guided walkthrough',
      actionLabel: 'Open lesson',
      onAction: () => {
        closeLearningGuide();
        startTour(0);
      },
    },
    {
      num: '02',
      tag: 'Geometric manifolds',
      title: 'Non-linearity & space warping',
      icon: Compass,
      formula: 'W₂(W₁ · x + b₁) + b₂ ≡ W′ · x + b′  (linear collapse)',
      body: 'Without non-linear activations, stacking deep layers reduces algebraically to a single affine transform. ReLU, Tanh, and Sigmoid bend coordinate space to separate spirals and XOR.',
      telemetry: 'The 32×32 decision boundary heatmap shows coordinate warping as hidden layers train.',
      footerLabel: '2D point classifier',
      actionLabel: 'Load preset',
      onAction: () => {
        closeLearningGuide();
        selectPreset('2d_classifier');
      },
    },
    {
      num: '03',
      tag: 'Failure modes',
      title: 'Dying ReLU & vanishing gradients',
      icon: Power,
      formula: 'ReLU′(z < 0) = 0 (dead)  |  σ′(z) ≤ 0.25 → ∏(0.25)ᴸ → 0',
      body: 'High learning rates can push ReLU neurons permanently negative where f′(z) = 0. In deep Sigmoid networks, multiplying small derivatives extinguishes error signals before Layer 1.',
      telemetry: 'Dead neurons display an amber hatched † marker and zero gradient bars in the histogram.',
      footerLabel: 'Failure diagnostics',
      actionLabel: 'Load dying ReLU',
      secondaryAction: {
        label: 'Vanishing grad',
        onClick: () => {
          closeLearningGuide();
          selectPreset('vanishing_grad');
        },
      },
      onAction: () => {
        closeLearningGuide();
        selectPreset('dying_relu');
      },
    },
    {
      num: '04',
      tag: 'Chain rule',
      title: 'Visual calculus & backpropagation',
      icon: Calculator,
      formula: '∂L/∂wᵢⱼ = δⱼ · aᵢ,   δⱼ = (∑ δₖ · wⱼₖ) · σ′(zⱼ)',
      body: 'Step Math X-Ray pauses continuous training to inspect five arithmetic phases: input vector, dot product, activation tangent slope, loss calculation, and synapse weight update.',
      telemetry: 'Step cards pair exact arithmetic with live tangent lines on the activation curve.',
      footerLabel: 'Step math trace',
      actionLabel: 'Load preset',
      onAction: () => {
        closeLearningGuide();
        selectPreset('step_math_xray');
      },
    },
    {
      num: '05',
      tag: 'Distributed resilience',
      title: 'Fault tolerance via neuron ablation',
      icon: Zap,
      formula: 'a_killed = 0, w_{*j} = 0  →  L_spike  →  L_recovered',
      body: 'Neural network representations are distributed across parallel synapses. Severing a neuron triggers a temporary loss spike before surrounding weights adapt to recover accuracy.',
      telemetry: 'Click any hidden neuron to sever it and observe parallel pathways rerouting flow.',
      footerLabel: 'Tour step 5',
      actionLabel: 'Open step 5',
      onAction: () => {
        closeLearningGuide();
        startTour(4);
      },
    },
    {
      num: '06',
      tag: 'Optimization dynamics',
      title: 'Learning rate, momentum & Adam',
      icon: Sliders,
      formula: 'w ← w − η·∇L  vs.  m̂ / (√v̂ + ε)  (Adam)',
      body: 'Learning rate sets step size on the loss surface. Momentum dampens oscillations along steep valleys, Adam adapts step sizes per parameter, and jitter helps escape saddle points.',
      telemetry: 'Compare SGD, Momentum, and Adam live on the Loss & accuracy oscilloscope.',
      footerLabel: 'Signal classifier',
      actionLabel: 'Load preset',
      onAction: () => {
        closeLearningGuide();
        selectPreset('signal_debugger');
      },
    },
    {
      num: '07',
      tag: 'Probability simplex',
      title: 'Multi-class softmax & cross-entropy',
      icon: Layers,
      formula: 'pᵢ = e^(zᵢ) / ∑ e^(zⱼ),   L = −∑ yᵢ · log(pᵢ)',
      body: 'Multi-class networks map logits onto a probability simplex where probabilities sum to 1. Cross-entropy penalizes divergence from one-hot targets while argmax(softmax(z)) = argmax(z).',
      telemetry: 'The 3-class spiral preset plots three probability regions alongside live softmax output bars.',
      footerLabel: '3-class spiral',
      actionLabel: 'Load preset',
      spanTwo: true,
      onAction: () => {
        closeLearningGuide();
        selectPreset('multiclass_3');
      },
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="learning-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeLearningGuide();
        }
      }}
    >
      <div className="max-w-4xl w-full max-h-[88vh] flex flex-col bg-[#19191b] border border-white/[0.12] rounded-[16px] shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden text-[#ededed]">
        {/* Modal Header */}
        <div className="h-16 px-6 bg-[#19191b] border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[8px] bg-[#232325] border border-white/[0.08] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#e5a00d]" strokeWidth={1.5} />
            </div>
            <div>
              <h2 id="learning-guide-title" className="font-medium text-[16px] text-[#ededed] leading-tight">
                Learning guide
              </h2>
              <p className="text-[13px] text-[#85858b] mt-0.5">
                First-principles neural network curriculum and visual reference
              </p>
            </div>
          </div>

          <button
            onClick={closeLearningGuide}
            className="w-8 h-8 flex items-center justify-center rounded-[8px] hover:bg-[#232325] text-[#85858b] hover:text-[#ededed] transition-colors duration-150"
            title="Close (Esc)"
            aria-label="Close learning guide"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="bg-[#141415] px-6 border-b border-white/[0.08] flex gap-1 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('outcomes')}
            className={`flex items-center gap-2 px-3 py-3 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'outcomes'
                ? 'border-[#e5a00d] text-[#ededed]'
                : 'border-transparent text-[#85858b] hover:text-[#ededed]'
            }`}
          >
            <GraduationCap className="w-4 h-4" strokeWidth={1.5} />
            <span>Learning outcomes</span>
            <span className="text-[11px] font-mono tabular-nums text-[#85858b]">7</span>
          </button>

          <button
            onClick={() => setActiveTab('glossary')}
            className={`flex items-center gap-2 px-3 py-3 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'glossary'
                ? 'border-[#e5a00d] text-[#ededed]'
                : 'border-transparent text-[#85858b] hover:text-[#ededed]'
            }`}
          >
            <Eye className="w-4 h-4" strokeWidth={1.5} />
            <span>Visual reference</span>
          </button>

          <button
            onClick={() => setActiveTab('educators')}
            className={`flex items-center gap-2 px-3 py-3 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap ${
              activeTab === 'educators'
                ? 'border-[#e5a00d] text-[#ededed]'
                : 'border-transparent text-[#85858b] hover:text-[#ededed]'
            }`}
          >
            <Share2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Classroom labs</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: LEARNING OUTCOMES */}
          {activeTab === 'outcomes' && (
            <div className="space-y-4">
              {/* Keyboard Shortcuts Reference */}
              <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[#ededed]">Keyboard shortcuts</span>
                  <span className="text-[12px] text-[#85858b]">Active whenever no input is focused</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[12px]">
                  {[
                    ['Space', 'Play / pause'],
                    ['S', 'Step 1 epoch'],
                    ['R', 'Reset weights'],
                    ['J', 'Jitter noise'],
                    ['U', 'Undo kill'],
                  ].map(([key, label]) => (
                    <div
                      key={key}
                      className="flex items-center gap-2 bg-[#19191b] px-2.5 py-2 rounded-[8px] border border-white/[0.06]"
                    >
                      <kbd className="keycap">{key}</kbd>
                      <span className="text-[#a1a1a6] truncate">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7 Learning Outcome Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {outcomes.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.num}
                      className={`bg-[#141415] border border-white/[0.08] hover:border-white/[0.16] rounded-[12px] p-4 flex flex-col justify-between transition-colors duration-150 ${
                        item.spanTwo ? 'md:col-span-2' : ''
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-[12px] text-[#85858b]">
                          <span className="font-mono">
                            {item.num} · {item.tag}
                          </span>
                          <Icon className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                        </div>

                        <h3 className="font-medium text-[15px] text-[#ededed]">
                          {item.title}
                        </h3>

                        <div className="p-2.5 bg-[#0f0f10] border border-white/[0.06] rounded-[8px] font-mono text-[11px] text-[#ededed] overflow-x-auto">
                          <code>{item.formula}</code>
                        </div>

                        <p className="text-[13px] text-[#a1a1a6] leading-relaxed">
                          {item.body}
                        </p>

                        <p className="text-[12px] text-[#85858b] leading-snug">
                          {item.telemetry}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                        <span className="text-[12px] text-[#85858b]">{item.footerLabel}</span>
                        <div className="flex items-center gap-2">
                          {item.secondaryAction && (
                            <button
                              onClick={item.secondaryAction.onClick}
                              className="h-8 px-3 rounded-[8px] bg-[#19191b] hover:bg-[#232325] text-[#a1a1a6] hover:text-[#ededed] border border-white/[0.08] text-[12px] font-medium transition-colors duration-150"
                            >
                              {item.secondaryAction.label}
                            </button>
                          )}
                          <button
                            onClick={item.onAction}
                            className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] font-medium text-[12px] border border-white/[0.08] transition-colors duration-150"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: VISUAL REFERENCE */}
          {activeTab === 'glossary' && (
            <div className="space-y-4">
              <p className="text-[13px] text-[#a1a1a6] leading-relaxed">
                Every visual element on the canvas maps directly to an underlying linear algebra or calculus operation in the client-side engine.
              </p>

              {/* Synapse Weights */}
              <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
                  <Activity className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <h4 className="text-[14px] font-medium text-[#ededed]">Synapse lines &amp; weights (wᵢⱼ)</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#e5a00d]" />
                      <span className="font-medium text-[#ededed]">Amber (w &gt; 0)</span>
                    </div>
                    <p className="text-[12px] text-[#a1a1a6] leading-relaxed">
                      Excitatory positive connection that amplifies incoming activation signals.
                    </p>
                  </div>

                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#e5484d]" />
                      <span className="font-medium text-[#ededed]">Red dashed (w &lt; 0)</span>
                    </div>
                    <p className="text-[12px] text-[#a1a1a6] leading-relaxed">
                      Inhibitory negative connection that inverts incoming signal polarity.
                    </p>
                  </div>
                </div>
                <p className="text-[12px] text-[#85858b]">
                  Line width scales with <code className="font-mono text-[#ededed]">clamp(0.5px, |w| · 1.5, 2.0px)</code> and widens on hover.
                </p>
              </div>

              {/* Neuron States */}
              <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
                  <Cpu className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <h4 className="text-[14px] font-medium text-[#ededed]">Neuron states &amp; oscilloscopes</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <span className="text-[#5b9bd5] font-medium block">Input &amp; output nodes</span>
                    <p className="text-[#a1a1a6]">Inject normalized features at Layer 0 and emit predictions at the final layer.</p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <span className="text-[#e5a00d] font-medium block">Hidden nodes</span>
                    <p className="text-[#a1a1a6]">Brightness scales with post-activation a = σ(z).</p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <span className="text-[#e5a00d] font-medium block">Dead ReLU († hatched)</span>
                    <p className="text-[#a1a1a6]">Amber hatched fill marks z &lt; 0 across samples with zero gradient.</p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <span className="text-[#e5484d] font-medium block">Severed (✕)</span>
                    <p className="text-[#a1a1a6]">Manually ablated neuron with zero outgoing transmission.</p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1 sm:col-span-2">
                    <span className="text-[#ededed] font-medium block">Input oscilloscopes</span>
                    <p className="text-[#a1a1a6]">
                      Left-edge waveforms plot <code className="font-mono text-[#ededed]">xᵢ(t) = sin(ωᵢt + φ)</code> to show analog-to-tensor quantization.
                    </p>
                  </div>
                </div>
              </div>

              {/* Particles & Audio */}
              <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
                  <Volume2 className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <h4 className="text-[14px] font-medium text-[#ededed]">Signal pulses &amp; acoustic synthesizer</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <span className="font-medium text-[#ededed] block">Forward pulses (L → R)</span>
                    <p className="text-[#a1a1a6]">Represent forward inference activations <code className="font-mono text-[#ededed]">aᵢ · wᵢⱼ</code> propagating into the next layer.</p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px] space-y-1">
                    <span className="font-medium text-[#ededed] block">Backprop pulses (R → L)</span>
                    <p className="text-[#a1a1a6]">Represent error gradients <code className="font-mono text-[#ededed]">δⱼ = ∂L/∂zⱼ</code> updating weights via the chain rule.</p>
                  </div>
                </div>
                <ul className="space-y-1.5 text-[12px] text-[#a1a1a6] list-disc list-inside pt-1">
                  <li>Dual harmonic carrier rises in pitch and filter clarity as loss converges toward zero.</li>
                  <li>58 Hz sawtooth alert signals dying ReLU neurons when gradients collapse to zero.</li>
                  <li>Short acoustic clicks mark forward mini-batch passes and backward updates.</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: CLASSROOM LABS */}
          {activeTab === 'educators' && (
            <div className="space-y-4">
              <p className="text-[13px] text-[#a1a1a6] leading-relaxed">
                NeuroScope runs 100% client-side with zero Python setup or backend servers. Instructors can configure architectures, export JSON checkpoints, or share reproducible lab states via URL permalinks.
              </p>

              {/* URL Permalinks */}
              <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                    <h4 className="text-[14px] font-medium text-[#ededed]">Shareable state permalinks</h4>
                  </div>
                  <button
                    onClick={handleShareClick}
                    className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] bg-[#232325] hover:bg-[#2b2b2e] border border-white/[0.08] text-[#ededed] text-[12px] font-medium transition-colors duration-150"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[#4cc38a]" strokeWidth={1.75} />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                    )}
                    <span>{copied ? 'Link copied' : 'Copy lab URL'}</span>
                  </button>
                </div>
                <div className="p-2.5 bg-[#0f0f10] border border-white/[0.06] rounded-[8px] font-mono text-[11px] text-[#a1a1a6] overflow-x-auto whitespace-nowrap">
                  <code>/?preset=2d_classifier&amp;topology=2,12,12,2&amp;act=tanh&amp;lr=0.08&amp;opt=adam</code>
                </div>
                <ul className="text-[12px] text-[#a1a1a6] space-y-1.5 list-disc list-inside">
                  <li><code className="font-mono text-[#ededed]">topology</code> — Layer neuron counts (for example, 2,16,16,3)</li>
                  <li><code className="font-mono text-[#ededed]">act / outAct</code> — Hidden and output activation functions</li>
                  <li><code className="font-mono text-[#ededed]">lr &amp; opt</code> — Learning rate and optimizer (SGD, Momentum, or Adam)</li>
                  <li><code className="font-mono text-[#ededed]">preset</code> — Pre-loaded dataset and scenario configuration</li>
                </ul>
              </div>

              {/* Lab Exercises */}
              <div className="bg-[#141415] border border-white/[0.08] rounded-[12px] p-4 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
                  <GraduationCap className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
                  <h4 className="text-[14px] font-medium text-[#ededed]">Suggested lab exercises</h4>
                </div>
                <div className="space-y-2.5 text-[12px]">
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px]">
                    <span className="text-[#ededed] font-medium block mb-1">Exercise A · Dying ReLU threshold</span>
                    <p className="text-[#a1a1a6] leading-relaxed">
                      Load &ldquo;The Dying ReLU Problem&rdquo; and find the critical learning rate where more than 50% of hidden neurons die within 500 epochs. Compare against Leaky ReLU (α = 0.01).
                    </p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px]">
                    <span className="text-[#ededed] font-medium block mb-1">Exercise B · Vanishing gradient depth limit</span>
                    <p className="text-[#a1a1a6] leading-relaxed">
                      Load &ldquo;Vanishing vs. Exploding Gradients&rdquo; and compare Layer 1 gradient magnitude under Sigmoid versus ReLU as depth grows from 2 to 6 hidden layers.
                    </p>
                  </div>
                  <div className="p-3 bg-[#19191b] border border-white/[0.06] rounded-[8px]">
                    <span className="text-[#ededed] font-medium block mb-1">Exercise C · Distributed fault recovery</span>
                    <p className="text-[#a1a1a6] leading-relaxed">
                      Train the Signal Wave Classifier above 95% accuracy, ablate two active neurons in Hidden Layer 1, and record how many epochs are needed to recover above 90%.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="h-14 px-6 bg-[#19191b] border-t border-white/[0.08] flex items-center justify-between shrink-0 text-[12px]">
          <div className="flex items-center gap-2 text-[#85858b]">
            <span className="hidden sm:inline">Press</span>
            <kbd className="keycap">Esc</kbd>
            <span className="hidden sm:inline">to close</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                closeLearningGuide();
                startTour(0);
              }}
              className="h-8 flex items-center gap-1.5 px-3 rounded-[8px] bg-[#232325] hover:bg-[#2b2b2e] text-[#ededed] border border-white/[0.08] text-[13px] font-medium transition-colors duration-150"
            >
              <Play className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
              <span>Start guided lesson</span>
            </button>

            <button
              onClick={closeLearningGuide}
              className="h-8 px-4 rounded-[8px] bg-[#ededed] hover:bg-white text-[#141415] font-medium text-[13px] transition-colors duration-150"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
