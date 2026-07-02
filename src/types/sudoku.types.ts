
export interface SudokuCell {
  readonly row: number;       // 0 à 8
  readonly col: number;       // 0 à 8
  value: number | null;       // 1 à 9 ou null
  cornerNotes: Set<number>;
  centerNotes: Set<number>;
  isGiven: boolean;
}
