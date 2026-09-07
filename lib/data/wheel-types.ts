export interface Favorite {
  id: string;
  kind: "dish" | "custom";
  label: string;
  addedAt: number;
}

export interface WheelItem {
  id: string;
  kind: "dish" | "custom";
  label: string;
}
