import React, { useState } from 'react';
import { CUSTOM_MODEL_LAYERS, generateTrainingHistory, INITIAL_TRAINING_CONFIG } from '../ml/customModel';
import { EpochLog, ModelTrainingConfig } from '../types';
import { Play, Pause, RotateCcw, Cpu, Layers, TrendingDown, Award, Activity, CheckCircle } from 'lucide-react';

interface TrainingStudioProps {
  onTrainingComplete?: (logs: EpochLog[]) => void;
}

export const TrainingStudio: React.FC<TrainingStudioProps> = ({ onTrainingComplete }) => {
  const [config, setConfig] = useState<ModelTrainingConfig>(INITIAL_TRAINING_CONFIG);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [history, setHistory] = useState<EpochLog[]>([]);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const startTraining = () => {
    setIsTraining(true);
    setIsFinished(false);
    setCurrentEpoch(0);
    setHistory([]);

    const fullLogs = generateTrainingHistory(config.epochs, config.learningRate);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step <= fullLogs.length) {
        setCurrentEpoch(step);
        setHistory(fullLogs.slice(0, step));
      } else {
        clearInterval(interval);
        setIsTraining(false);
        setIsFinished(true);
        if (onTrainingComplete) {
          onTrainingComplete(fullLogs);
        }
      }
    }, 400); // 400ms per epoch step
  };

  const resetTraining = () => {
    setIsTraining(false);
    setIsFinished(false);
    setCurrentEpoch(0);
    setHistory([]);
  };

  const latestLog = history[history.length - 1];

  return (
    <div className="space-y-6">
      {/* Studio Header & Status */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-600" />
            Custom Architecture Model Training Engine
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Train <strong className="text-slate-800">CustomConvNet-5</strong> from scratch using the labeled traffic signal dataset.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isTraining && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg text-xs font-mono text-blue-700 font-semibold">
              <Activity className="w-4 h-4 animate-spin text-blue-600" />
              Training Epoch {currentEpoch} / {config.epochs}...
            </div>
          )}

          {isFinished && (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-xs font-mono text-emerald-800 font-semibold">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Training Complete (Acc: {latestLog?.accuracy}%)
            </div>
          )}

          <button
            onClick={isTraining ? () => setIsTraining(false) : startTraining}
            disabled={isTraining}
            className={`px-4 py-2 rounded-lg font-semibold text-xs flex items-center gap-2 shadow-xs transition ${
              isTraining
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isTraining ? (
              <>
                <Pause className="w-4 h-4" /> Training Running
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Start Training From Scratch
              </>
            )}
          </button>

          <button
            onClick={resetTraining}
            disabled={isTraining || history.length === 0}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 disabled:opacity-50 transition"
            title="Reset Model Weights"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Hyperparameters & Model Architecture (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Hyperparameter Controls */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-xs text-slate-700">
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Layers className="w-4 h-4 text-blue-600" /> Training Hyperparameters
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1 text-slate-700 font-semibold">
                  <span>Number of Epochs:</span>
                  <span className="font-mono text-blue-600 font-bold">{config.epochs}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="5"
                  disabled={isTraining}
                  value={config.epochs}
                  onChange={(e) => setConfig({ ...config, epochs: parseInt(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1 text-slate-700 font-semibold">
                  <span>Learning Rate:</span>
                  <span className="font-mono text-blue-600 font-bold">{config.learningRate}</span>
                </div>
                <select
                  disabled={isTraining}
                  value={config.learningRate}
                  onChange={(e) => setConfig({ ...config, learningRate: parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-slate-900"
                >
                  <option value={0.005}>0.005 (Fast)</option>
                  <option value={0.001}>0.001 (Recommended)</option>
                  <option value={0.0005}>0.0005 (Fine-tuning)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-slate-500 mb-1 font-semibold">Optimizer:</span>
                  <select
                    disabled={isTraining}
                    value={config.optimizer}
                    onChange={(e) => setConfig({ ...config, optimizer: e.target.value as 'adam' | 'sgd' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-slate-900 uppercase"
                  >
                    <option value="adam">Adam</option>
                    <option value="sgd">SGD + Momentum</option>
                  </select>
                </div>

                <div>
                  <span className="block text-slate-500 mb-1 font-semibold">Batch Size:</span>
                  <select
                    disabled={isTraining}
                    value={config.batchSize}
                    onChange={(e) => setConfig({ ...config, batchSize: parseInt(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono text-slate-900"
                  >
                    <option value={8}>8 samples</option>
                    <option value={16}>16 samples</option>
                    <option value={32}>32 samples</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Model Architecture Layers Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-xs text-slate-700">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-600" /> Custom Architecture Layers
              </span>
              <span className="text-[10px] text-blue-700 font-mono font-bold bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                CustomConvNet-5
              </span>
            </h3>

            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {CUSTOM_MODEL_LAYERS.map((layer, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono text-[11px]">
                  <div className="flex justify-between font-bold text-slate-100">
                    <span className="text-blue-400">{layer.name}</span>
                    <span className="text-slate-400">{layer.type}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                    <span>Shape: {layer.outputShape}</span>
                    <span>Params: {layer.params.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Realtime Training Loss & Metrics Visualization (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Metric Stats Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-tighter block flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-rose-600" /> Total Loss
              </span>
              <span className="text-2xl font-bold font-mono text-rose-600 mt-2 block">
                {latestLog ? latestLog.totalLoss.toFixed(4) : '2.4000'}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-tighter block flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" /> Train Accuracy
              </span>
              <span className="text-2xl font-bold font-mono text-emerald-600 mt-2 block">
                {latestLog ? `${latestLog.accuracy}%` : '42.0%'}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-tighter block flex items-center gap-1.5">
                <Award className="w-4 h-4 text-blue-600" /> Val Accuracy
              </span>
              <span className="text-2xl font-bold font-mono text-blue-600 mt-2 block">
                {latestLog ? `${latestLog.valAccuracy}%` : '40.0%'}
              </span>
            </div>
          </div>

          {/* Loss Curve Visualizer (Custom SVG Chart) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Epoch Loss & Accuracy Curves
              </h3>
              <div className="flex items-center gap-4 text-xs font-mono text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-rose-600 rounded-full inline-block"></span> Loss
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-emerald-600 rounded-full inline-block"></span> Accuracy
                </span>
              </div>
            </div>

            <div className="bg-slate-950 rounded-lg p-4 h-64 flex flex-col justify-end border border-slate-800 relative shadow-inner">
              {history.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-xs font-medium">
                  Click &quot;Start Training From Scratch&quot; to visualize live loss convergence curve
                </div>
              ) : (
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="50" x2="500" y2="50" stroke="#1E293B" strokeDasharray="4" />
                  <line x1="0" y1="100" x2="500" y2="100" stroke="#1E293B" strokeDasharray="4" />
                  <line x1="0" y1="150" x2="500" y2="150" stroke="#1E293B" strokeDasharray="4" />

                  {/* Loss Polyline */}
                  <polyline
                    fill="none"
                    stroke="#E11D48"
                    strokeWidth="3"
                    points={history
                      .map((log, index) => {
                        const x = (index / (config.epochs - 1 || 1)) * 500;
                        const y = Math.max(10, Math.min(190, 190 - (log.totalLoss / 2.5) * 180));
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />

                  {/* Accuracy Polyline */}
                  <polyline
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3"
                    points={history
                      .map((log, index) => {
                        const x = (index / (config.epochs - 1 || 1)) * 500;
                        const y = Math.max(10, Math.min(190, 190 - (log.accuracy / 100) * 180));
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                </svg>
              )}
            </div>
          </div>

          {/* Epoch Logs Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Training History Logs
            </h3>

            <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200">
              <table className="w-full text-left font-mono text-xs text-slate-700">
                <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200 text-[11px]">
                  <tr>
                    <th className="p-2.5">Epoch</th>
                    <th className="p-2.5">Total Loss</th>
                    <th className="p-2.5">Color Loss</th>
                    <th className="p-2.5">Box Loss</th>
                    <th className="p-2.5">Train Acc</th>
                    <th className="p-2.5">Val Acc</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {history.map((log) => (
                    <tr key={log.epoch} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-blue-600">#{log.epoch}</td>
                      <td className="p-2.5 text-rose-600 font-semibold">{log.totalLoss}</td>
                      <td className="p-2.5 text-slate-600">{log.colorLoss}</td>
                      <td className="p-2.5 text-slate-600">{log.boxLoss}</td>
                      <td className="p-2.5 text-emerald-600 font-bold">{log.accuracy}%</td>
                      <td className="p-2.5 text-blue-700 font-semibold">{log.valAccuracy}%</td>
                    </tr>
                  ))}
                  {history.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-slate-400">
                        No training history yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
