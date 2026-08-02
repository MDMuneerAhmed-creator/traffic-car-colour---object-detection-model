import React, { useRef, useEffect, useState } from 'react';
import { DetectionObject, TrafficImageSample } from '../types';
import { analyzeImageWithAI } from '../ml/customModel';
import { Upload, Play, RefreshCw, Image as ImageIcon } from 'lucide-react';

interface ImagePreviewCanvasProps {
  currentSample: TrafficImageSample;
  samples: TrafficImageSample[];
  onSelectSample: (sample: TrafficImageSample) => void;
  activeDetections: DetectionObject[];
  onDetectionsChange: (dets: DetectionObject[]) => void;
  isProcessing: boolean;
  setIsProcessing: (val: boolean) => void;
}

export const ImagePreviewCanvas: React.FC<ImagePreviewCanvasProps> = ({
  currentSample,
  samples,
  onSelectSample,
  activeDetections,
  onDetectionsChange,
  isProcessing,
  setIsProcessing,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadedImageSrc, setUploadedImageSrc] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [hasDetected, setHasDetected] = useState<boolean>(false);

  // Draw image and bounding boxes on canvas whenever current image or detections change
  useEffect(() => {
    if (!uploadedImageSrc) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = uploadedImageSrc;

    img.onload = () => {
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 600;

      // Clear & draw base image
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      // Draw bounding boxes if detection has run
      if (hasDetected && activeDetections.length > 0) {
        activeDetections.forEach((det) => {
          const boxX = (det.box.x / 100) * w;
          const boxY = (det.box.y / 100) * h;
          const boxW = (det.box.width / 100) * w;
          const boxH = (det.box.height / 100) * h;

          ctx.save();

          let strokeColor = '#2563EB'; // Blue default
          let fillColor = 'rgba(37, 99, 235, 0.15)';
          let tagBg = '#2563EB';
          let labelText = '';

          const confPercent = Math.round((det.confidence || 0.92) * 100);

          if (det.type === 'car') {
            if (det.isBlueCar) {
              // Rule 2: RED bounding box for BLUE cars
              strokeColor = '#DC2626'; // Red
              fillColor = 'rgba(220, 38, 38, 0.18)';
              tagBg = '#DC2626';
              labelText = `Blue Car ${confPercent}%`;
            } else {
              // Rule 3: BLUE bounding box for ALL OTHER coloured cars
              strokeColor = '#2563EB'; // Blue
              fillColor = 'rgba(37, 99, 235, 0.18)';
              tagBg = '#2563EB';
              const colorName = det.color ? det.color.charAt(0).toUpperCase() + det.color.slice(1) : 'Other';
              labelText = `${colorName} Car ${confPercent}%`;
            }
          } else {
            // Rule 5: GREEN bounding box for People
            strokeColor = '#10B981'; // Green
            fillColor = 'rgba(16, 185, 129, 0.18)';
            tagBg = '#10B981';
            labelText = `Person ${confPercent}%`;
          }

          // Bounding box fill & outline
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = Math.max(3, Math.round(w / 250));
          ctx.fillStyle = fillColor;
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.strokeRect(boxX, boxY, boxW, boxH);

          // Bounding box label tag
          ctx.font = 'bold 14px sans-serif';
          const textMetrics = ctx.measureText(labelText);
          const textWidth = textMetrics.width + 14;
          const textHeight = 24;

          let tagY = boxY - textHeight;
          if (tagY < 0) tagY = boxY + 2;

          ctx.fillStyle = tagBg;
          ctx.beginPath();
          ctx.roundRect(boxX, tagY, textWidth, textHeight, 4);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(labelText, boxX + 7, tagY + 16);

          ctx.restore();
        });
      }
    };
  }, [uploadedImageSrc, activeDetections, hasDetected]);

  // Handle Detect button click
  const handleRunDetection = async () => {
    if (!uploadedImageSrc) {
      fileInputRef.current?.click();
      return;
    }

    setIsProcessing(true);
    setHasDetected(true);

    const tempImg = new Image();
    tempImg.crossOrigin = 'anonymous';
    tempImg.src = uploadedImageSrc;

    tempImg.onload = async () => {
      const offscreenCanvas = document.createElement('canvas');
      const dets = await analyzeImageWithAI(uploadedImageSrc, offscreenCanvas, tempImg);
      onDetectionsChange(dets);
      setIsProcessing(false);
    };

    tempImg.onerror = () => {
      setIsProcessing(false);
    };
  };

  // Handle Upload Image button click
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      setUploadedImageSrc(src);

      const tempImg = new Image();
      tempImg.crossOrigin = 'anonymous';
      tempImg.src = src;
      tempImg.onload = async () => {
        const offscreenCanvas = document.createElement('canvas');
        const dets = await analyzeImageWithAI(src, offscreenCanvas, tempImg);
        onDetectionsChange(dets);
        setHasDetected(true);
        setIsProcessing(false);
      };
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="pb-3 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Image Preview Area</h2>
        <p className="text-xs text-slate-500">
          Upload a traffic photo to analyze vehicle colors and detect pedestrians.
        </p>
      </div>

      {/* Large Image Preview Container */}
      <div className="relative border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center min-h-[380px] max-h-[500px]">
        {isProcessing && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs z-20 flex flex-col items-center justify-center text-white gap-3">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
            <p className="text-sm font-semibold">Running Deep Learning Detection Model...</p>
          </div>
        )}

        {!uploadedImageSrc ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-[380px] bg-slate-50 hover:bg-blue-50/40 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl flex flex-col items-center justify-center cursor-pointer transition p-6 text-center group"
          >
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-105 transition shadow-2xs">
              <Upload className="w-8 h-8" />
            </div>
            <p className="text-base font-bold text-slate-900 mb-1">Upload Image</p>
            <p className="text-xs text-slate-500 max-w-xs">
              Click to select or drag & drop a traffic image to detect car colors and pedestrians
            </p>
          </div>
        ) : (
          <div className="w-full h-full bg-slate-900 flex items-center justify-center relative">
            <canvas ref={canvasRef} className="max-h-[480px] w-auto max-w-full object-contain block" />

            {uploadedFileName && (
              <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-xs px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2 shadow-sm">
                <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
                <span className="truncate max-w-[200px] font-medium">{uploadedFileName}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons Underneath */}
      <div className="flex items-center gap-3 pt-2">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Upload Image Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="flex-1 py-3 px-4 rounded-xl border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 shadow-2xs transition disabled:opacity-50 cursor-pointer"
        >
          <Upload className="w-4 h-4 text-slate-600" />
          <span>Upload Image</span>
        </button>

        {/* Detect Button */}
        <button
          onClick={handleRunDetection}
          disabled={isProcessing}
          className="flex-1 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-50 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Detect</span>
        </button>
      </div>
    </div>
  );
};
