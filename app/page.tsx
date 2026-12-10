'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import TopControlBar from '@/components/TopControlBar';
import ControlSidebar from '@/components/ControlSidebar';
import NetworkCanvas from '@/components/NetworkCanvas';
import NeuronInspector from '@/components/NeuronInspector';
import DiagnosticsDrawer from '@/components/DiagnosticsDrawer';
import GuidedTour from '@/components/GuidedTour';
import LearningOutcomesModal from '@/components/LearningOutcomesModal';
import { WelcomeOverlay } from '@/components/WelcomeOverlay';
import { useNetworkStore } from '@/store/useNetworkStore';

function UrlSyncWrapper() {
  const searchParams = useSearchParams();
  const loadStateFromUrl = useNetworkStore((state) => state.loadStateFromUrl);

  useEffect(() => {
    if (searchParams) {
      loadStateFromUrl(searchParams);
    }
  }, [searchParams, loadStateFromUrl]);

  return null;
}

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="h-screen w-screen overflow-hidden flex flex-col bg-[#141415] font-sans text-[#a1a1a6] items-center justify-center text-sm">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 border-2 border-white/15 border-t-[#ededed] rounded-full animate-spin" />
          <span>Initializing NeuroScope</span>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen w-screen overflow-hidden flex flex-col bg-[#141415] font-sans text-[#ededed]">
      <Suspense fallback={null}>
        <UrlSyncWrapper />
      </Suspense>

      {/* Guided Tour Spotlight Overlay */}
      <GuidedTour />

      {/* Learning Guide & Outcomes Modal */}
      <LearningOutcomesModal />

      {/* First-Visit Welcome & Help Overlay */}
      <WelcomeOverlay />

      {/* 1. Top Control Bar */}
      <TopControlBar />

      {/* 2. Main Middle Workspace */}
      <div className="flex-1 flex overflow-hidden relative min-h-0">
        {/* Left Control Sidebar */}
        <ControlSidebar />

        {/* Center Main Viewport: HTML5 Canvas */}
        <section className="flex-1 relative overflow-hidden flex flex-col min-w-0">
          <NetworkCanvas />

          {/* Floating Neuron Inspector Overlay */}
          <NeuronInspector />
        </section>
      </div>

      {/* 3. Bottom Diagnostics & Telemetry Drawer */}
      <DiagnosticsDrawer />
    </main>
  );
}
