import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PRESET_QR_LOCATIONS } from '../data/categories';
import {
  QrCode,
  X,
  Camera,
  MapPin,
  Sparkles,
  ArrowRight,
  CreditCard,
  MonitorPlay,
  Wrench,
  Wifi,
  Home,
  Check,
} from 'lucide-react';

export const QRScannerModal: React.FC = () => {
  const {
    isQrModalOpen,
    setIsQrModalOpen,
    setIsCreateModalOpen,
    setPrefillComplaintData,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'preset' | 'camera'>('preset');
  const [selectedTag, setSelectedTag] = useState<string>(PRESET_QR_LOCATIONS[0].id);

  if (!isQrModalOpen) return null;

  const handleApplyPreset = (qrItem: any) => {
    setPrefillComplaintData({
      category: qrItem.category,
      subcategory: qrItem.subcategory,
      building: qrItem.building,
      location: qrItem.floor,
      qrCodeTag: qrItem.id,
      isVending: qrItem.isVending,
      machineId: qrItem.machineId,
      title: qrItem.isVending
        ? `Payment / Dispensing failure on ${qrItem.name}`
        : `Infrastructure report for ${qrItem.name}`,
    });

    setIsQrModalOpen(false);
    setIsCreateModalOpen(true);
    showToast(`QR Code ${qrItem.id} loaded! Location and category pre-filled.`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl my-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5 sm:p-7 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                QR Scan-to-Report
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Instant location-tagged reporting for campus points
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsQrModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="mt-4 flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('preset')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
              activeTab === 'preset'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            Campus Preset QR Tags
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              activeTab === 'camera'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Camera Scanner (Simulated)</span>
          </button>
        </div>

        {activeTab === 'preset' ? (
          <div className="mt-4 space-y-2.5">
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Select any pre-mapped campus QR code below to simulate scanning physical tags on vending machines, lecture halls, or hostel washrooms:
            </p>

            <div className="space-y-2 max-h-72 overflow-y-auto p-1">
              {PRESET_QR_LOCATIONS.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedTag(item.id)}
                  className={`p-3 rounded-2xl border transition cursor-pointer flex items-start justify-between gap-3 ${
                    selectedTag === item.id
                      ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {item.isVending ? (
                        <CreditCard className="w-4 h-4" />
                      ) : item.category.includes('projector') ? (
                        <MonitorPlay className="w-4 h-4" />
                      ) : item.category.includes('washroom') ? (
                        <Wrench className="w-4 h-4" />
                      ) : (
                        <MapPin className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                          {item.id}
                        </span>
                        {item.isVending && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            Direct Refund Flow
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.building} • {item.floor}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApplyPreset(item);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs shrink-0 self-center"
                  >
                    <span>Scan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 text-center">
            <div className="relative w-48 h-48 border-2 border-indigo-500 rounded-2xl flex items-center justify-center bg-black/5 dark:bg-black/30 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent animate-pulse"></div>
              <QrCode className="w-24 h-24 text-slate-400 dark:text-slate-600" />
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-indigo-500"></div>
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-indigo-500"></div>
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-indigo-500"></div>
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-indigo-500"></div>
            </div>

            <p className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Align campus asset QR code inside frame
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
              Simulates real-world scan using device camera or pre-configured physical stickers.
            </p>

            <button
              type="button"
              onClick={() => handleApplyPreset(PRESET_QR_LOCATIONS[0])}
              className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow transition active:scale-95"
            >
              Simulate Scan: Vending Machine #02
            </button>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Notice: Only scanned items with authorized campus stickers are verified.</span>
          <button
            onClick={() => {
              setIsQrModalOpen(false);
              setIsCreateModalOpen(true);
            }}
            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Manual entry fallback →
          </button>
        </div>
      </div>
    </div>
  );
};
