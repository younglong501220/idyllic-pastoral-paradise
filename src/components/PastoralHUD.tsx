import React, { useEffect } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Flower2,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CROPS,
  GUEST_ORDER,
  MANSION_STAGES,
  WEATHER_CYCLE,
  WEATHER_SPECS,
  type CropId,
  type FloatingItem,
  type GameHudState,
  type ModalInfo,
  type WeatherMode,
} from '../game/types';

interface PastoralHUDProps {
  hud: GameHudState;
  muted: boolean;
  dockCollapsed: boolean;
  photoMode: boolean;
  flashActive: boolean;
  photoNotice: string | null;
  modal: ModalInfo | null;
  floatingItems: FloatingItem[];
  onToggleMute: () => void;
  onToggleDock: () => void;
  onTogglePhotoMode: () => void;
  onCapturePhoto: () => void;
  onSelectCrop: (crop: CropId) => void;
  onSelectWeather: (weather: WeatherMode) => void;
  onCycleWeather: () => void;
  onFarmAll: () => void;
  onBuyChicken: () => void;
  onInviteGuest: () => void;
  onUpgradeMansion: () => void;
  onResetCamera: () => void;
  onCloseModal: () => void;
}

const CROP_ICONS: Record<CropId, string> = {
  cabbage: '🥬',
  pumpkin: '🎃',
  lingzhi: '🍄',
};

const WEATHER_ICONS: Record<WeatherMode, React.ReactNode> = {
  clear: <Sun className="h-3.5 w-3.5" />,
  rain: <CloudRain className="h-3.5 w-3.5" />,
  blossom: <Flower2 className="h-3.5 w-3.5" />,
};

export const PastoralHUD: React.FC<PastoralHUDProps> = ({
  hud,
  muted,
  dockCollapsed,
  photoMode,
  flashActive,
  photoNotice,
  modal,
  floatingItems,
  onToggleMute,
  onToggleDock,
  onTogglePhotoMode,
  onCapturePhoto,
  onSelectCrop,
  onSelectWeather,
  onCycleWeather,
  onFarmAll,
  onBuyChicken,
  onInviteGuest,
  onUpgradeMansion,
  onResetCamera,
  onCloseModal,
}) => {
  const stageInfo = MANSION_STAGES[hud.mansionStage];
  const weatherSpec = WEATHER_SPECS[hud.weather];
  const nextGuest = GUEST_ORDER.find((g) => !hud.guests[g.id]) ?? null;
  const activeGuests = GUEST_ORDER.filter((g) => hud.guests[g.id]);

  const chickenMaxed = hud.chickenCount >= hud.maxChickens;
  const canBuyChicken = !chickenMaxed && hud.coins >= hud.nextChickenCost;
  const canInviteGuest = nextGuest !== null && hud.coins >= nextGuest.cost;
  const canUpgradeMansion = stageInfo.nextCost !== null && hud.coins >= stageInfo.nextCost;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modal) {
          onCloseModal();
        } else if (photoMode) {
          onTogglePhotoMode();
        }
      } else if ((e.key === 'h' || e.key === 'H') && !modal && !photoMode) {
        onToggleDock();
      } else if ((e.key === 'p' || e.key === 'P') && !modal) {
        onTogglePhotoMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, photoMode, onCloseModal, onToggleDock, onTogglePhotoMode]);

  return (
    <>
      {/* Camera Flash Effect Layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-200 ${
          flashActive ? 'opacity-85' : 'opacity-0'
        }`}
      />

      {/* Photo Mode Viewfinder Frame */}
      {photoMode && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-5 sm:p-8">
          {/* Viewfinder Frame Overlay */}
          <div className="relative h-full w-full">
            {/* Rule-of-thirds hairline grid */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/15" />
              <div className="border-r border-b border-white/15" />
              <div className="border-b border-white/15" />
              <div className="border-r border-b border-white/15" />
              <div className="border-r border-b border-white/15" />
              <div className="border-b border-white/15" />
              <div className="border-r border-white/15" />
              <div className="border-r border-white/15" />
              <div />
            </div>

            {/* Center Focus Reticle */}
            <div className="absolute top-1/2 left-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2">
              <div className="absolute top-1/2 left-0 h-px w-2.5 bg-white/70" />
              <div className="absolute top-1/2 right-0 h-px w-2.5 bg-white/70" />
              <div className="absolute top-0 left-1/2 h-2.5 w-px bg-white/70" />
              <div className="absolute bottom-0 left-1/2 h-2.5 w-px bg-white/70" />
            </div>

            {/* Viewfinder Corner Brackets */}
            <div className="absolute top-0 left-0 h-8 w-8 border-t-[3px] border-l-[3px] border-white/90 drop-shadow" />
            <div className="absolute top-0 right-0 h-8 w-8 border-t-[3px] border-r-[3px] border-white/90 drop-shadow" />
            <div className="absolute bottom-0 left-0 h-8 w-8 border-b-[3px] border-l-[3px] border-white/90 drop-shadow" />
            <div className="absolute right-0 bottom-0 h-8 w-8 border-r-[3px] border-b-[3px] border-white/90 drop-shadow" />

            {/* Top-left subtle viewfinder caption */}
            <div className="absolute top-3 left-4 rounded bg-[#2a190d]/55 px-2.5 py-1 text-xs font-bold tracking-wider text-[#fff8eb]">
              世外桃源留影 · {stageInfo.name} · {weatherSpec.label}
            </div>

            {/* Photo captured notice */}
            {photoNotice && (
              <div className="absolute top-3 right-4 rounded bg-[#b83227]/90 px-3 py-1 text-xs font-bold text-[#fff8eb] shadow">
                {photoNotice}
              </div>
            )}

            {/* Minimal Bottom Shutter Bar */}
            <div className="pointer-events-auto absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/30 bg-[#2a190d]/75 px-3.5 py-2 shadow-xl">
              <button
                type="button"
                onClick={onCycleWeather}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[#fff8eb] transition hover:bg-white/20"
              >
                {WEATHER_ICONS[hud.weather]}
                <span>{weatherSpec.label}</span>
              </button>

              <button
                type="button"
                onClick={onCapturePhoto}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#fff8eb]/80 bg-[#b83227] px-4 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#fff8eb] shadow transition hover:brightness-110 active:scale-95"
              >
                <Camera className="h-4 w-4" />
                <span>快門拍照</span>
              </button>

              <button
                type="button"
                onClick={onTogglePhotoMode}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[#fff8eb] transition hover:bg-white/20"
              >
                <X className="h-3.5 w-3.5" />
                <span>退出 (Esc)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Standard Game HUD (hidden in Photo Mode) */}
      {!photoMode && (
        <>
          {/* 3D Floating Feedback Layer */}
          <div className="pointer-events-none fixed inset-0 z-25 overflow-hidden">
            {floatingItems.map((item) => (
              <div
                key={item.id}
                style={{ left: `${item.x}px`, top: `${item.y}px` }}
                className={`animate-float-up absolute whitespace-nowrap font-black tracking-wide [text-shadow:0_2px_4px_rgba(74,46,27,0.88),0_0_2px_#4a2e1b] ${
                  item.isGold ? 'text-base text-[#ffe26a]' : 'text-sm text-[#fff8e7]'
                }`}
              >
                {item.text}
              </div>
            ))}
          </div>

          {/* Top Xuan-Paper HUD Bar */}
          <header className="pointer-events-none fixed top-3.5 right-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2.5">
            <div className="pointer-events-auto flex items-center gap-2.5 rounded-[14px] border-2 border-[#8c5a32] bg-[#faf3e3]/95 px-3.5 py-2 shadow-[0_6px_16px_rgba(74,46,27,0.18),inset_0_0_0_2px_rgba(212,174,118,0.4)]">
              <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-md bg-[#b83227] text-sm font-black tracking-wider text-[#fff8eb] shadow-[inset_0_0_0_2px_rgba(255,248,235,0.55)]">
                隱居
              </div>
              <div>
                <h1 className="m-0 text-[15px] leading-tight font-extrabold text-[#522d16]">
                  刃與三國：世外桃源田園篇
                </h1>
                <p className="m-0 hidden text-[11px] text-[#8c5a32] sm:block">
                  別人在三國征戰沙場，我在山林養雞種菜蓋大宅
                </p>
              </div>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-[14px] border-2 border-[#8c5a32] bg-[#faf3e3]/95 px-3 py-1.5 shadow-[0_6px_16px_rgba(74,46,27,0.18),inset_0_0_0_2px_rgba(212,174,118,0.4)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[13px] font-bold text-[#4a2e1b]">
                <span className="whitespace-nowrap">
                  🪙 田園銅錢{' '}
                  <span className="font-black text-[#b83227] tabular-nums">{hud.coins}</span>
                </span>
                <span aria-hidden="true" className="text-[#c9a673]">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  🥚 糧食雞蛋{' '}
                  <span className="font-black text-[#b83227] tabular-nums">{hud.food}</span>
                </span>
                <span aria-hidden="true" className="text-[#c9a673]">
                  ·
                </span>
                <span className="whitespace-nowrap">
                  ✨ 繁榮度{' '}
                  <span className="font-black text-[#b83227] tabular-nums">{hud.prosperity}</span>
                </span>
                <span aria-hidden="true" className="hidden text-[#c9a673] md:inline">
                  ·
                </span>
                <span className="hidden whitespace-nowrap md:inline">
                  🏯 <span className="font-black text-[#b83227]">{stageInfo.name}</span>
                </span>
                <span aria-hidden="true" className="hidden text-[#c9a673] sm:inline">
                  ·
                </span>
                <span className="hidden whitespace-nowrap sm:inline">
                  ⚔️ 名將{' '}
                  <span className="font-black text-[#b83227] tabular-nums">{hud.guestCount}/3</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onTogglePhotoMode}
                  title="進入拍照模式 (P)"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 border-[#6b3f1d] bg-gradient-to-b from-[#f3dec0] to-[#dfc094] px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[#4a2e1b] shadow-[0_3px_8px_rgba(74,46,27,0.16)] transition-transform duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>拍照模式</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-[#fff7e6] shadow-[0_3px_8px_rgba(74,46,27,0.22)] transition-transform duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 ${
                    muted
                      ? 'border-[#46403a] bg-gradient-to-b from-[#8b8378] to-[#635c53]'
                      : 'border-[#4e2d13] bg-gradient-to-b from-[#9a6539] to-[#744722]'
                  }`}
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  <span>{muted ? '靜音' : '田園音效'}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Subtle Guide Strip */}
          {!dockCollapsed && (
            <div className="pointer-events-none fixed top-[74px] left-1/2 z-15 hidden -translate-x-1/2 rounded-full bg-[#4a2e1b]/82 px-4 py-1 text-xs tracking-wide whitespace-nowrap text-[#fff7e6] shadow-md lg:block">
              拖曳旋轉 360° 視角 · 滾輪縮放 · 點擊農田/雞蛋/錦囊互動 · 切換「細雨/落英」享天時增益
            </div>
          )}

          {/* Collapsible Unified Bottom Control Dock */}
          <div className="pointer-events-none fixed bottom-3.5 left-1/2 z-20 flex max-w-[96vw] -translate-x-1/2 flex-col items-center gap-1.5">
            {/* Utility Toggle Strip */}
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onToggleDock}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#8c5a32] bg-[#faf3e3]/95 px-3 py-1 text-[11px] font-bold whitespace-nowrap text-[#522d16] shadow-sm transition hover:bg-[#f2e4c7]"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>展開操作列 (H)</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>收起操作列 (H)</span>
                  </>
                )}
              </button>

              {/* Quick Weather Cycle Control */}
              <div className="inline-flex items-center gap-1 rounded-full border border-[#8c5a32] bg-[#faf3e3]/95 p-0.5 shadow-sm">
                {WEATHER_CYCLE.map((mode) => {
                  const spec = WEATHER_SPECS[mode];
                  const isActive = hud.weather === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSelectWeather(mode)}
                      title={spec.effect}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-colors ${
                        isActive
                          ? mode === 'rain'
                            ? 'bg-[#3d7a8a] text-[#fff8eb]'
                            : mode === 'blossom'
                              ? 'bg-[#c95b76] text-[#fff8eb]'
                              : 'bg-[#b83227] text-[#fff8eb]'
                          : 'text-[#6b4323] hover:bg-[#f2e4c7]'
                      }`}
                    >
                      {WEATHER_ICONS[mode]}
                      <span>{spec.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onResetCamera}
                title="重置鏡頭視角"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#8c5a32] bg-[#faf3e3]/95 px-3 py-1 text-[11px] font-bold whitespace-nowrap text-[#522d16] shadow-sm transition hover:bg-[#f2e4c7]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>重置視角</span>
              </button>
            </div>

            {!dockCollapsed && (
              <div className="pointer-events-auto flex flex-col items-center gap-2">
                {/* Active Weather & Three Kingdoms Guests Buff Line */}
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-[#8c5a32]/80 bg-[#faf3e3]/95 px-3.5 py-1 text-[11px] font-bold text-[#522d16] shadow-sm">
                  <span className="whitespace-nowrap">
                    {weatherSpec.shortLabel}{' '}
                    <span className="font-normal text-[#7a4e2a]">({weatherSpec.effect})</span>
                  </span>
                  {activeGuests.map((g) => (
                    <React.Fragment key={g.id}>
                      <span aria-hidden="true" className="text-[#c9a673]">
                        |
                      </span>
                      <span className="whitespace-nowrap">
                        ⚔️ {g.name} <span className="font-normal text-[#7a4e2a]">({g.role})</span>
                      </span>
                    </React.Fragment>
                  ))}
                </div>

                {/* Crop Selector */}
                <div className="flex flex-wrap justify-center gap-1.5 rounded-full border-2 border-[#8c5a32] bg-[#faf3e3]/95 px-2 py-1 shadow-[0_4px_12px_rgba(74,46,27,0.18)]">
                  {(Object.keys(CROPS) as CropId[]).map((cropId) => {
                    const spec = CROPS[cropId];
                    const isActive = hud.selectedCrop === cropId;
                    return (
                      <button
                        key={cropId}
                        type="button"
                        onClick={() => onSelectCrop(cropId)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap transition-all duration-150 ${
                          isActive
                            ? 'bg-[#b83227] text-[#fff8eb] shadow-[0_2px_6px_rgba(184,50,39,0.35)]'
                            : 'text-[#6b4323] hover:bg-[#f2e4c7]'
                        }`}
                      >
                        {CROP_ICONS[cropId]} {spec.name} ({spec.cost}幣)
                      </button>
                    );
                  })}
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap justify-center gap-2 rounded-[18px] border-2 border-[#8c5a32] bg-[#faf3e3]/95 px-3 py-2 shadow-[0_8px_24px_rgba(74,46,27,0.25),inset_0_0_0_2px_rgba(212,174,118,0.4)]">
                  <button
                    type="button"
                    onClick={onFarmAll}
                    className="flex min-w-[122px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-[#7c1f17] bg-gradient-to-b from-[#d64f42] to-[#b43125] px-3.5 py-2 text-[#fff8eb] shadow-[0_3px_0_#7c1f17] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_5px_0_#7c1f17] hover:brightness-105 active:translate-y-0.5 active:shadow-[0_1px_0_#7c1f17]"
                  >
                    <span className="text-[13px] font-extrabold whitespace-nowrap">
                      🌱 一鍵播種 / 收成
                    </span>
                    <span className="mt-0.5 text-[11px] whitespace-nowrap opacity-90">
                      自動照料空田與熟果
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onBuyChicken}
                    disabled={!canBuyChicken}
                    className="flex min-w-[122px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-[#6b3f1d] bg-gradient-to-b from-[#f3dec0] to-[#dfc094] px-3.5 py-2 text-[#4a2e1b] shadow-[0_3px_0_#8c5a32] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_5px_0_#8c5a32] hover:brightness-105 active:translate-y-0.5 active:shadow-[0_1px_0_#8c5a32] disabled:cursor-not-allowed disabled:opacity-60 disabled:grayscale-[0.3] disabled:hover:translate-y-0"
                  >
                    <span className="text-[13px] font-extrabold whitespace-nowrap">
                      🐔 購買小雞
                    </span>
                    <span className="mt-0.5 text-[11px] whitespace-nowrap opacity-90">
                      {chickenMaxed
                        ? `雞舍已滿員 (${hud.chickenCount}/${hud.maxChickens})`
                        : `花費 ${hud.nextChickenCost} 銅錢 (${hud.chickenCount}/${hud.maxChickens})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onInviteGuest}
                    disabled={!canInviteGuest}
                    className="flex min-w-[122px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-[#6b3f1d] bg-gradient-to-b from-[#f3dec0] to-[#dfc094] px-3.5 py-2 text-[#4a2e1b] shadow-[0_3px_0_#8c5a32] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_5px_0_#8c5a32] hover:brightness-105 active:translate-y-0.5 active:shadow-[0_1px_0_#8c5a32] disabled:cursor-not-allowed disabled:opacity-60 disabled:grayscale-[0.3] disabled:hover:translate-y-0"
                  >
                    <span className="text-[13px] font-extrabold whitespace-nowrap">
                      🏮 邀請名將做客
                    </span>
                    <span className="mt-0.5 text-[11px] whitespace-nowrap opacity-90">
                      {nextGuest ? nextGuest.shortLabel : '三位名將皆已齊聚'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onUpgradeMansion}
                    disabled={!canUpgradeMansion}
                    className="flex min-w-[122px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-[#8f6310] bg-gradient-to-b from-[#f4cf6a] to-[#d89f2c] px-3.5 py-2 text-[#4a2b08] shadow-[0_3px_0_#8f6310] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_5px_0_#8f6310] hover:brightness-105 active:translate-y-0.5 active:shadow-[0_1px_0_#8f6310] disabled:cursor-not-allowed disabled:opacity-60 disabled:grayscale-[0.3] disabled:hover:translate-y-0"
                  >
                    <span className="text-[13px] font-extrabold whitespace-nowrap">
                      🏯 擴建大宅升級
                    </span>
                    <span className="mt-0.5 text-[11px] whitespace-nowrap opacity-90">
                      {stageInfo.nextCost
                        ? `${stageInfo.nextName} (${stageInfo.nextCost}幣)`
                        : '已建成世外桃源大宅'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Xuan-Paper Celebratory Modal */}
      {modal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a190d]/55 p-4"
        >
          <div className="animate-modal-bounce w-full max-w-[440px] rounded-[20px] border-4 border-[#8c5a32] bg-[#fbf4e4] p-6 text-center shadow-[0_20px_50px_rgba(35,18,7,0.45),inset_0_0_0_3px_#e3c99b]">
            <div className="mb-2.5 inline-block rounded-md bg-[#b83227] px-3.5 py-1 text-[13px] font-extrabold text-[#fff8eb]">
              {modal.seal}
            </div>
            <h2 className="my-1 mb-2.5 text-[22px] font-black text-[#4a2e1b]">{modal.title}</h2>
            <p className="mb-4.5 rounded-xl border border-dashed border-[#b98e55] bg-[#f3e6cc] px-3.5 py-3 text-[15px] leading-relaxed text-[#5e3d26]">
              {modal.body}
            </p>
            <button
              type="button"
              onClick={onCloseModal}
              className="cursor-pointer rounded-xl border-2 border-[#7c1f17] bg-gradient-to-b from-[#d64f42] to-[#b43125] px-7 py-2.5 text-[15px] font-extrabold text-[#fff8eb] shadow-[0_3px_0_#7c1f17] transition hover:brightness-105 active:translate-y-0.5"
            >
              繼續悠閒種田
            </button>
          </div>
        </div>
      )}
    </>
  );
};
