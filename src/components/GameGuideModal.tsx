import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Download, Sparkles, X } from 'lucide-react';
import { GUIDE_MARKDOWN, GUIDE_SECTIONS } from '../data/guideContent';
import { playPop } from '../utils/sound';

interface GameGuideModalProps {
  onClose: () => void;
}

export const GameGuideModal: React.FC<GameGuideModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleDownloadGuide = () => {
    playPop(660);
    const blob = new Blob([GUIDE_MARKDOWN], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '卡皮巴拉樂園島-遊戲教學.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  const visibleSections =
    activeTab === 'all'
      ? GUIDE_SECTIONS
      : GUIDE_SECTIONS.filter((section) => section.id === activeTab);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2618]/45 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-[30px] bg-[#FFFDF7] border-4 border-[#FFE082] shadow-[0_14px_38px_rgba(92,64,51,0.22)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-[#FFF6D6] border-b-2 border-[#F5DF99]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFE082] flex items-center justify-center text-[#5C4033] shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="guide-modal-title"
                className="text-lg sm:text-xl font-black text-[#4A3022] leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                遊戲教學手冊
              </h2>
              <p className="text-xs font-semibold text-[#7A5947]">
                親子操作指南與各關卡玩法說明
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadGuide}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#8AD1A3] hover:bg-[#77C492] border-2 border-[#5CA876] text-[#1D4229] font-extrabold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-transform"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>已下載教學檔</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 shrink-0" />
                  <span>下載教學檔 (.md)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                playPop(480);
                onClose();
              }}
              aria-label="關閉教學視窗"
              className="w-11 h-11 rounded-2xl bg-white border-2 border-[#E6D2A2] text-[#5C4033] hover:bg-[#FFF3CC] flex items-center justify-center active:scale-95 transition-transform"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto px-4 sm:px-6 py-2.5 bg-[#FFF9EB] border-b border-[#F2E3BE] shrink-0">
          <button
            type="button"
            onClick={() => {
              playPop(540);
              setActiveTab('all');
            }}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border-2 transition-colors ${
              activeTab === 'all'
                ? 'bg-[#5C4033] text-white border-[#5C4033]'
                : 'bg-white text-[#5C4033] border-[#E8D7B0] hover:bg-[#FFF2CC]'
            }`}
          >
            全部章節
          </button>

          {GUIDE_SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => {
                playPop(540);
                setActiveTab(section.id);
              }}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border-2 transition-colors ${
                activeTab === section.id
                  ? 'bg-[#5C4033] text-white border-[#5C4033]'
                  : 'bg-white text-[#5C4033] border-[#E8D7B0] hover:bg-[#FFF2CC]'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
          {visibleSections.map((section) => (
            <section
              key={section.id}
              className={`rounded-3xl border-2 ${section.accentBorder} ${section.accentBg} p-4 sm:p-5 space-y-3`}
            >
              <div>
                <h3
                  className="text-base sm:text-lg font-black text-[#4A3022]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {section.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-[#6F5242] mt-0.5">
                  {section.subtitle}
                </p>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {section.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 border border-[#E7D8B6] text-xs font-bold text-[#4A3022]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E09F3E] shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>

              {/* Steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {section.steps.map((step) => (
                  <div
                    key={step.heading}
                    className="rounded-2xl bg-white/95 border border-[#EADCC0] p-3.5"
                  >
                    <div className="text-sm font-extrabold text-[#4A3022] mb-1">
                      {step.heading}
                    </div>
                    <p className="text-xs sm:text-sm text-[#5C4033] leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Piano Keyboard Shortcuts */}
              {section.shortcuts && (
                <div className="rounded-2xl bg-white/95 border border-[#C7E0FA] p-3.5 space-y-2">
                  <div className="text-xs sm:text-sm font-extrabold text-[#2F4D6B]">
                    電腦鍵盤快捷彈奏（黑白鋼琴模式適用）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {section.shortcuts.map((shortcut) => (
                      <div
                        key={shortcut.key}
                        className="flex flex-col gap-0.5 rounded-xl bg-[#F4F9FF] px-3 py-2 border border-[#DCEBFA]"
                      >
                        <code className="text-xs sm:text-sm font-black text-[#264E73] tracking-wider">
                          {shortcut.key}
                        </code>
                        <span className="text-xs font-semibold text-[#516B82]">
                          {shortcut.note}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mode Comparison */}
              {section.modeTip && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div className="rounded-2xl bg-[#EEFBF1] border border-[#B5E5C2] px-3.5 py-2.5 text-[#265434]">
                    <span className="font-black">輕鬆模式：</span>
                    {section.modeTip.easy}
                  </div>
                  <div className="rounded-2xl bg-[#FFF4DF] border border-[#F5CA7D] px-3.5 py-2.5 text-[#664112]">
                    <span className="font-black">挑戰模式：</span>
                    {section.modeTip.challenge}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
