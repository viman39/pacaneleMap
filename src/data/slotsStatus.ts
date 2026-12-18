export const slotsStatuses = [
  { value: 0, label: "Nu avem informații", points: 0 },
  { value: 1, label: "În dezbatere publică", points: 1 },
  { value: 2, label: "Pe ordinea de zi a CL", points: 2 },
  { value: -1, label: "Respins în CL", points: 0 },
  { value: 4, label: "Aprobat în CL", points: 4 },
];
export const statusPoints = (value: number | null | undefined) =>
  slotsStatuses.find((s) => s.value === (value ?? 0))?.points ?? 0;
