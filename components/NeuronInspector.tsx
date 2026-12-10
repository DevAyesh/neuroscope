'use client';

import React from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { ACTIVATIONS } from '@/lib/nn-engine';
import ActivationGraph from './ActivationGraph';
import {
  X,
  Calculator,
  Power,
  RotateCcw,
  Shuffle,
} from 'lucide-react';

export default function NeuronInspector() {
  const {
    engine,
    selectedNeuron,
    hoveredNeuron,
    setSelectedNeuron,
    toggleNeuronDisabled,
    syncMetrics,
    addLog,
  } = useNetworkStore();

  const target = selectedNeuron || hoveredNeuron;
  if (!target) return null;

  const layer = engine.layers[target.layerIndex];
  if (!layer) return null;
  const neuron = layer.neurons[target.neuronIndex];
  if (!neuron) return null;

  const isInput = layer.isInput;
  const prevLayer = target.layerIndex > 0 ? engine.layers[target.layerIndex - 1] : null;
  const actInfo = ACTIVATIONS[layer.activation];

  // Incoming Synapses
  const incomingWeights: {
    sourceLabel: string;
    sourceA: number;
    weight: number;
    product: number;
    gradient: number;
  }[] = [];

  if (prevLayer) {
    for (let f = 0; f < prevLayer.size; f++) {
      const srcNeuron = prevLayer.neurons[f];
      const syn = engine.synapses[target.layerIndex - 1]?.[f]?.[target.neuronIndex];
      if (syn) {
        incomingWeights.push({
          sourceLabel: srcNeuron.label,
          sourceA: srcNeuron.a,
          weight: syn.weight,
          product: srcNeuron.a * syn.weight,
          gradient: syn.weightGradient,
        });
      }
    }
  }

  // Handle manual bias reset
  const handleResetBias = () => {
    neuron.bias = 0;
    neuron.biasGradient = 0;
    neuron.biasVelocity = 0;
    syncMetrics();
    addLog('info', `Reset bias of ${neuron.label} to 0.000`);
  };

  // Handle manual noise injection
  const handlePerturbNeuron = () => {
    if (prevLayer) {
      for (let f = 0; f < prevLayer.size; f++) {
        const syn = engine.synapses[target.layerIndex - 1]?.[f]?.[target.neuronIndex];
        if (syn) {
          syn.weight += (Math.random() - 0.5) * 0.4;
        }
      }
      neuron.bias += (Math.random() - 0.5) * 0.2;
      syncMetrics();
      addLog('warn', `Injected Gaussian noise into ${neuron.label} incoming synapses.`);
    }
  };

  return (
    <div
      id="neuron-inspector-panel"
      className="absolute right-4 top-14 w-[336px] max-w-[calc(100vw-32px)] bg-[#19191b] border border-white/[0.12] rounded-[12px] shadow-[0_16px_40px_rgba(0,0,0,0.55)] z-30 text-[13px] overflow-hidden flex flex-col max-h-[82vh]"
    >
      {/* Header */}
      <div className="h-10 flex items-center justify-between px-3.5 border-b border-white/[0.08] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Calculator className="w-4 h-4 text-[#85858b] shrink-0" strokeWidth={1.5} />
          <span className="font-medium text-[#ededed] truncate">
            Neuron <span className="font-mono text-[#ededed]">{neuron.label}</span>
          </span>
          {neuron.disabled && (
            <span className="px-1.5 py-0.5 rounded-[4px] text-[11px] font-mono bg-[#e5484d]/15 text-[#e5484d]">
              Severed
            </span>
          )}
          {neuron.isDead && !neuron.disabled && (
            <span className="px-1.5 py-0.5 rounded-[4px] text-[11px] font-mono bg-[#e5a00d]/15 text-[#e5a00d]">
              Dead ReLU
            </span>
          )}
        </div>
        <button
          onClick={() => setSelectedNeuron(null)}
          aria-label="Close neuron inspector"
          className="w-7 h-7 flex items-center justify-center text-[#85858b] hover:text-[#ededed] rounded-[6px] hover:bg-[#232325] transition-colors duration-150"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="p-3 space-y-3 overflow-y-auto">
        {/* State Readout Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 bg-[#141415] border border-white/[0.06] rounded-[8px]">
            <div className="text-[#85858b] text-[11px]">Pre-activation (z)</div>
            <div className="text-[#e5a00d] font-mono tabular-nums font-medium text-[16px] mt-0.5">
              {neuron.z.toFixed(4)}
            </div>
            <div className="text-[11px] font-mono text-[#85858b] mt-0.5">∑(wᵢ·xᵢ) + b</div>
          </div>

          <div className="p-2.5 bg-[#141415] border border-white/[0.06] rounded-[8px]">
            <div className="text-[#85858b] text-[11px]">Post-activation (a)</div>
            <div className="text-[#ededed] font-mono tabular-nums font-medium text-[16px] mt-0.5">
              {neuron.a.toFixed(4)}
            </div>
            <div className="text-[11px] font-mono text-[#85858b] mt-0.5">{actInfo.name}(z)</div>
          </div>

          {!isInput && (
            <>
              <div className="p-2.5 bg-[#141415] border border-white/[0.06] rounded-[8px]">
                <div className="text-[#85858b] text-[11px]">Bias (b)</div>
                <div className="text-[#ededed] font-mono tabular-nums font-medium text-[15px] mt-0.5">
                  {neuron.bias.toFixed(4)}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-[#85858b] mt-0.5">
                  ∂L/∂b {neuron.biasGradient.toFixed(4)}
                </div>
              </div>

              <div className="p-2.5 bg-[#141415] border border-white/[0.06] rounded-[8px]">
                <div className="text-[#85858b] text-[11px]">Gradient (δ)</div>
                <div
                  className={`font-mono tabular-nums font-medium text-[15px] mt-0.5 ${
                    Math.abs(neuron.gradZ) < 1e-4
                      ? 'text-[#e5484d]'
                      : 'text-[#4cc38a]'
                  }`}
                >
                  {neuron.gradZ.toFixed(6)}
                </div>
                <div className="text-[11px] font-mono text-[#85858b] mt-0.5">
                  ∂L/∂z sensitivity
                </div>
              </div>
            </>
          )}
        </div>

        {/* Live Mathematical Formula Card */}
        <div className="p-3 bg-[#141415] border border-white/[0.06] rounded-[8px] space-y-2.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#a1a1a6] font-medium">Equation</span>
            <span className="font-mono text-[#ededed]">{actInfo.name}</span>
          </div>
          <div className="p-2.5 bg-[#0f0f10] border border-white/[0.06] rounded-[6px] font-mono tabular-nums text-[11px] text-[#ededed] overflow-x-auto space-y-1">
            {isInput ? (
              <div>
                x<sub>{target.neuronIndex + 1}</sub> = {neuron.a.toFixed(4)}
              </div>
            ) : (
              <>
                <div className="text-[#85858b]">
                  a = {actInfo.name}(∑(wᵢ · xᵢ) + b)
                </div>
                <div className="text-[#a1a1a6] truncate">
                  z = ({incomingWeights.slice(0, 3).map((w) => `${w.weight.toFixed(2)}·${w.sourceA.toFixed(2)}`).join(' + ')}
                  {incomingWeights.length > 3 ? ' + ...' : ''}) + ({neuron.bias.toFixed(3)}) = {neuron.z.toFixed(4)}
                </div>
                <div className="text-[#e5a00d] font-medium">
                  a = {actInfo.name}({neuron.z.toFixed(4)}) = {neuron.a.toFixed(4)}
                </div>
              </>
            )}
          </div>

          {!isInput && (
            <ActivationGraph
              activation={layer.activation}
              currentZ={neuron.z}
              currentA={neuron.a}
              width={260}
              height={68}
            />
          )}

          <div className="text-[12px] text-[#a1a1a6] flex items-center justify-between pt-2 border-t border-white/[0.06]">
            <span>Local derivative f′(z)</span>
            <span className="font-mono tabular-nums text-[#ededed] font-medium">
              {actInfo.df(neuron.z, neuron.a).toFixed(4)}
            </span>
          </div>
        </div>

        {/* Incoming Synapses Table */}
        {!isInput && incomingWeights.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[12px] text-[#a1a1a6] px-0.5">
              <span className="font-medium">Incoming synapses</span>
              <span className="font-mono tabular-nums text-[#85858b]">{incomingWeights.length}</span>
            </div>
            <div className="max-h-36 overflow-y-auto border border-white/[0.06] rounded-[8px] bg-[#141415]">
              <table className="w-full text-[11px] font-mono tabular-nums">
                <thead className="bg-[#19191b] text-[#85858b] sticky top-0 border-b border-white/[0.08]">
                  <tr>
                    <th className="py-1.5 px-2.5 text-left font-sans font-medium">Source</th>
                    <th className="py-1.5 px-2 text-right font-sans font-medium">Weight</th>
                    <th className="py-1.5 px-2 text-right font-sans font-medium">w·a</th>
                    <th className="py-1.5 px-2.5 text-right font-sans font-medium">∂L/∂w</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {incomingWeights.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#19191b] transition-colors duration-100">
                      <td className="py-1.5 px-2.5 text-[#a1a1a6]">{row.sourceLabel}</td>
                      <td
                        className={`py-1.5 px-2 text-right ${
                          row.weight >= 0 ? 'text-[#e5a00d]' : 'text-[#e5484d]'
                        }`}
                      >
                        {row.weight.toFixed(3)}
                      </td>
                      <td className="py-1.5 px-2 text-right text-[#ededed]">
                        {row.product.toFixed(3)}
                      </td>
                      <td className="py-1.5 px-2.5 text-right text-[#a1a1a6]">
                        {row.gradient.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Interventions */}
        <div className="pt-2 border-t border-white/[0.08] space-y-2">
          <div className="text-[12px] font-medium text-[#a1a1a6]">Interventions</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => toggleNeuronDisabled(target.layerIndex, target.neuronIndex)}
              className={`h-8 flex items-center justify-center gap-1.5 px-2.5 rounded-[8px] text-[12px] font-medium border transition-colors duration-150 ease-instrument active:scale-[0.98] ${
                neuron.disabled
                  ? 'bg-[#232325] border-[#4cc38a]/40 text-[#4cc38a] hover:bg-[#2b2b2e]'
                  : 'bg-[#232325] border-[#e5484d]/40 text-[#e5484d] hover:bg-[#2b2b2e]'
              }`}
            >
              <Power className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{neuron.disabled ? 'Restore' : 'Kill neuron'}</span>
            </button>

            {!isInput && (
              <button
                onClick={handlePerturbNeuron}
                className="h-8 flex items-center justify-center gap-1.5 px-2.5 rounded-[8px] text-[12px] font-medium bg-[#232325] border border-white/[0.08] text-[#ededed] hover:bg-[#2b2b2e] transition-colors duration-150 ease-instrument active:scale-[0.98]"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                <span>Perturb</span>
              </button>
            )}
          </div>

          {!isInput && (
            <button
              onClick={handleResetBias}
              className="w-full h-8 flex items-center justify-center gap-1.5 px-2.5 rounded-[8px] text-[12px] text-[#a1a1a6] hover:text-[#ededed] bg-[#141415] border border-white/[0.08] hover:bg-[#232325] transition-colors duration-150 ease-instrument"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Reset bias to 0</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
