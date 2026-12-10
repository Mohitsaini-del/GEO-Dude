"use client";
import React, { useRef, useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

/**
 * 3-state Draggable Mobile Bottom Sheet:
 * - "collapsed": compact summary bar above bottom navigation
 * - "half": ~48dvh metrics view
 * - "full": ~84dvh complete details view
 */
export default function MobileBottomSheet({
  sheetState,
  onChangeSheetState,
  summaryTitle,
  summaryBadge,
  children,
}) {
  const dragStartY = useRef(null);
  const [dragOffset, setDragOffset] = useState(0);

  const cycleUp = () => {
    if (sheetState === "collapsed") onChangeSheetState("half");
    else if (sheetState === "half") onChangeSheetState("full");
  };

  const cycleDown = () => {
    if (sheetState === "full") onChangeSheetState("half");
    else if (sheetState === "half") onChangeSheetState("collapsed");
  };

  const handleTouchStart = (e) => {
    dragStartY.current = e.touches[0].clientY;
    setDragOffset(0);
  };

  const handleTouchMove = (e) => {
    if (dragStartY.current == null) return;
    const delta = e.touches[0].clientY - dragStartY.current;
    setDragOffset(Math.max(-90, Math.min(90, delta)));
  };

  const handleTouchEnd = () => {
    if (dragStartY.current == null) return;
    if (dragOffset < -35) {
      cycleUp();
    } else if (dragOffset > 35) {
      cycleDown();
    }
    dragStartY.current = null;
    setDragOffset(0);
  };

  const heightClass =
    sheetState === "full"
      ? "h-[82dvh]"
      : sheetState === "half"
      ? "h-[48dvh]"
      : "h-[60px]";

  return (
    <section
      aria-label="Mobile hazard dashboard drawer"
      className={`md:hidden fixed left-0 right-0 z-[2200] bg-[#F5F3EB] border-t-2 border-x-2 border-[#171717] rounded-t-[14px] shadow-[0px_-4px_0px_#171717] flex flex-col transition-all duration-200 ${heightClass}`}
      style={{
        bottom: "calc(62px + env(safe-area-inset-bottom, 0px))",
        transform: dragOffset !== 0 ? `translateY(${dragOffset * 0.35}px)` : undefined,
      }}
    >
      {/* Touch-friendly Drag Handle + Summary Strip */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="px-3 pt-2 pb-2 border-b-2 border-[#171717] bg-white rounded-t-[12px] shrink-0 select-none touch-none"
      >
        <div className="w-12 h-1.5 rounded-full bg-[#171717] mx-auto mb-2" />
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeSheetState(sheetState === "collapsed" ? "half" : sheetState === "half" ? "full" : "half")
            }
            className="flex items-center gap-2 min-w-0 flex-1 text-left"
          >
            <span className="font-display text-xs font-bold uppercase text-[#171717] truncate">
              {summaryTitle}
            </span>
            {summaryBadge}
          </button>

          <div className="flex items-center gap-1 shrink-0">
            {sheetState !== "full" && (
              <button
                type="button"
                onClick={cycleUp}
                aria-label="Expand sheet"
                className="w-8 h-8 rounded-[6px] border-2 border-[#171717] bg-[#F5E642] flex items-center justify-center text-[#171717]"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            )}
            {sheetState !== "collapsed" && (
              <button
                type="button"
                onClick={cycleDown}
                aria-label="Collapse sheet"
                className="w-8 h-8 rounded-[6px] border-2 border-[#171717] bg-[#E9E6DC] flex items-center justify-center text-[#171717]"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Sheet Content */}
      {sheetState !== "collapsed" && (
        <div className="flex-1 overflow-y-auto p-3 space-y-4 bg-geo-grid">
          {children}
        </div>
      )}
    </section>
  );
}
