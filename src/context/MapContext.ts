import { createContext, useContext } from "react";
import type { County, UatDTO } from "../app/types";

interface MapContextValue {
  selectedUat: UatDTO | undefined;
  setSelectedUat: (uat: UatDTO | undefined) => void;
  hoveredUat: UatDTO | undefined;
  setHoveredUat: (uat: UatDTO | undefined) => void;
  hoveredCounty: County | undefined;
  setHoveredCounty: (county: County | undefined) => void;
  selectedCounty: County | undefined;
  setSelectedCounty: (county: County | undefined) => void;
}

export const MapContext = createContext<MapContextValue | undefined>(undefined);

export const useMapContext = () => {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error("useMapContext must be used within a MapContextProvider");
  }
  return context;
};
