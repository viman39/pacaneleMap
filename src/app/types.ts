export type CountyDTO = {
  id: number;
  slug: string;
  code: string;
  name: string;
  svgPath: string;
  viewBox: string;
  codeX: number;
  codeY: number;
  uatsCount: number;
  slotsStatusSum: number;
  countyScore: number;
  uatsOver15000Count: number;
  uatsStatus4Count: number;
};

export type County = CountyDTO & {
  countyScore: number;
};

export type UatDTO = {
  id: number;
  name: string;
  siruta: number;
  svgPath: string;
  isResidence?: boolean | null;
  slotsStatus?: number | null;
  population?: number | null;
  hallMail?: string | null;
  petitionLink?: string | null;
};
