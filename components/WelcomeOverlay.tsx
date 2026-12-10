'use client';

import React, { useState, useEffect } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { Activity, Sliders, GraduationCap, X } from 'lucide-react';

export function WelcomeOverlay() {
  const [show, setShow] = useState(false);
  const setTourActive = useNetworkStore((s) => s.setTourActive);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        if (!localStorage.getItem('neuroscope_visited')) {
          const t = setTimeout(() => setShow(true), 450);
          return () => clearTimeout(t);
        }
      } catch (_) {}
    }
  }, []);

  // Allow opening from TopControlBar help trigger
  useEffect(() => {
    const handleOpen = () => setShow(true);
    window.addEventListener('neuroscope:open-welcome', handleOpen);
    return () => window.removeEventListener('neuroscope:open-welcome', handleOpen);
  }, []);

  // Escape key dismissal
  useEffect(() => {
    if (!show) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [show]);

  const dismiss = (startTour = false) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('neuroscope_visited', 'true');
      } catch (_) {}
    }
    setShow(false);
    if (startTour) {
      setTourActive(true);
    }
  };

  if (!show) return null;

  const capabilities = [
    {
      icon: Activity,
      text: 'Inspect live activations, synapse weights, and backpropagation gradients at 60 FPS',
    },
    {
      icon: Sliders,
      text: 'Switch between XOR spirals, dying ReLU, vanishing gradients, and 3-class softmax presets',
    },
    {
      icon: GraduationCap,
      text: 'Step through a 5-part guided lesson with inline quizzes and interactive neuron ablation',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss(false);
      }}
      className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center p-4"
    >
      <div className="bg-[#19191b] border border-white/[0.12] rounded-[16px] p-6 max-w-md w-full shadow-[0_24px_64px_rgba(0,0,0,0.65)] text-[#ededed]">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[8px] bg-[#232325] border border-white/[0.08] flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 text-[#e5a00d]" strokeWidth={1.5} />
            </div>
            <div>
              <h2 id="welcome-modal-title" className="text-[16px] font-medium text-[#ededed] leading-tight">
                NeuroScope
              </h2>
              <p className="text-[13px] text-[#85858b] mt-0.5">
                Real-time neural network visual debugger
              </p>
            </div>
          </div>
          <button
            onClick={() => dismiss(false)}
            aria-label="Close overview"
            className="w-7 h-7 flex items-center justify-center rounded-[6px] text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-instrument"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <ul className="space-y-3 mb-6 pt-4 border-t border-white/[0.08]">
          {capabilities.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-[13px] text-[#a1a1a6] leading-snug">
              <Icon className="w-4 h-4 text-[#85858b] shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{text}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={() => dismiss(true)}
            className="flex-1 h-9 px-4 bg-[#ededed] hover:bg-white text-[#141415] text-[13px] font-medium rounded-[8px] transition-colors duration-150 ease-instrument active:scale-[0.98]"
          >
            Start guided lesson
          </button>
          <button
            onClick={() => dismiss(false)}
            className="flex-1 h-9 px-4 bg-[#232325] hover:bg-[#2b2b2e] border border-white/[0.08] text-[#ededed] text-[13px] font-medium rounded-[8px] transition-colors duration-150 ease-instrument active:scale-[0.98]"
          >
            Open workspace
          </button>
        </div>
      </div>
    </div>
  );
}

export default WelcomeOverlay;
