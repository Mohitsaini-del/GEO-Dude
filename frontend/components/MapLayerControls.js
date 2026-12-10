"use client";
import React from "react";
import { Layers, Map, AlertTriangle, Waves } from "lucide-react";
import { CollapsibleSection, NeoSwitch } from "./ui";

export default function MapLayerControls({ show, onChangeShow }) {
  return (
    <CollapsibleSection
      title="Map Layers"
      icon={<Layers className="w-4 h-4 text-[#3155F5]" />}
      badge={
        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] bg-[#E9E6DC] border border-[#171717]">
          GIS
        </span>
      }
      headerBg="bg-[#F5F3EB]"
      defaultOpen={true}
    >
      <div className="space-y-2">
        <NeoSwitch
          id="layer-soi-borders"
          checked={show.indiaPolitical}
          onChange={(e) => onChangeShow({ ...show, indiaPolitical: e.target.checked })}
          label="Official SOI State Borders"
          icon={<Map className="w-4 h-4 text-[#171717]" />}
        />

        <NeoSwitch
          id="layer-landslide-hotspots"
          checked={show.hotspots}
          onChange={(e) => onChangeShow({ ...show, hotspots: e.target.checked })}
          label="Landslide Hotspots"
          icon={<AlertTriangle className="w-4 h-4 text-[#ED514A]" />}
        />

        <NeoSwitch
          id="layer-flood-grid"
          checked={show.risk}
          onChange={(e) => onChangeShow({ ...show, risk: e.target.checked })}
          label="Rain & Flood Risk Grid"
          icon={<Waves className="w-4 h-4 text-[#3155F5]" />}
        />
      </div>
    </CollapsibleSection>
  );
}
