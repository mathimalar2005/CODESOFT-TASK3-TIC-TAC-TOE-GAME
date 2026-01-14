
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Terminal as TerminalIcon, Code, RotateCcw, Monitor, Send } from 'lucide-react';
import { GameState, TerminalLine, Player } from './types';
import { GoogleGenAI } from "@google/genai";

// Simulated Terminal View
const TerminalView: React.FC<{
  lines: TerminalLine[];
  onCommand: (cmd: string) => void;
  disabled: boolean;
}> = ({ lines, onCommand, disabled }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onCommand(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full font-['VT323'] text-2xl tracking-wider text-green-500 bg-black/90 border-2 border-green-900/50 rounded-lg shadow-[0_0_20px_rgba(0,128,0,0.3)] overflow-hidden">
      {/* Header */}
      <div className="bg-green-900/20 px-4 py-1 border-b border-green-900/50 flex justify-between items-center text-sm font-['Fira_Code'] uppercase tracking-widest opacity-70">
        <div className="flex items-center gap-2">
          <Monitor size={14} />
          <span>Retro-Terminal v2.4.0</span>
        </div>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-red-900/50" />
          <div className="w-2 h-2 rounded-full bg-yellow-900/50" />
          <div className="w-2 h-2 rounded-full bg-green-900/50" />
        </div>
      </div>

      {/* Output */}
      <div 
        ref={scrollRef}
        className="flex-1 p-6 overflow-y-auto space-y-2 selection:bg-green-900 selection:text-white"
      >
        {lines.map((line) => (
          <div key={line.id} className={`
            ${line.type === 'error' ? 'text-red-500' : ''}
            ${line.type === 'success' ? 'text-cyan-400' : ''}
            ${line.type === 'input' ? 'text-white/80 italic' : ''}
            ${line.type === 'system' ? 'text-yellow-500/80' : ''}
            whitespace-pre-wrap
          `}>
            {line.type === 'input' && <span className="mr-2 text-green-500">&gt;</span>}
            {line.text}
          </div>
        ))}
        {disabled && <div className="animate-pulse">Thinking...</div>}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 bg-black/50 border-t border-green-900/30 flex items-center gap-3">
        <span className="text-green-500 font-bold">&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={disabled}
          autoFocus
          className="bg-transparent border-none outline-none flex-1 text-green-400 placeholder:text-green-900/50"
          placeholder={disabled ? "Please wait..." : "Enter choice (1-9) or command..."}
        />
        <button type="submit" disabled={disabled || !input.trim()} className="text-green-700 hover:text-green-400 transition-colors">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

// C++ Code Display
const CodeViewer: React.FC = () => {
  const cppCode = `#include <iostream>
#include <vector>
#include <string>
#include <thread>
#include <chrono>

using namespace std;

// --- Helper for Typewriter Effect ---
void slowPrint(string text, int delayMs = 50) {
    for (char c : text) {
        cout << c << flush;
        this_thread::sleep_for(chrono::milliseconds(delayMs));
    }
    cout << endl;
}

void clearScreen() {
#ifdef _WIN32
    system("cls");
#else
    system("clear");
#endif
}

class TicTacToe {
    vector<char> board;
    char currentPlayer;

public:
    TicTacToe() : board(9, ' '), currentPlayer('X') {}

    void displayBoard() {
        cout << "\\n  +---+---+---+\\n";
        for (int i = 0; i < 9; i += 3) {
            cout << "  | " << board[i] << " | " << board[i+1] << " | " << board[i+2] << " |\\n";
            cout << "  +---+---+---+\\n";
        }
        cout << endl;
    }

    bool makeMove(int pos) {
        if (pos < 1 || pos > 9 || board[pos-1] != ' ') return false;
        board[pos-1] = currentPlayer;
        return true;
    }

    void switchPlayer() {
        currentPlayer = (currentPlayer == 'X') ? 'O' : 'X';
    }

    char checkWinner() {
        int wins[8][3] = {{0,1,2}, {3,4,5}, {6,7,8}, {0,3,6}, {1,4,7}, {2,5,8}, {0,4,8}, {2,4,6}};
        for (auto& w : wins) {
            if (board[w[0]] != ' ' && board[w[0]] == board[w[1]] && board[w[1]] == board[w[2]])
                return board[w[0]];
        }
        for (char c : board) if (c == ' ') return ' ';
        return 'D'; // Draw
    }

    void run() {
        while (true) {
            clearScreen();
            displayBoard();
            char result = checkWinner();
            if (result != ' ') {
                if (result == 'D') slowPrint("IT'S A DRAW!");
                else slowPrint("PLAYER " + string(1, result) + " WINS!");
                break;
            }

            cout << "Player " << currentPlayer << ", enter move (1-9): ";
            int pos;
            if (!(cin >> pos) || !makeMove(pos)) {
                cin.clear();
                cin.ignore(1000, '\\n');
                slowPrint("INVALID MOVE! TRY AGAIN...", 30);
                this_thread::sleep_for(chrono::seconds(1));
                continue;
            }
            switchPlayer();
        }
    }
};

int main() {
    TicTacToe game;
    game.run();
    return 0;
}`;

  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cppCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group h-full bg-[#111] rounded-lg border border-white/10 overflow-hidden flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2 text-white/50 text-xs font-mono uppercase tracking-widest">
          <Code size={14} />
          <span>tictactoe.cpp</span>
        </div>
        <button 
          onClick={copyToClipboard}
          className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 text-white/60 rounded border border-white/10 transition-colors"
        >
          {copied ? 'COPIED!' : 'COPY CODE'}
        </button>
      </div>
      <pre className="flex-1 p-6 font-['Fira_Code'] text-sm text-green-400/80 overflow-auto whitespace-pre">
        <code>{cppCode}</code>
      </pre>
    </div>
  );
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'game' | 'code'>('game');
  const [gameState, setGameState] = useState<GameState>({
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null,
    history: [],
    isThinking: false
  });
  const [lines, setLines] = useState<TerminalLine[]>([]);

  // ASCII Board Generator
  const renderAsciiBoard = (board: Player[]) => {
    const b = board.map((cell, i) => cell || (i + 1).toString());
    return [
      "  +---+---+---+",
      `  | ${b[0]} | ${b[1]} | ${b[2]} |`,
      "  +---+---+---+",
      `  | ${b[3]} | ${b[4]} | ${b[5]} |`,
      "  +---+---+---+",
      `  | ${b[6]} | ${b[7]} | ${b[8]} |`,
      "  +---+---+---+"
    ].join('\n');
  };

  const addLine = useCallback((text: string, type: TerminalLine['type'] = 'output') => {
    setLines(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), text, type }]);
  }, []);

  const resetGame = useCallback(() => {
    setGameState({
      board: Array(9).fill(null),
      currentPlayer: 'X',
      winner: null,
      history: [],
      isThinking: false
    });
    setLines([]);
    addLine("SYSTEM INITIALIZED...", 'system');
    addLine("TIC-TAC-TOE C++ SIMULATOR v1.0", 'success');
    addLine("PLAYER X STARTS FIRST.");
    addLine(renderAsciiBoard(Array(9).fill(null)));
  }, [addLine]);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  const checkWinner = (board: Player[]): Player | 'Draw' | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6]             // diags
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    if (!board.includes(null)) return 'Draw';
    return null;
  };

  const processCommand = async (cmd: string) => {
    const input = cmd.toLowerCase().trim();
    addLine(cmd, 'input');

    if (input === 'reset' || input === 'clear') {
      resetGame();
      return;
    }

    if (gameState.winner) {
      addLine("GAME OVER. TYPE 'RESET' TO PLAY AGAIN.", 'system');
      return;
    }

    const pos = parseInt(input);
    if (isNaN(pos) || pos < 1 || pos > 9) {
      addLine("ERROR: INVALID INPUT. ENTER A NUMBER BETWEEN 1 AND 9.", 'error');
      return;
    }

    if (gameState.board[pos - 1] !== null) {
      addLine("ERROR: POSITION ALREADY OCCUPIED!", 'error');
      return;
    }

    // Update Game State
    const newBoard = [...gameState.board];
    newBoard[pos - 1] = gameState.currentPlayer;
    const result = checkWinner(newBoard);
    
    setGameState(prev => ({
      ...prev,
      board: newBoard,
      currentPlayer: prev.currentPlayer === 'X' ? 'O' : 'X',
      winner: result
    }));

    // Update Terminal
    addLine(`PLAYER ${gameState.currentPlayer} PLACES AT POSITION ${pos}`);
    addLine(renderAsciiBoard(newBoard));

    if (result) {
      if (result === 'Draw') {
        addLine("THE GAME IS A DRAW!", 'system');
      } else {
        addLine(`PLAYER ${result} IS THE WINNER! CONGRATULATIONS!`, 'success');
      }
      addLine("TYPE 'RESET' TO START A NEW SESSION.", 'system');
    } else {
      addLine(`PLAYER ${gameState.currentPlayer === 'X' ? 'O' : 'X'}'S TURN...`);
    }

    // Optional: Call Gemini for "Pro" Coaching if the user is stuck (using AI for flavor)
    if (input === 'hint' || input === 'coach') {
        setGameState(prev => ({ ...prev, isThinking: true }));
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `Act as a retro terminal coach for a Tic-Tac-Toe game.
            Board state: ${JSON.stringify(newBoard)}
            Current Player: ${gameState.currentPlayer === 'X' ? 'O' : 'X'}
            The board positions are 1-9.
            Give a very short, witty terminal-style hint in all caps. Max 10 words.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt
            });
            addLine(`[COACH]: ${response.text.toUpperCase()}`, 'system');
        } catch (e) {
            addLine("[COACH]: ERROR CONNECTING TO ADVICE SERVER.", 'error');
        } finally {
            setGameState(prev => ({ ...prev, isThinking: false }));
        }
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col p-4 md:p-8 relative">
      {/* HUD Header */}
      <header className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-green-600 p-2 rounded-lg shadow-[0_0_15px_rgba(0,255,0,0.5)]">
            <TerminalIcon size={32} className="text-black" />
          </div>
          <div>
            <h1 className="text-2xl font-['VT323'] tracking-widest text-green-500 uppercase">Tic-Tac-Toe Terminal Simulator</h1>
            <p className="text-xs text-white/40 font-mono tracking-tighter italic">C++ Engine Emulation [Running on Web-V8]</p>
          </div>
        </div>

        <nav className="flex bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
          <button 
            onClick={() => setActiveTab('game')}
            className={`px-6 py-2 rounded-lg flex items-center gap-2 transition-all font-mono text-sm uppercase tracking-wider ${activeTab === 'game' ? 'bg-green-600 text-black font-bold' : 'text-white/60 hover:text-white'}`}
          >
            <Monitor size={16} /> Console
          </button>
          <button 
            onClick={() => setActiveTab('code')}
            className={`px-6 py-2 rounded-lg flex items-center gap-2 transition-all font-mono text-sm uppercase tracking-wider ${activeTab === 'code' ? 'bg-green-600 text-black font-bold' : 'text-white/60 hover:text-white'}`}
          >
            <Code size={16} /> C++ Code
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-7xl mx-auto w-full">
        {/* Console / Code Display */}
        <div className="lg:col-span-8 h-[600px] lg:h-auto">
          {activeTab === 'game' ? (
            <TerminalView 
                lines={lines} 
                onCommand={processCommand} 
                disabled={gameState.isThinking}
            />
          ) : (
            <CodeViewer />
          )}
        </div>

        {/* Info Panel / Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h2 className="text-xs font-mono uppercase text-white/40 tracking-widest mb-4 flex items-center gap-2">
              <RotateCcw size={14} /> Quick Commands
            </h2>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center group cursor-pointer" onClick={() => processCommand('clear')}>
                <span className="text-green-500">clear</span>
                <span className="text-white/30 text-xs">Reset Environment</span>
              </div>
              <div className="flex justify-between items-center group cursor-pointer" onClick={() => processCommand('hint')}>
                <span className="text-green-500">hint</span>
                <span className="text-white/30 text-xs">Ask AI Coach</span>
              </div>
              <div className="border-t border-white/10 my-4" />
              <div className="flex justify-between items-center">
                <span className="text-white/60">Current:</span>
                <span className={`font-bold ${gameState.currentPlayer === 'X' ? 'text-green-500' : 'text-cyan-400'}`}>Player {gameState.currentPlayer}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/60">Status:</span>
                <span className="text-yellow-500">{gameState.winner ? (gameState.winner === 'Draw' ? 'STALEMATE' : 'WINNER FOUND') : 'IN PROGRESS'}</span>
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm flex-1">
             <h2 className="text-xs font-mono uppercase text-white/40 tracking-widest mb-4">Emulation Specs</h2>
             <ul className="text-xs font-mono space-y-2 text-white/60">
               <li>- Language: C++17</li>
               <li>- Graphics: ASCII Extended</li>
               <li>- Frame Delay: 50ms (Simulated)</li>
               <li>- Input: std::cin stream</li>
               <li>- Memory: 4KB stack allocated</li>
               <li>- AI: Google Gemini v3 API</li>
             </ul>
             <div className="mt-8 flex justify-center">
                <div className="w-full h-32 bg-green-900/10 border border-green-500/20 rounded-lg flex items-center justify-center overflow-hidden">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="text-green-500/30 font-mono text-[10px] uppercase">Telemetry Active</div>
                        <div className="w-16 h-1 bg-green-500/20 mt-2 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500/60 w-1/3 animate-[progress_2s_infinite]" />
                        </div>
                    </div>
                </div>
             </div>
          </div>

          <button 
            onClick={resetGame}
            className="w-full bg-red-900/20 hover:bg-red-900/40 border border-red-900/50 text-red-500 py-3 rounded-xl font-mono text-sm uppercase tracking-widest transition-all"
          >
            Kill Process & Restart
          </button>
        </aside>
      </main>

      <footer className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-[10px] font-mono text-white/20 uppercase tracking-[0.2em]">
        <div>Simulation Instance: {Math.random().toString(16).substr(2, 8)}</div>
        <div>Made with React & Gemini</div>
        <div>(c) 1984-2025 Retrotech Inc.</div>
      </footer>

      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};

export default App;
