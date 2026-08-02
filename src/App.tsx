import { useState } from 'react';
import { SAMPLE_TRAFFIC_IMAGES } from './data/sampleDataset';
import { TrafficImageSample, DetectionObject } from './types';
import { Header } from './components/Header';
import { DetectionSummary } from './components/DetectionSummary';
import { ImagePreviewCanvas } from './components/ImagePreviewCanvas';

export default function App() {
  const [samples] = useState<TrafficImageSample[]>(SAMPLE_TRAFFIC_IMAGES);
  const [currentSample, setCurrentSample] = useState<TrafficImageSample>(SAMPLE_TRAFFIC_IMAGES[0]);
  const [activeDetections, setActiveDetections] = useState<DetectionObject[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleSelectSample = (sample: TrafficImageSample) => {
    setCurrentSample(sample);
    setActiveDetections(sample.detections);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Header */}
      <Header />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDE: Image Preview Area + Upload/Detect Buttons */}
          <div className="lg:col-span-8">
            <ImagePreviewCanvas
              currentSample={currentSample}
              samples={samples}
              onSelectSample={handleSelectSample}
              activeDetections={activeDetections}
              onDetectionsChange={setActiveDetections}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          </div>

          {/* RIGHT SIDE: Detection Summary Cards */}
          <div className="lg:col-span-4">
            <DetectionSummary
              detections={activeDetections}
              isProcessing={isProcessing}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
