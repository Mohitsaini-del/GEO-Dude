"use client";
import React from "react";
import { Search, X, MapPin, Loader2 } from "lucide-react";

export default function SearchBar({
  searchQuery,
  onSearchQueryChange,
  onSearch,
  searching,
  searchResults = [],
  onSelectPlace,
  onClearResults,
}) {
  const limitedResults = searchResults.slice(0, 5);

  return (
    <div className="space-y-2 relative">
      <div className="flex items-center justify-between">
        <label
          htmlFor="universal-place-search"
          className="font-display text-[11px] font-bold uppercase tracking-wider text-[#171717] flex items-center gap-1.5"
        >
          <span className="w-2 h-2 bg-[#3155F5] border border-[#171717] inline-block" />
          Search Any Location
        </label>
        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-[#F5E642] border border-[#171717] rounded-[4px] text-[#171717]">
          FLOOD • DROUGHT • WEATHER
        </span>
      </div>

      <form onSubmit={onSearch} className="flex gap-2">
        <div className="relative flex-1 flex items-center bg-[#FFFFFF] border-2 border-[#171717] rounded-[8px] shadow-[3px_3px_0px_#171717] focus-within:border-[#3155F5] focus-within:ring-2 focus-within:ring-[#3155F5]/25 transition-all">
          <Search className="w-4 h-4 text-[#525252] ml-2.5 shrink-0" aria-hidden="true" />
          <input
            id="universal-place-search"
            type="text"
            placeholder="Manali, Jodhpur, Leh, Kedarnath..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="w-full bg-transparent px-2.5 py-2 text-xs font-medium text-[#171717] placeholder-[#525252]/70 focus:outline-none min-h-[40px]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchQueryChange("");
                if (onClearResults) onClearResults();
              }}
              aria-label="Clear search query"
              className="p-1.5 mr-1 rounded-[6px] text-[#525252] hover:text-[#171717] hover:bg-[#E9E6DC] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={searching}
          aria-label="Search location"
          className="neo-btn bg-[#3155F5] text-white px-3.5 py-2 text-xs flex items-center justify-center gap-1.5 min-h-[44px] disabled:opacity-60 shrink-0"
        >
          {searching ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <span>GO</span>
          )}
        </button>
      </form>

      {/* Autocomplete Suggestions Dropdown (Up to 5 items) */}
      {limitedResults.length > 0 && (
        <div
          role="listbox"
          aria-label="Location suggestions"
          className="rounded-[10px] border-2 border-[#171717] bg-white shadow-[5px_5px_0px_#171717] max-h-60 overflow-y-auto divide-y-2 divide-[#171717]/15 z-30 relative"
        >
          {limitedResults.map((item, idx) => {
            const parts = item.display_name ? item.display_name.split(",") : ["Location"];
            const primaryName = parts[0]?.trim();
            const districtOrState = parts.slice(1, 4).join(",").trim();

            return (
              <button
                key={item.place_id || idx}
                type="button"
                role="option"
                onClick={() => onSelectPlace(item)}
                className="w-full text-left px-3 py-2.5 hover:bg-[#F5E642]/45 focus:bg-[#3155F5]/10 focus:outline-none transition-colors flex items-start gap-2.5 min-h-[44px]"
              >
                <span className="w-6 h-6 rounded-[6px] border-2 border-[#171717] bg-[#E9E6DC] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#3155F5]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-[#171717] text-xs truncate">
                    {primaryName}
                  </p>
                  <p className="truncate text-[10px] text-[#525252] mt-0.5">
                    {districtOrState || item.display_name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
