'use client';

import { useState, useEffect, useCallback } from 'react';

interface Suggestion {
  word: string;
  entropy: number;
  expected_remaining: number;
  is_possible_answer: boolean;
}

interface CanuckleSolver {
  reset(): void;
  remaining_count(): number;
  get_possible_answers(): string[];
  add_guess(word: string, feedback: string[]): boolean;
  get_suggestions(max_count: number): Suggestion[];
  get_best_guess(): string;
  word_count(): number;
}

interface WasmModule {
  CanuckleSolver: new () => CanuckleSolver;
}

let WasmModule: WasmModule | null = null;
let wasmLoading = false;
let wasmPromise: Promise<void> | null = null;

async function loadWasm(): Promise<void> {
  if (WasmModule) return;
  if (wasmLoading && wasmPromise) return wasmPromise;
  wasmLoading = true;
  wasmPromise = (async () => {
    try {
      // @ts-expect-error - Dynamic WASM import
      const wasmModule = await import(/* webpackIgnore: true */ '/wasm/canuckle_solver_wasm.js');
      await wasmModule.default();
      WasmModule = wasmModule as WasmModule;
    } catch (error) {
      console.error('Failed to load WASM:', error);
      throw error;
    } finally {
      wasmLoading = false;
    }
  })();
  return wasmPromise;
}

function useWasmSolver() {
  const [solver, setSolver] = useState<CanuckleSolver | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWasm()
      .then(() => { if (WasmModule) setSolver(new WasmModule.CanuckleSolver()); })
      .catch((err) => setError(err.message || 'Failed to load WASM'))
      .finally(() => setLoading(false));
  }, []);

  const reset = useCallback(() => {
    if (solver) { solver.reset(); if (WasmModule) setSolver(new WasmModule.CanuckleSolver()); }
  }, [solver]);

  return { solver, loading, error, reset };
}

export function SolverPage() {
  const { solver, loading, error, reset: resetSolver } = useWasmSolver();
  const [guesses, setGuesses] = useState<{ word: string; feedback: string[] }[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [possibleAnswers, setPossibleAnswers] = useState<string[]>([]);
  const [remainingCount, setRemainingCount] = useState(0);
  const [keyboardState, setKeyboardState] = useState<Record<string, string>>({});

  useEffect(() => {
    if (solver) {
      if (guesses.length > 0) {
        solver.reset();
        for (const g of guesses) solver.add_guess(g.word, g.feedback);
      }
      setSuggestions(solver.get_suggestions(10));
      setPossibleAnswers(guesses.length > 0 ? solver.get_possible_answers().slice(0, 20) : []);
      setRemainingCount(guesses.length > 0 ? solver.remaining_count() : solver.word_count());
    }
  }, [solver, guesses]);

  const handleAddGuess = useCallback((word: string, feedback: string[]) => {
    if (!solver) return;
    const upperWord = word.toUpperCase();
    setGuesses([...guesses, { word: upperWord, feedback }]);
    const newKeyboardState = { ...keyboardState };
    upperWord.split('').forEach((letter, i) => {
      const state = feedback[i];
      if (state === 'correct') newKeyboardState[letter] = 'correct';
      else if (state === 'present' && newKeyboardState[letter] !== 'correct') newKeyboardState[letter] = 'present';
      else if (!newKeyboardState[letter]) newKeyboardState[letter] = 'absent';
    });
    setKeyboardState(newKeyboardState);
    setCurrentGuess('');
  }, [solver, guesses, keyboardState]);

  const handleKeyPress = useCallback((key: string) => {
    if (key === 'BACK') setCurrentGuess(currentGuess.slice(0, -1));
    else if (key === 'ENTER') { }
    else if (currentGuess.length < 5) setCurrentGuess(currentGuess + key);
  }, [currentGuess]);

  const handleReset = useCallback(() => {
    setGuesses([]); setCurrentGuess(''); setKeyboardState({}); resetSolver();
  }, [resetSolver]);

  const getLetterColor = (state: string) => {
    if (state === 'correct') return { background: '#16a34a', color: 'white' };
    if (state === 'present') return { background: '#ca8a04', color: 'white' };
    if (state === 'absent') return { background: '#6b7280', color: 'white' };
    return { background: '#e5e7eb', color: '#1f2937' };
  };

  const getKeyColor = (key: string) => {
    const state = keyboardState[key];
    if (state === 'correct') return { background: '#16a34a', color: 'white' };
    if (state === 'present') return { background: '#ca8a04', color: 'white' };
    if (state === 'absent') return { background: '#6b7280', color: 'white' };
    return { background: '#e5e7eb', color: '#1f2937' };
  };

  const keyboard = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
  ];

  const FeedbackSelector = ({ guess, onSubmit }: { guess: string; onSubmit: (feedback: string[]) => void }) => {
    const [feedback, setFeedback] = useState<string[]>(['absent', 'absent', 'absent', 'absent', 'absent']);
    const cycleFeedback = (index: number) => {
      const newFeedback = [...feedback];
      const states = ['absent', 'present', 'correct'];
      newFeedback[index] = states[(states.indexOf(feedback[index]) + 1) % 3];
      setFeedback(newFeedback);
    };

    return (
      <div style={{ marginTop: '16px', padding: '16px', background: '#f9fafb', borderRadius: '8px' }}>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Click each letter to set feedback:</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '16px' }}>
          {guess.split('').map((letter, i) => (
            <button key={i} onClick={() => cycleFeedback(i)} style={{
              width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', fontWeight: 'bold', borderRadius: '8px', border: 'none', cursor: 'pointer',
              ...getLetterColor(feedback[i])
            }}>{letter}</button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
          <button onClick={() => onSubmit(feedback)} style={{ padding: '8px 16px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Submit Guess</button>
          <button onClick={() => setCurrentGuess('')} style={{ padding: '8px 16px', background: '#e5e7eb', color: '#374151', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
        </div>
      </div>
    );
  };

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}><div style={{ textAlign: 'center' }}><div style={{ width: '48px', height: '48px', border: '3px solid #dc2626', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div><p style={{ color: '#6b7280' }}>Loading WASM Solver...</p></div></div>;
  if (error) return <div style={{ background: 'white', borderRadius: '12px', padding: '32px', textAlign: 'center' }}><p style={{ color: '#dc2626' }}>Failed to load WASM solver: {error}</p><button onClick={() => window.location.reload()} style={{ marginTop: '16px', padding: '8px 16px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Retry</button></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{remainingCount}</div>
          <div style={{ fontSize: '12px', color: '#6b7280' }}>Possible Words</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{guesses.length}</div>
          <div style={{ fontSize: '12px', color: '#6b7280' }}>Guesses Made</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{suggestions[0] ? suggestions[0].entropy.toFixed(2) : '0.00'}</div>
          <div style={{ fontSize: '12px', color: '#6b7280' }}>Best Entropy</div>
        </div>
      </div>

      {/* Best Suggestions */}
      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>💡 Best Guesses</h3>
          <button onClick={handleReset} style={{ padding: '8px 16px', background: '#e5e7eb', color: '#374151', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>🔄 Reset</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {suggestions.slice(0, 5).map((s, i) => (
            <button key={s.word} onClick={() => setCurrentGuess(s.word)} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px',
              background: i === 0 ? '#dcfce7' : s.is_possible_answer ? '#eff6ff' : '#f9fafb',
              border: i === 0 ? '2px solid #16a34a' : 'none', borderRadius: '8px', cursor: 'pointer', width: '100%', textAlign: 'left'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{s.word}</span>
                {i === 0 && <span style={{ fontSize: '10px', background: '#16a34a', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>BEST</span>}
                {s.is_possible_answer && <span style={{ fontSize: '10px', background: '#2563eb', color: 'white', padding: '2px 8px', borderRadius: '4px' }}>POSSIBLE</span>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14px', fontWeight: '500' }}>Entropy: {s.entropy.toFixed(3)}</div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>~{s.expected_remaining.toFixed(1)} words left</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Guess Grid */}
      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h3 style={{ margin: '0 0 16px' }}>Your Guesses</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          {guesses.map((g, guessIndex) => (
            <div key={guessIndex} style={{ display: 'flex', justifyContent: 'center', gap: '4px' }}>
              {g.word.split('').map((letter, i) => (
                <div key={i} style={{ width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold', borderRadius: '8px', ...getLetterColor(g.feedback[i]) }}>{letter}</div>
              ))}
            </div>
          ))}
          {guesses.length < 6 && currentGuess && <FeedbackSelector guess={currentGuess} onSubmit={(feedback) => handleAddGuess(currentGuess, feedback)} />}
          {[...Array(Math.max(0, 6 - guesses.length))].map((_, rowIndex) => (
            <div key={rowIndex} style={{ display: 'flex', justifyContent: 'center', gap: '4px' }}>
              {[...Array(5)].map((_, i) => <div key={i} style={{ width: '48px', height: '48px', borderRadius: '8px', border: '2px solid #e5e7eb' }} />)}
            </div>
          ))}
        </div>

        {/* Input */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <input type="text" maxLength={5} value={currentGuess} onChange={(e) => setCurrentGuess(e.target.value.toUpperCase())} placeholder="Type a guess..." style={{ flex: 1, padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '18px', textTransform: 'uppercase', letterSpacing: '2px' }} />
          <button disabled={currentGuess.length !== 5} style={{ padding: '12px 16px', background: currentGuess.length === 5 ? '#dc2626' : '#9ca3af', color: 'white', border: 'none', borderRadius: '8px', cursor: currentGuess.length === 5 ? 'pointer' : 'not-allowed', fontWeight: 'bold' }}>Set Feedback</button>
        </div>

        {/* Keyboard */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {keyboard.map((row, rowIndex) => (
            <div key={rowIndex} style={{ display: 'flex', justifyContent: 'center', gap: '4px' }}>
              {row.map((key) => (
                <button key={key} onClick={() => handleKeyPress(key)} style={{
                  minWidth: key === 'ENTER' || key === 'BACK' ? '60px' : '36px', padding: '16px 8px',
                  borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px',
                  background: key === 'ENTER' || key === 'BACK' ? '#d1d5db' : getKeyColor(key).background,
                  color: key === 'ENTER' || key === 'BACK' ? '#374151' : getKeyColor(key).color,
                }}>{key === 'BACK' ? '⌫' : key}</button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Possible Answers */}
      {possibleAnswers.length > 0 && possibleAnswers.length <= 20 && (
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ margin: '0 0 8px' }}>Remaining Possible Answers</h3>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 16px' }}>{possibleAnswers.length} words match your guesses</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {possibleAnswers.map((word) => (
              <button key={word} onClick={() => setCurrentGuess(word)} style={{ padding: '8px 16px', background: '#fef2f2', color: '#991b1b', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>{word}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
