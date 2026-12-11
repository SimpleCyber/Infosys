"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FeedResponse, MealWindow } from "@/types/menu";
import { fetchMenuFeed, recordVisitor } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { DesktopSidebar } from "@/components/DesktopSidebar";
import { FoodCourtFeed, ALL_8_CAMPUS_FOOD_COURTS } from "@/components/FoodCourtFeed";
import { RestaurantBookingModal, CampusOutletCard } from "@/components/RestaurantBookingModal";
import { CampusServicesDrawer } from "@/components/CampusServicesDrawer";
import { RecreationalModal } from "@/components/RecreationalModal";
import { MultiplexModal } from "@/components/MultiplexModal";
import { CampusSocialModal } from "@/components/CampusSocialModal";

const EMPTY_FEED_DATA: FeedResponse = {
  source: "database",
  data: {
    dateStr: new Date().toISOString().split("T")[0],
    mealWindow: "lunch",
    timestamp: new Date().toISOString(),
    foodCourts: [],
  },
};

export default function Home() {
  const [mealWindow, setMealWindow] = useState<MealWindow>("lunch");
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>("magna"); // Default to first food court
  const [searchQuery, setSearchQuery] = useState("");
  const [feedData, setFeedData] = useState<FeedResponse>(EMPTY_FEED_DATA);
  const [visitorCount, setVisitorCount] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);

  // Modals & Drawers State
  const [selectedOutlet, setSelectedOutlet] = useState<CampusOutletCard | null>(null);
  const [isServicesDrawerOpen, setIsServicesDrawerOpen] = useState(false);
  const [isRecreationalOpen, setIsRecreationalOpen] = useState(false);
  const [isMultiplexOpen, setIsMultiplexOpen] = useState(false);
  const [isCampusSocialOpen, setIsCampusSocialOpen] = useState(false);

  const loadFeed = async (window: MealWindow) => {
    setIsLoading(true);
    try {
      const data = await fetchMenuFeed(window);
      if (data && data.data && Array.isArray(data.data.foodCourts)) {
        setFeedData(data);
      } else {
        setFeedData({
          source: "database",
          data: {
            dateStr: new Date().toISOString().split("T")[0],
            mealWindow: window,
            timestamp: new Date().toISOString(),
            foodCourts: [],
          },
        });
      }
    } catch (err) {
      console.warn("Using live campus menu data", err);
      setFeedData({
        source: "database",
        data: {
          dateStr: new Date().toISOString().split("T")[0],
          mealWindow: window,
          timestamp: new Date().toISOString(),
          foodCourts: [],
        },
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const now = new Date();
    const istHours = new Date(now.getTime() + 5.5 * 3600000).getUTCHours();
    const defaultWindow: MealWindow = istHours >= 12 && istHours < 17 ? "lunch" : "dinner";
    setMealWindow(defaultWindow);
    loadFeed(defaultWindow);

    // Record unique visitor in Redis (0 Firebase writes)
    recordVisitor().then((count) => {
      if (count && count > 0) {
        setVisitorCount(count);
      }
    });
  }, []);

  const handleWindowChange = (newWindow: MealWindow) => {
    setMealWindow(newWindow);
    loadFeed(newWindow);
  };

  const activeCourtMeta = ALL_8_CAMPUS_FOOD_COURTS.find(
    (c) => c.id === selectedCourtId
  );
  const desktopTitle = searchQuery.trim()
    ? `Results for "${searchQuery.trim()}"`
    : selectedCourtId === null
    ? "All Food Courts"
    : activeCourtMeta?.name || "Magna";

  const timingDuration =
    mealWindow === "lunch"
      ? "Lunch Window • 12:00 PM – 3:30 PM"
      : "Dinner Window • 7:00 PM – 10:30 PM";

  const currentDateFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="bg-[#D4E2DC] lg:bg-[#F7F6F2] h-[100dvh] sm:min-h-screen sm:h-auto lg:h-[100dvh] lg:min-h-0 text-slate-900 flex flex-col lg:flex-row items-center lg:items-stretch justify-center sm:p-4 lg:p-0 overflow-hidden sm:overflow-auto lg:overflow-hidden selection:bg-emerald-600 selection:text-white antialiased font-sans">
      {/* Main App Shell: Mobile/Tablet Frame (< lg) | Full-Bleed Desktop Workspace (lg+) */}
      <main className="w-full sm:max-w-2xl md:max-w-4xl lg:max-w-none h-full sm:h-auto sm:min-h-[calc(100vh-2rem)] lg:min-h-0 lg:h-full bg-white lg:bg-[#F7F6F2] sm:rounded-[32px] lg:rounded-none shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] lg:shadow-none sm:border sm:border-slate-300/60 lg:border-0 flex flex-col lg:flex-row relative overflow-hidden">
        {/* Desktop Persistent Left Sidebar (lg+) */}
        <DesktopSidebar
          foodCourts={feedData.data.foodCourts}
          selectedCourtId={selectedCourtId}
          onSelectCourt={(courtId) => {
            setSelectedCourtId(courtId);
            setSearchQuery("");
          }}
          visitorCount={visitorCount}
          onOpenCampusModal={() => setIsCampusSocialOpen(true)}
        />

        {/* Mobile/Tablet Warm Hero Navbar (< lg) */}
        <div className="lg:hidden flex-shrink-0">
          <Navbar
            currentWindow={mealWindow}
            onWindowChange={handleWindowChange}
            visitorCount={visitorCount}
            onOpenCampusModal={() => setIsCampusSocialOpen(true)}
          />
        </div>

        {/* Right Workspace Column on Desktop / Main Scrollable Column on Mobile */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {/* Desktop Sticky Top Header Bar (lg+) */}
          <header className="hidden lg:flex items-center justify-between gap-6 px-8 py-4 bg-white/95 backdrop-blur-md border-b border-stone-200/80 flex-shrink-0 z-20">
            <div className="min-w-0">
              <div className="flex items-center space-x-2.5">
                <h2 className="text-2xl font-black text-[#15191E] tracking-tight truncate">
                  {desktopTitle}
                </h2>
                <span className="text-xs font-bold text-neutral-400 bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-200/70">
                  {currentDateFormatted}
                </span>
              </div>
              <p className="text-xs font-semibold text-neutral-500 mt-0.5">
                {timingDuration}
              </p>
            </div>

            <div className="flex items-center space-x-3 flex-shrink-0">
              {/* Live Search Input */}
              <div className="relative w-64 xl:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search outlets or courts..."
                  className="w-full bg-stone-100/90 hover:bg-stone-100 focus:bg-white border border-stone-200/80 focus:border-neutral-900 rounded-xl pl-9 pr-8 py-2 text-xs font-semibold text-neutral-900 placeholder:text-neutral-400 focus:outline-none transition-all"
                />
                <svg
                  className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.2"
                    d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 text-xs font-bold cursor-pointer"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Lunch / Dinner Segmented Control */}
              <div className="bg-stone-100 p-1 rounded-xl border border-stone-200/80 flex items-center w-60">
                <button
                  type="button"
                  onClick={() => handleWindowChange("lunch")}
                  className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    mealWindow === "lunch"
                      ? "bg-white text-neutral-900 shadow-xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  <span>☀️</span>
                  <span>Lunch</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleWindowChange("dinner")}
                  className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    mealWindow === "dinner"
                      ? "bg-neutral-900 text-white shadow-xs"
                      : "text-neutral-500 hover:text-neutral-800"
                  }`}
                >
                  <span>🌙</span>
                  <span>Dinner</span>
                </button>
              </div>
            </div>
          </header>

          {/* Scrollable Feed Area */}
          <div
            className="flex-1 overflow-y-auto overscroll-contain no-scrollbar lg:pt-6"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            <FoodCourtFeed
              foodCourts={feedData.data.foodCourts}
              currentWindow={mealWindow}
              selectedCourtId={selectedCourtId}
              onSelectCourt={(courtId) => setSelectedCourtId(courtId)}
              searchQuery={searchQuery}
              onSelectOutlet={(outlet) => setSelectedOutlet(outlet)}
              isLoading={isLoading}
            />
          </div>

          {/* Mobile/Tablet Manager Portal Bottom Bar (< lg; Desktop uses Sidebar) */}
          <div className="lg:hidden bg-white border-t border-slate-100 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:py-3.5 px-5 md:px-8 shadow-[0_-4px_25px_rgba(0,0,0,0.04)] select-none flex-shrink-0 z-30 sm:flex sm:items-center sm:justify-between sm:gap-4">
            <p className="hidden sm:block text-xs font-semibold text-neutral-500">
              Infosys Mysore Campus • Live daily menu boards
            </p>
            <Link
              href="/admin"
              className="w-full sm:w-auto py-3 px-4 sm:px-6 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-black transition-all shadow-md flex items-center justify-center space-x-2 active:scale-98"
            >
              <span>📸</span>
              <span>Food Court Manager Portal</span>
              <span className="text-neutral-400 text-xs">→</span>
            </Link>
          </div>
        </div>

        {/* Clean Outlet Detail Modal */}
        <RestaurantBookingModal
          outlet={selectedOutlet}
          relatedOutlets={
            selectedOutlet
              ? feedData.data.foodCourts
                  .find((fc) => fc.foodCourtId === selectedOutlet.foodCourtId)
                  ?.outlets.filter(
                    (o) =>
                      o.outletName.trim().toLowerCase() ===
                      selectedOutlet.outletName.trim().toLowerCase()
                  ) || [selectedOutlet]
              : []
          }
          onClose={() => setSelectedOutlet(null)}
        />

        {/* Search / Campus Services Drawer (3 options: Food Courts, Recreation, Multiplex) */}
        <CampusServicesDrawer
          isOpen={isServicesDrawerOpen}
          onClose={() => setIsServicesDrawerOpen(false)}
          onSelectFoodCourts={() => {
            setSelectedCourtId(null);
            setSearchQuery("");
          }}
          onSelectRecreational={() => setIsRecreationalOpen(true)}
          onSelectMultiplex={() => setIsMultiplexOpen(true)}
        />

        {/* Recreational Activities & Rules Modal */}
        <RecreationalModal
          isOpen={isRecreationalOpen}
          onClose={() => setIsRecreationalOpen(false)}
        />

        {/* Campus Multiplex Schedule Modal */}
        <MultiplexModal
          isOpen={isMultiplexOpen}
          onClose={() => setIsMultiplexOpen(false)}
        />

        {/* Infosys Mysore Campus & Creator Showcase Modal */}
        <CampusSocialModal
          isOpen={isCampusSocialOpen}
          onClose={() => setIsCampusSocialOpen(false)}
        />
      </main>
    </div>
  );
}
