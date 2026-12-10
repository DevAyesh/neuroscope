'use client';

import React, { useRef, useEffect } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { Terminal } from 'lucide-react';

export default function TerminalLogs() {
  const { terminalLogs, outputProbabilities } = useNetworkStore();
  const terminalListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (terminalListRef.current) {
      terminalListRef.current.scrollTop = terminalListRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  return (
    <div className="bg-[#19191b] border border-white/[0.08] rounded-[12px] p-3 flex flex-col h-full min-h-0 overflow-hidden select-none gap-2">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
          <span className="text-[13px] font-medium text-[#ededed]">
            Outputs &amp; log
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#85858b]">ŷ</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-h-0 overflow-hidden">
        {/* Left: Ranked Output Class Probabilities */}
        <div className="flex flex-col overflow-hidden bg-[#0f0f10] border border-white/[0.06] rounded-[8px] p-2 min-h-0 gap-1.5">
          <div className="text-[11px] text-[#85858b] flex items-center justify-between pb-1 border-b border-white/[0.06] shrink-0">
            <span className="font-medium text-[#a1a1a6]">Probabilities</span>
            <span className="font-mono">Softmax</span>
          </div>

          <div className="space-y-1.5 flex-1 overflow-y-auto min-h-0 pr-0.5">
            {outputProbabilities.map((prob, idx) => {
              const pct = Math.round(prob.value * 100);
              const isWinner =
                outputProbabilities.length > 1 &&
                prob.value === Math.max(...outputProbabilities.map((p) => p.value));

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums">
                    <span className={isWinner ? 'text-[#ededed] font-medium' : 'text-[#85858b]'}>
                      {prob.label}
                    </span>
                    <span className={isWinner ? 'text-[#ededed] font-medium' : 'text-[#85858b]'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full bg-white/[0.06] h-1 rounded-[2px] overflow-hidden">
                    <div
                      className={`h-full rounded-[2px] ${
                        isWinner ? 'bg-[#e5a00d]' : 'bg-[#85858b]/40'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Event Log */}
        <div className="flex flex-col overflow-hidden bg-[#0f0f10] border border-white/[0.06] rounded-[8px] p-2 text-[11px] min-h-0">
          <div ref={terminalListRef} className="flex-1 overflow-y-auto space-y-1.5 font-mono pr-1 min-h-0">
            {terminalLogs.map((entry) => {
              let badgeColor = 'text-[#85858b]';
              let badgeText = 'info';

              if (entry.level === 'warn') {
                badgeColor = 'text-[#e5a00d]';
                badgeText = 'warn';
              } else if (entry.level === 'grad') {
                badgeColor = 'text-[#5b9bd5]';
                badgeText = 'grad';
              } else if (entry.level === 'necro') {
                badgeColor = 'text-[#e5484d]';
                badgeText = 'dead';
              } else if (entry.level === 'success') {
                badgeColor = 'text-[#4cc38a]';
                badgeText = 'ok';
              }

              return (
                <div key={entry.id} className="leading-snug flex items-start gap-1.5">
                  <span className="text-[#85858b]/60 shrink-0 tabular-nums text-[10px] mt-[1px]">
                    {entry.timestamp.slice(0, 8)}
                  </span>
                  <span className={`${badgeColor} shrink-0 w-9`}>{badgeText}</span>
                  <span className="text-[#a1a1a6] font-sans text-[11px] break-words">
                    {entry.message}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
