# Architecture du Projet Sudoku

## Vue d'ensemble
Ce document décrit l'architecture choisie pour le projet Sudoku, basée sur le patron de conception **Command** afin de gérer proprement l'historique et les règles métier.

## Composants
| Composant | Rôle | Responsabilité |
| :--- | :--- | :--- |
| **`SudokuGrid`** | *Receiver* | Contient l'état pur de la grille. Gère les accès (get/set) et les données. Ne connaît pas l'historique. |
| **`Command`** | *Action* | Interface définissant `execute()` et `undo()`. Chaque action métier (ex: `SetValue`) est une classe. |
| **`CommandManager`**| *Invoker* | Gère les piles `undoStack` et `redoStack`. Exécute les commandes et déclenche leur annulation/rétablissement. |
| **`CommandFactory`**| *Factory* | Vérifie les règles métier (ex: `isGiven`) avant de créer une commande. Si l'action est interdite, elle renvoie `null`. |

## Flux de Données (Modification de cellule)
1.  **Interface Utilisateur** : Capture l'événement utilisateur.
2.  **Appel Factory** : `factory.createSetValueCommand(row, col, newValue)`.
3.  **Vérification** : La `Factory` vérifie si `isGiven` est vrai.
    *   Si **Oui** : Retourne `null`.
    *   Si **Non** : Récupère la `oldValue` et retourne une instance de `SetValueCommand`.
4.  **Exécution** : L'interface envoie l'objet `Command` au `CommandManager`.
5.  **Gestionnaire** : Le `CommandManager` appelle `command.execute()`, pousse la commande dans `undoStack`, et vide la `redoStack`.

## Structure de fichiers suggérée
- `src/core/sudokuGrid.ts` : Classe `SudokuGrid`.
- `src/commands/command.types.ts` : Interface `Command`.
- `src/commands/setValueCommand.ts` : Implémentation `SetValueCommand`.
- `src/commands/commandManager.ts` : Classe `CommandManager`.
- `src/commands/commandFactory.ts` : Classe `CommandFactory`.
