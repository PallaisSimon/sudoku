export type ActionType = "SET_VALUE" | "TOGGLE_CORNER_NOTE";

export interface SudokuAction {
	type: ActionType;
	row: number;
	col: number;
	newValue: number | null;
	oldValue: number | boolean | null;
}
