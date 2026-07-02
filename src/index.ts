import { SudokuGrid } from "./core/sudokuGrid.js";

const grid = new SudokuGrid();

grid.setExampleGrid();

let isValid = grid.isValid();
console.log(`La grille est-elle valide ? ${isValid ? "Oui" : "Non"}`);

console.log();
