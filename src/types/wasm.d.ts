declare module '/wasm/canuckle_solver_wasm.js' {
  export interface Suggestion {
    word: string;
    entropy: number;
    expected_remaining: number;
    is_possible_answer: boolean;
  }

  export interface CanuckleSolver {
    reset(): void;
    remaining_count(): number;
    get_possible_answers(): string[];
    add_guess(word: string, feedback: string[]): boolean;
    get_suggestions(max_count: number): Suggestion[];
    get_best_guess(): string;
    get_best_starting_word(): string;
    evaluate_guess(guess: string, target: string): string[];
    get_state(): object;
    is_valid_word(word: string): boolean;
    word_count(): number;
  }

  export const CanuckleSolver: {
    new(): CanuckleSolver;
  };

  export default function init(): Promise<void>;
}
