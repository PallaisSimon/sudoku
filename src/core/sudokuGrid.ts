import { type SudokuCell } from "../types/sudoku.types.js";
import type { ActionType, SudokuAction } from "../types/history.types.js";

export class SudokuGrid {
	private cells: SudokuCell[] = [];

	private undoStack: SudokuAction[] = [];
	private redoStack: SudokuAction[] = [];

	constructor() {
		this.initializeGrid();
	}

	private initializeGrid(): void {
		for (let row = 0; row < 9; row++) {
			for (let col = 0; col < 9; col++) {
				this.cells.push({
					row: row,
					col: col,
					value: null,
					cornerNotes: new Set<number>(),
					centerNotes: new Set<number>(),
					isGiven: false,
				});
			}
		}
	}

	/**Transforme des coordonnées (row, col) en index unique (0 à 80)*/
	private getIndex(row: number, col: number): number {
		return row * 9 + col;
	}

	/** Récupère une cellule spécifique */
	public getCell(row: number, col: number): SudokuCell {
		const index = this.getIndex(row, col);
		const cell = this.cells[index];

		if (!cell) {
			throw new Error(`Invalid coordinates : row ${row}, col ${col}`);
		}

		return cell;
	}

	/**Modifie la valeur principale d'une cellule*/
	public setValue(row: number, col: number, value: number | null): boolean {
		if (value !== null && (value < 1 || value > 9)) {
			throw new Error(`Invalid value : row ${row}, col ${col}, value${value}`);
		}

		let cell = this.getCell(row, col);

		if (cell.isGiven) return false;

		cell.value = value;

		if (value !== null) {
			cell.cornerNotes.clear();
			cell.centerNotes.clear();
		}

		return true;
	}

	/**Ajoute ou retire une note de coin*/
	public toggleCornerNote(row: number, col: number, note: number): boolean {
		if (!note || note > 9 || note < 1) {
			throw new Error(
				`Invalid corner note : row ${row}, col ${col}, value${note}`,
			);
		}
		const cell = this.getCell(row, col);

		if (cell.isGiven || cell.value !== null) return false;

		if (cell.cornerNotes.has(note)) cell.cornerNotes.delete(note);
		else cell.cornerNotes.add(note);

		return true;
	}

	/**Vérifie si l'état actuel de la grille est totalement valide (sans doublons)*/
	public isValid(): boolean {
		return (
			this.isAllRowsValid() &&
			this.isAllColumnsValid() &&
			this.isAllBoxesValid()
		);
	}

	private isAllRowsValid(): boolean {
		for (let r = 0; r < 9; r++) {
			const seen = new Set<number>();
			for (let c = 0; c < 9; c++) {
				const cell = this.getCell(r, c);
				if (cell.value === null) continue;

				if (seen.has(cell.value)) return false;
				seen.add(cell.value);
			}
		}
		return true;
	}

	private isAllColumnsValid(): boolean {
		for (let c = 0; c < 9; c++) {
			const seen = new Set<number>();
			for (let r = 0; r < 9; r++) {
				const cell = this.getCell(r, c);
				if (cell.value === null) continue;

				if (seen.has(cell.value)) return false;
				seen.add(cell.value);
			}
		}
		return true;
	}

	private isAllBoxesValid(): boolean {
		for (let boxIdx = 0; boxIdx < 9; boxIdx++) {
			const seen = new Set<number>();
			for (let cellIdx = 0; cellIdx < 9; cellIdx++) {
				// On reprend exactement ta logique mathématique brillante :
				const boxRow = Math.floor(boxIdx / 3);
				const boxCol = boxIdx % 3;

				const r = boxRow * 3 + Math.floor(cellIdx / 3);
				const c = boxCol * 3 + (cellIdx % 3);

				const cell = this.getCell(r, c);
				if (cell.value === null) continue;

				if (seen.has(cell.value)) return false;
				seen.add(cell.value);
			}
		}
		return true;
	}

	public setExampleGrid(): void {
		const exampleValues: (number | null)[][] = [
			[5, 3, null, null, 7, null, null, null, null],
			[6, null, null, 1, 9, 5, 7, null, null],
			[null, 9, 8, null, null, null, null, 6, 7],
			[8, null, null, null, 6, null, null, null, 3],
			[4, null, null, 8, null, 3, null, null, 1],
			[7, null, null, null, 2, null, null, null, 6],
			[null, 6, null, null, null, null, 2, 8, null],
			[null, null, null, 4, 1, 9, null, null, 5],
			[null, null, null, null, 8, null, null, 7, 9],
		];

		for (let r = 0; r < 9; r++) {
			for (let c = 0; c < 9; c++) {
				const rowValues = exampleValues[r];
				if (!rowValues) continue;

				const value = rowValues[c];
				if (value !== undefined) {
					this.setValue(r, c, value);
				}
			}
		}
	}

	// public playAction(
	// 	type: ActionType,
	// 	row: number,
	// 	col: number,
	// 	value: number | null,
	// ): void {
	// 	switch (type) {
	// 		case "SET_VALUE": {
	// 			const cell = this.getCell(row, col);
	// 			const undoAction: SudokuAction = {
	// 				type: type,
	// 				row: row,
	// 				col: col,
	// 				newValue: value,
	// 				oldValue: cell.value,
	// 			};
	// 			const done = this.setValue(row, col, value);
	// 			if (done) this.undoStack.push(undoAction);
	// 			break;
	// 		}

	// 		case "TOGGLE_CORNER_NOTE": {
	// 			if (value === null) break;

	// 			const cell = this.getCell(row, col);
	// 			const undoAction: SudokuAction = {
	// 				type: type,
	// 				row: row,
	// 				col: col,
	// 				newValue: value,
	// 				oldValue: cell.cornerNotes.has(value),
	// 			};

	// 			if (this.toggleCornerNote(row, col, value)) {
	// 				this.undoStack.push(undoAction);
	// 			}
	// 			break;
	// 		}
	// 	}

	// 	this.redoStack = [];
	// }

	// 	public undo(): void {
	// 		const action = this.undoStack.pop();
	// 		if (action === undefined || action === null) return;

	// 		switch (action.type) {
	// 			case "SET_VALUE": {
	// 				let value = action.oldValue;
	// 				if (typeof value === "boolean")
	// 					throw new Error(`Invalid type for oldValue : ${value}`);

	// 				this.setValue(action.row, action.col, value);

	// 				this.redoStack.push(action);

	// 				break;
	// 			}

	// 			case "TOGGLE_CORNER_NOTE": {
	// 				let wasPresent = action.oldValue;
	// 				if (typeof wasPresent !== "boolean")
	// 					throw new Error(`Invalid type for oldValue : ${wasPresent}`);
	// 				if (action.newValue === null)
	// 					throw new Error(`Invalid newValue for Undo : ${action.newValue}`);
	// 				let cell = this.getCell(action.row, action.col);

	// 				if (wasPresent) cell.cornerNotes.add(action.newValue);
	// 				else cell.cornerNotes.delete(action.newValue);

	// 				action.oldValue = !action.oldValue;
	// 				this.redoStack.push(action);

	// 				break;
	// 			}
	// 			default:
	// 				break;
	// 		}
	// 	}

	// 	public redo(): void {
	// 		const action = this.redoStack.pop();
	// 		if (action === undefined || action === null) return;

	// 		switch (action.type) {
	// 			case "SET_VALUE": {
	// 				this.setValue(action.row, action.col, action.newValue);
	// 				const undoAction: SudokuAction = {
	// 					type: action.type,
	// 					row: action.row,
	// 					col: action.col,
	// 					newValue: action.oldValue as number | null,
	// 					oldValue: action.newValue,
	// 				};
	// 				this.undoStack.push(undoAction);
	// 				break;
	// 			}

	// 			case "TOGGLE_CORNER_NOTE": {
	// 				let wasPresent = action.oldValue;
	// 				if (typeof wasPresent !== "boolean")
	// 					throw new Error(`Invalid type for oldValue : ${wasPresent}`);
	// 				if (action.newValue === null)
	// 					throw new Error(`Invalid newValue for Undo : ${action.newValue}`);
	// 				let cell = this.getCell(action.row, action.col);

	// 				if (wasPresent) cell.cornerNotes.add(action.newValue);
	// 				else cell.cornerNotes.delete(action.newValue);

	// 				action.oldValue = !action.oldValue;
	// 				const undoAction: SudokuAction = {
	// 					type: action.type,
	// 					row: action.row,
	// 					col: action.col,
	// 					newValue: action.newValue,
	// 					oldValue: !action.oldValue,
	// 				};
	// 				break;
	// 			}
	// 			default:
	// 				break;
	// 		}
	// 	}
}
