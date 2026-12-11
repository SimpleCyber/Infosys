"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FoodCourtGroup } from "@/types/menu";
import { ALL_8_CAMPUS_FOOD_COURTS } from "./FoodCourtFeed";
import {
  PixelYouTubeIcon,
  PixelInstagramIcon,
  PixelGitHubIcon,
  PixelTwitterIcon,
  PixelLinkedInIcon,
} from "./PixelSocialIcons";

interface DesktopSidebarProps {
  foodCourts: FoodCourtGroup[];
  selectedCourtId: string | null;
  onSelectCourt: (courtId: string | null) => void;
  visitorCount?: number;
  onOpenCampusModal?: () => void;
}

const ROTATION_STATES = [
  { tag: "Mysore Campus", icons: [] as string[] },
  { tag: "Mysore", icons: ["yt", "insta", "gh"] },
  { tag: "Mysore", icons: ["insta", "x", "li"] },
  { tag: "Mysore", icons: ["gh", "li", "yt"] },
  { tag: "Mysore", icons: ["x", "yt", "gh"] },
];

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  foodCourts,
  selectedCourtId,
  onSelectCourt,
  visitorCount = 1,
  onOpenCampusModal,
}) => {
  const [activeCycle, setActiveCycle] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCycle((prev) => (prev + 1) % ROTATION_STATES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const currentRotation = ROTATION_STATES[activeCycle];

  const totalOutlets = foodCourts.reduce(
    (sum, fc) => sum + (fc.outlets?.length || 0),
    0
  );

  const getCourtCount = (courtId: string) => {
    const found = foodCourts.find((fc) => fc.foodCourtId === courtId);
    return found?.outlets?.length || 0;
  };

  const renderMiniIcon = (type: string, index: number) => {
    const delay = `${index * 80}ms`;
    switch (type) {
      case "yt":
        return (
          <div key={`yt-${activeCycle}-${index}`} className="w-3.5 h-3.5 flex items-center justify-center animate-icon-pop" style={{ animationDelay: delay }}>
            <PixelYouTubeIcon className="w-3 h-3" />
          </div>
        );
      case "insta":
        return (
          <div key={`insta-${activeCycle}-${index}`} className="w-3.5 h-3.5 flex items-center justify-center animate-icon-pop" style={{ animationDelay: delay }}>
            <PixelInstagramIcon className="w-3 h-3" />
          </div>
        );
      case "gh":
        return (
          <div key={`gh-${activeCycle}-${index}`} className="w-3.5 h-3.5 flex items-center justify-center animate-icon-pop" style={{ animationDelay: delay }}>
            <PixelGitHubIcon className="w-3 h-3" />
          </div>
        );
      case "x":
        return (
          <div key={`x-${activeCycle}-${index}`} className="w-3.5 h-3.5 flex items-center justify-center animate-icon-pop" style={{ animationDelay: delay }}>
            <PixelTwitterIcon className="w-2.5 h-2.5" />
          </div>
        );
      case "li":
        return (
          <div key={`li-${activeCycle}-${index}`} className="w-3.5 h-3.5 flex items-center justify-center animate-icon-pop" style={{ animationDelay: delay }}>
            <PixelLinkedInIcon className="w-3 h-3" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <aside className="hidden lg:flex lg:w-72 xl:w-[300px] flex-shrink-0 bg-white border-r border-stone-200/80 flex-col justify-between h-full select-none">
      {/* Brand Header */}
      <div className="bg-gradient-to-b from-[#FDF1DF] via-[#FDF6EA] to-white px-5 pt-5 pb-4 border-b border-amber-100/70 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenCampusModal}
            className="flex items-center space-x-1.5 bg-white/95 hover:bg-white px-2.5 py-1 rounded-full border border-amber-200/70 hover:border-amber-300 shadow-2xs cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
            title="Infosys Mysore Campus & Creator Socials"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
            <span className="text-[11px] font-extrabold text-neutral-800 tracking-tight">
              {currentRotation.tag}
            </span>
            {currentRotation.icons.length > 0 && (
              <>
                <span className="w-[1px] h-2.5 bg-neutral-200 mx-0.5" />
                <div className="flex items-center space-x-1">
                  {currentRotation.icons.map((t, i) => renderMiniIcon(t, i))}
                </div>
              </>
            )}
          </button>

          <div
            className="flex items-center space-x-1 bg-white/85 px-2.5 py-1 rounded-full border border-amber-200/60 text-[11px] font-black text-amber-950"
            title="Total users in the last 24 hours"
          >
            <span>👤</span>
            <span>{visitorCount} / 24h</span>
          </div>
        </div>

        <div>
          <h1 className="text-xl font-black text-[#15191E] tracking-tight leading-tight">
            Infosys Mysore
          </h1>
          <p className="text-xs font-semibold text-[#69655F] mt-0.5">
            Live Campus Food Court Menus
          </p>
        </div>
      </div>

      {/* Navigation: All Food Courts + 8 Campus Courts */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectCourt(null)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
            selectedCourtId === null
              ? "bg-[#1E4D3E] text-white shadow-sm"
              : "text-neutral-700 hover:bg-stone-100/80"
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                selectedCourtId === null
                  ? "bg-white/15 text-white"
                  : "bg-stone-100 text-neutral-700"
              }`}
            >
              🍽️
            </span>
            <span className="text-[13px] font-extrabold tracking-tight">
              All Food Courts
            </span>
          </div>
          <span
            className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
              selectedCourtId === null
                ? "bg-white/20 text-white"
                : "bg-stone-100 text-stone-600"
            }`}
          >
            {totalOutlets}
          </span>
        </button>

        <div className="px-3 pt-3 pb-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400">
            8 Campus Courts
          </span>
        </div>

        {ALL_8_CAMPUS_FOOD_COURTS.map((court) => {
          const isSelected = selectedCourtId === court.id;
          const count = getCourtCount(court.id);
          return (
            <button
              key={court.id}
              type="button"
              onClick={() => onSelectCourt(court.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer group ${
                isSelected
                  ? "bg-[#E8F3EE] text-[#1E4D3E] ring-1 ring-[#1E4D3E]/25 shadow-2xs"
                  : "text-neutral-700 hover:bg-stone-100/80"
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${court.bg} ${court.border}`}
                >
                  <div className="scale-[0.65]">{court.icon}</div>
                </div>
                <span
                  className={`text-[13px] truncate tracking-tight ${
                    isSelected ? "font-black" : "font-bold"
                  }`}
                >
                  {court.name}
                </span>
              </div>

              <span
                className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full flex-shrink-0 ${
                  isSelected
                    ? "bg-[#1E4D3E] text-white"
                    : count > 0
                    ? "bg-stone-100 text-stone-700"
                    : "text-stone-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer: Manager Portal */}
      <div className="p-4 border-t border-stone-200/80 bg-stone-50/60 space-y-2.5">
        <Link
          href="/admin"
          className="w-full py-3 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-black transition-all shadow-sm flex items-center justify-center space-x-2 active:scale-[0.98]"
        >
          <span>📸</span>
          <span>Manager Portal</span>
          <span className="text-neutral-400">→</span>
        </Link>
      </div>
    </aside>
  );
};
