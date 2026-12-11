"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FeedResponse, MealWindow } from "@/types/menu";
import { fetchMenuFeed, recordVisitor } from "@/lib/api";
import { Navbar } from "@/components/Navbar";
import { FoodCourtFeed } from "@/components/FoodCourtFeed";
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

  return (
    <div className="bg-[#D4E2DC] h-[100dvh] sm:min-h-screen sm:h-auto text-slate-900 flex flex-col items-center justify-center sm:p-4 md:p-6 lg:p-8 overflow-hidden sm:overflow-auto selection:bg-emerald-600 selection:text-white antialiased font-sans">
      {/* Main App Container: Fullscreen on mobile, responsive web shell on tablet/desktop */}
      <main className="w-full sm:max-w-2xl md:max-w-5xl lg:max-w-6xl xl:max-w-7xl h-full sm:h-auto sm:min-h-[calc(100vh-2rem)] md:min-h-[calc(100vh-3rem)] lg:min-h-[calc(100vh-4rem)] bg-white sm:rounded-[32px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] sm:border sm:border-slate-300/60 flex flex-col relative overflow-hidden">
        {/* Warm Hero Navbar: 'Ready for lunch? / dinner?' */}
        <Navbar
          currentWindow={mealWindow}
          onWindowChange={handleWindowChange}
          visitorCount={visitorCount}
          onOpenCampusModal={() => setIsCampusSocialOpen(true)}
        />

        {/* Scrollable Feed Area (Categories & Dynamic Menus Section) */}
        <div
          className="flex-1 overflow-y-auto overscroll-contain no-scrollbar"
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

        {/* Default Manager Portal Bottom Action Bar */}
        <div className="bg-white border-t border-slate-100 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:py-3.5 px-5 md:px-8 shadow-[0_-4px_25px_rgba(0,0,0,0.04)] select-none flex-shrink-0 z-30 sm:flex sm:items-center sm:justify-between sm:gap-4">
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
