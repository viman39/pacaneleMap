import { useState, type ReactNode } from "react";
import type { County, UatDTO } from "../app/types";
import { MapContext } from "./MapContext";

export const MapContextProvider = ({ children }: { children: ReactNode }) => {
  const [selectedUat, setSelectedUat] = useState<UatDTO>();
  const [hoveredUat, setHoveredUat] = useState<UatDTO>();
  const [selectedCounty, setSelectedCounty] = useState<County>();
  const [hoveredCounty, setHoveredCounty] = useState<County>();

  return (
    <MapContext.Provider
      value={{
        selectedUat,
        setSelectedUat,
        hoveredUat,
        setHoveredUat,
        selectedCounty,
        setSelectedCounty,
        hoveredCounty,
        setHoveredCounty,
      }}
    >
      {children}
    </MapContext.Provider>
  );
};
