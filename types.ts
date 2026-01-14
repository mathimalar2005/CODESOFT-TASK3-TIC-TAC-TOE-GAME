
export type Player = 'X' | 'O' | null;

export interface GameState {
  board: Player[];
  currentPlayer: 'X' | 'O';
  winner: Player | 'Draw';
  history: string[];
  isThinking: boolean;
}

export interface TerminalLine {
  id: string;
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
}
