import { SudokuGrid } from "./sudokuGrid.js";

class CommandManager {
	constructor(private grid: SudokuGrid) {} // On injecte la grille ici

	execute(command: Command) {
		command.execute();
		this.undoStack.push(command);
		this.redoStack = []; // On vide le redo
	}

	// ... méthode undo/redo qui appelle command.undo() / command.execute()
}
