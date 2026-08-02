import React from 'react';
import { DetectionObject } from '../types';
import { Car, User } from 'lucide-react';

interface DetectionSummaryProps {
  detections: DetectionObject[];
  isProcessing?: boolean;
}

export const DetectionSummary: React.FC<DetectionSummaryProps> = ({
  detections,
  isProcessing = false,
}) => {
  const cars = detections.filter((d) => d.type === 'car');
  const blueCars = cars.filter((d) => d.isBlueCar);
  const otherCars = cars.filter((d) => !d.isBlueCar);
  const people = detections.filter((d) => d.type === 'person');

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Detection Summary
          </h2>
          {isProcessing && (
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 animate-pulse">
              Analyzing...
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {/* Total Cars */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Cars
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {cars.length}
              </p>
            </div>
            <div className="w-11 h-11 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-700 shadow-2xs">
              <Car className="w-6 h-6" />
            </div>
          </div>

          {/* Blue Cars */}
          <div className="bg-red-50/50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block"></span>
                Blue Cars
              </p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                {blueCars.length}
              </p>
              <p className="text-[11px] text-red-600 font-medium mt-0.5">
                RED Bounding Box
              </p>
            </div>
            <div className="w-11 h-11 bg-white border border-red-200 rounded-xl flex items-center justify-center text-red-600 shadow-2xs">
              <Car className="w-6 h-6" />
            </div>
          </div>

          {/* Other Colour Cars */}
          <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block"></span>
                Other Colour Cars
              </p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {otherCars.length}
              </p>
              <p className="text-[11px] text-blue-600 font-medium mt-0.5">
                BLUE Bounding Box
              </p>
            </div>
            <div className="w-11 h-11 bg-white border border-blue-200 rounded-xl flex items-center justify-center text-blue-600 shadow-2xs">
              <Car className="w-6 h-6" />
            </div>
          </div>

          {/* People Detected */}
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block"></span>
                People Detected
              </p>
              <p className="text-3xl font-bold text-emerald-700 mt-1">
                {people.length}
              </p>
              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                GREEN Bounding Box
              </p>
            </div>
            <div className="w-11 h-11 bg-white border border-emerald-200 rounded-xl flex items-center justify-center text-emerald-700 shadow-2xs">
              <User className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Colour Rule Legend Footer */}
      <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1.5">
        <p className="font-semibold text-slate-700">Bounding Box Rules:</p>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-red-600 rounded-xs inline-block"></span>
          <span>Blue cars → <strong>RED rectangle</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-600 rounded-xs inline-block"></span>
          <span>Other car colours → <strong>BLUE rectangle</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-emerald-600 rounded-xs inline-block"></span>
          <span>People → <strong>GREEN rectangle</strong></span>
        </div>
      </div>
    </div>
  );
};

