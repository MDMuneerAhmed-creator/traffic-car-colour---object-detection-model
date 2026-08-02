import React, { useState } from 'react';
import { TrafficImageSample } from '../types';
import { Database, Plus, Check, ShieldCheck, Tag } from 'lucide-react';

interface DatasetInspectorProps {
  samples: TrafficImageSample[];
  onAddSample?: (sample: TrafficImageSample) => void;
}

export const DatasetInspector: React.FC<DatasetInspectorProps> = ({ samples, onAddSample }) => {
  const [selectedSample, setSelectedSample] = useState<TrafficImageSample>(samples[0]);
  const [filterType, setFilterType] = useState<'all' | 'blue' | 'other' | 'person'>('all');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Sample Form State
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newBlueCount, setNewBlueCount] = useState(1);
  const [newOtherCount, setNewOtherCount] = useState(2);
  const [newPeopleCount, setNewPeopleCount] = useState(2);

  const handleCreateSample = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;

    const createdDetections = [];

    for (let i = 0; i < newBlueCount; i++) {
      createdDetections.push({
        id: `custom-blue-${i}`,
        type: 'car' as const,
        color: 'blue' as const,
        isBlueCar: true,
        box: { x: 20 + i * 25, y: 50, width: 22, height: 26 },
        confidence: 0.96,
        label: `Blue Car #${i + 1}`,
        colorScore: { blueScore: 0.98, otherScore: 0.02 }
      });
    }

    for (let i = 0; i < newOtherCount; i++) {
      createdDetections.push({
        id: `custom-other-${i}`,
        type: 'car' as const,
        color: 'red' as const,
        isBlueCar: false,
        box: { x: 50 + i * 20, y: 52, width: 22, height: 26 },
        confidence: 0.94,
        label: `Red Car #${i + 1}`,
        colorScore: { blueScore: 0.03, otherScore: 0.97 }
      });
    }

    for (let i = 0; i < newPeopleCount; i++) {
      createdDetections.push({
        id: `custom-person-${i}`,
        type: 'person' as const,
        box: { x: 80 + i * 5, y: 54, width: 5, height: 16 },
        confidence: 0.91,
        label: `Pedestrian #${i + 1}`
      });
    }

    const newSample: TrafficImageSample = {
      id: `custom-sample-${Date.now()}`,
      title: newTitle,
      url: newUrl,
      location: 'Custom Traffic Junction',
      timeOfDay: 'Daylight',
      weather: 'Clear',
      description: 'User-annotated custom traffic image added to dataset.',
      detections: createdDetections
    };

    if (onAddSample) {
      onAddSample(newSample);
    }
    setSelectedSample(newSample);
    setShowAddModal(false);
    setNewTitle('');
    setNewUrl('');
  };

  const totalBlueInDataset = samples.reduce(
    (acc, s) => acc + s.detections.filter((d) => d.type === 'car' && d.isBlueCar).length,
    0
  );
  const totalOtherInDataset = samples.reduce(
    (acc, s) => acc + s.detections.filter((d) => d.type === 'car' && !d.isBlueCar).length,
    0
  );
  const totalPeopleInDataset = samples.reduce(
    (acc, s) => acc + s.detections.filter((d) => d.type === 'person').length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            Labeled Traffic Signal Dataset Explorer
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Ground-truth annotated samples for custom object bounding box detection and car color classification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-4 py-2 rounded-lg text-xs font-mono">
            <span className="text-slate-700">
              Samples: <strong className="text-blue-600">{samples.length}</strong>
            </span>
            <span className="text-red-600 font-semibold">
              Blue Cars: <strong>{totalBlueInDataset}</strong>
            </span>
            <span className="text-blue-600 font-semibold">
              Other Cars: <strong>{totalOtherInDataset}</strong>
            </span>
            <span className="text-emerald-600 font-semibold">
              People: <strong>{totalPeopleInDataset}</strong>
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
          >
            <Plus className="w-4 h-4" /> Add Custom Labeled Sample
          </button>
        </div>
      </div>

      {/* Main Dataset Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List of Dataset Items (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            Dataset Samples ({samples.length})
          </h3>

          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {samples.map((s) => {
              const isSelected = selectedSample.id === s.id;
              const blueCount = s.detections.filter((d) => d.type === 'car' && d.isBlueCar).length;
              const otherCount = s.detections.filter((d) => d.type === 'car' && !d.isBlueCar).length;
              const peopleCount = s.detections.filter((d) => d.type === 'person').length;

              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSample(s)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-center gap-3 ${
                    isSelected
                      ? 'bg-blue-50 border-blue-600 ring-1 ring-blue-600'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <img src={s.url} alt={s.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 truncate">{s.title}</h4>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{s.location}</p>
                    <div className="mt-2 flex items-center gap-2 text-[10px] font-mono font-semibold">
                      <span className="text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                        {blueCount} Blue
                      </span>
                      <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                        {otherCount} Other
                      </span>
                      <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        {peopleCount} People
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Selected Sample Detail & Annotations (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-blue-600" /> {selectedSample.title}
              </h3>
              <p className="text-xs text-slate-500">{selectedSample.description}</p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-700 font-mono">
              <span className="bg-slate-50 px-2.5 py-1 rounded border border-slate-200 font-medium">
                Location: {selectedSample.location}
              </span>
            </div>
          </div>

          {/* Sample Image with Ground Truth Overlay Box Preview */}
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 max-h-[380px] flex items-center justify-center">
            <img src={selectedSample.url} alt={selectedSample.title} className="max-h-[360px] w-auto object-contain block" />

            {/* Render Ground Truth Bounding Boxes */}
            {selectedSample.detections.map((det) => {
              const isBlue = det.isBlueCar;
              let borderColor = '#10B981';
              let bgColor = 'rgba(16, 185, 129, 0.15)';
              let labelText = `Pedestrian`;

              if (det.type === 'car') {
                if (isBlue) {
                  borderColor = '#EF4444'; // Red Box for Blue Car
                  bgColor = 'rgba(239, 68, 68, 0.2)';
                  labelText = '🔴 GT: Blue Car';
                } else {
                  borderColor = '#3B82F6'; // Blue Box for Other Car
                  bgColor = 'rgba(59, 130, 246, 0.2)';
                  labelText = `🔵 GT: ${det.color ? det.color.toUpperCase() : 'OTHER'}`;
                }
              }

              return (
                <div
                  key={det.id}
                  className="absolute pointer-events-none rounded border-2 transition"
                  style={{
                    left: `${det.box.x}%`,
                    top: `${det.box.y}%`,
                    width: `${det.box.width}%`,
                    height: `${det.box.height}%`,
                    borderColor: borderColor,
                    backgroundColor: bgColor
                  }}
                >
                  <span
                    className="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[10px] font-bold text-white font-mono shadow"
                    style={{ backgroundColor: borderColor }}
                  >
                    {labelText}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Annotation Table */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Ground-Truth Bounding Box Annotations ({selectedSample.detections.length})
            </h4>

            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <table className="w-full text-left font-mono text-xs text-slate-700">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 text-[11px]">
                  <tr>
                    <th className="p-2.5">Object ID</th>
                    <th className="p-2.5">Type</th>
                    <th className="p-2.5">Car Color Label</th>
                    <th className="p-2.5">Rule Box Color</th>
                    <th className="p-2.5">Bounding Box [X, Y, W, H]</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {selectedSample.detections.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-blue-600">{d.id}</td>
                      <td className="p-2.5 uppercase font-semibold text-slate-800">{d.type}</td>
                      <td className="p-2.5">
                        {d.type === 'car' ? (
                          <span className={`font-bold ${d.isBlueCar ? 'text-red-600' : 'text-blue-600'}`}>
                            {d.color ? d.color.toUpperCase() : 'OTHER'}
                          </span>
                        ) : (
                          <span className="text-emerald-700 font-semibold">N/A (Pedestrian)</span>
                        )}
                      </td>
                      <td className="p-2.5">
                        {d.type === 'car' ? (
                          d.isBlueCar ? (
                            <span className="text-red-600 font-bold">🔴 Red Rectangle</span>
                          ) : (
                            <span className="text-blue-600 font-bold">🔵 Blue Rectangle</span>
                          )
                        ) : (
                          <span className="text-emerald-600 font-bold">🟢 Green Dashed</span>
                        )}
                      </td>
                      <td className="p-2.5 text-slate-500 text-[11px]">
                        [{d.box.x}%, {d.box.y}%, {d.box.width}%, {d.box.height}%]
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Adding Custom Labeled Sample */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md w-full shadow-xl text-slate-800">
            <h3 className="text-base font-bold text-slate-900 mb-1">Add Labeled Image to Dataset</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter custom traffic signal image details and bounding box counts.
            </p>

            <form onSubmit={handleCreateSample} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Sample Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Downtown Traffic Light #4"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Image URL:</label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/photo-..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-red-600 font-semibold mb-1">Blue Cars (Red Box):</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newBlueCount}
                    onChange={(e) => setNewBlueCount(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-blue-600 font-semibold mb-1">Other Cars (Blue Box):</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newOtherCount}
                    onChange={(e) => setNewOtherCount(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-emerald-600 font-semibold mb-1">People Count:</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newPeopleCount}
                    onChange={(e) => setNewPeopleCount(parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 shadow-xs"
                >
                  <Check className="w-4 h-4" /> Save to Dataset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
