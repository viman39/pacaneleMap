import {
  MAP_WHITE,
  MAP_YELLOW3,
  MAP_BLUE3,
  MAP_YELLOW1,
  MAP_YELLOW2,
} from "../data/constants";
import { InterzicereStatus } from "../data/types";

export const getMapColor = (p: number) => {
  if (p === 0) return MAP_WHITE;
  if (p < 30) return MAP_YELLOW1;
  if (p < 60) return MAP_YELLOW2;
  if (p < 100) return MAP_YELLOW3;
  return MAP_BLUE3;
};

export const getStatusPetitie = (status: number | undefined) => {
  switch (status) {
    case InterzicereStatus.ANUNTAT:
      return "În dezbatere publica";
    case InterzicereStatus.PROPUS:
      return "Pe ordinea de zi a CL";
    case InterzicereStatus.RESPINS:
      return "Respins în CL";
    case InterzicereStatus.APROBAT:
      return "Aprobat în CL";
    default:
      return "Nu avem informații";
  }
};
