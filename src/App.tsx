import { useCallback, useEffect, useRef, useState } from 'react';
import { PastoralHUD } from './components/PastoralHUD';
import { PastoralEngine } from './game/PastoralEngine';
import type { CropId, FloatingItem, GameHudState, ModalInfo, WeatherMode } from './game/types';

const INITIAL_HUD: GameHudState = {
  coins: 120,
  food: 0,
  prosperity: 100,
  mansionStage: 1,
  selectedCrop: 'cabbage',
  weather: 'clear',
  guests: { guanyu: false, zhangfei: false, zhugeliang: false },
  guestCount: 0,
  chickenCount: 3,
  maxChickens: 12,
  nextChickenCost: 60,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PastoralEngine | null>(null);
  const floatIdRef = useRef(0);

  const [hud, setHud] = useState<GameHudState>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [photoMode, setPhotoMode] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [photoNotice, setPhotoNotice] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalInfo | null>(null);
  const [floatingItems, setFloatingItems] = useState<FloatingItem[]>([]);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new PastoralEngine(container, {
      onHudChange: (nextState) => setHud(nextState),
      onFloatingText: (x, y, text, isGold) => {
        const id = ++floatIdRef.current;
        setFloatingItems((prev) => [...prev.slice(-14), { id, x, y, text, isGold }]);
        window.setTimeout(() => {
          setFloatingItems((prev) => prev.filter((item) => item.id !== id));
        }, 1350);
      },
      onOpenModal: (nextModal) => setModal(nextModal),
      onWebGLStatus: (available) => setWebglReady(available),
    });

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    if (!engineRef.current) return;
    setMuted(engineRef.current.toggleMute());
  }, []);

  const handleSelectCrop = useCallback((crop: CropId) => {
    engineRef.current?.setSelectedCrop(crop);
  }, []);

  const handleSelectWeather = useCallback((weather: WeatherMode) => {
    engineRef.current?.setWeather(weather);
  }, []);

  const handleCycleWeather = useCallback(() => {
    engineRef.current?.cycleWeather();
  }, []);

  const handleFarmAll = useCallback(() => {
    engineRef.current?.farmAll();
  }, []);

  const handleBuyChicken = useCallback(() => {
    engineRef.current?.buyChicken();
  }, []);

  const handleInviteGuest = useCallback(() => {
    engineRef.current?.inviteNextGuest();
  }, []);

  const handleUpgradeMansion = useCallback(() => {
    engineRef.current?.upgradeMansion();
  }, []);

  const handleResetCamera = useCallback(() => {
    engineRef.current?.resetCamera();
  }, []);

  const handleToggleDock = useCallback(() => {
    setDockCollapsed((prev) => !prev);
  }, []);

  const handleTogglePhotoMode = useCallback(() => {
    setPhotoMode((prev) => !prev);
    setPhotoNotice(null);
  }, []);

  const handleCapturePhoto = useCallback(() => {
    const dataUrl = engineRef.current?.captureScreenshot();
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 180);

    if (dataUrl) {
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      link.href = dataUrl;
      link.download = `世外桃源留影-${stamp}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setPhotoNotice('📸 已拍攝並下載「世外桃源留影」');
      window.setTimeout(() => setPhotoNotice(null), 2400);
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    setModal(null);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-gradient-to-b from-[#cfe8e0] to-[#f5ebd6]">
      {/* Dedicated isolated WebGL canvas container */}
      <div ref={mountRef} className="fixed inset-0 h-full w-full" />

      {/* Graceful fallback if WebGL is unavailable */}
      {!webglReady && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#f5ebd6]/95 p-6 text-center">
          <div className="max-w-md rounded-2xl border-2 border-[#8c5a32] bg-[#faf3e3] p-6 shadow-xl">
            <div className="mb-2 inline-block rounded bg-[#b83227] px-3 py-1 text-xs font-bold text-[#fff8eb]">
              世外桃源提示
            </div>
            <h2 className="mb-2 text-lg font-black text-[#4a2e1b]">
              無法啟動 3D 繪圖環境 (WebGL)
            </h2>
            <p className="text-sm leading-relaxed text-[#6b4323]">
              請確認瀏覽器已開啟硬體加速或 WebGL 支援，然後重新整理頁面即可進入三國田園山居。
            </p>
          </div>
        </div>
      )}

      {/* Pastoral HUD, Weather Controls & Photo Mode */}
      <PastoralHUD
        hud={hud}
        muted={muted}
        dockCollapsed={dockCollapsed}
        photoMode={photoMode}
        flashActive={flashActive}
        photoNotice={photoNotice}
        modal={modal}
        floatingItems={floatingItems}
        onToggleMute={handleToggleMute}
        onToggleDock={handleToggleDock}
        onTogglePhotoMode={handleTogglePhotoMode}
        onCapturePhoto={handleCapturePhoto}
        onSelectCrop={handleSelectCrop}
        onSelectWeather={handleSelectWeather}
        onCycleWeather={handleCycleWeather}
        onFarmAll={handleFarmAll}
        onBuyChicken={handleBuyChicken}
        onInviteGuest={handleInviteGuest}
        onUpgradeMansion={handleUpgradeMansion}
        onResetCamera={handleResetCamera}
        onCloseModal={handleCloseModal}
      />
    </main>
  );
}
