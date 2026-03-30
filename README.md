# 🍁 Canuckle Solver

An entropy-based Canuckle solver built with Rust WASM and Next.js.

## Features

- **Entropy-Based Algorithm**: Uses Shannon entropy calculation (same approach as WordleBot) to find optimal guesses
- **Embedded Word List**: 1,400 Canuckle words embedded directly in the WASM binary
- **Fast Performance**: WASM runs at near-native speed in the browser
- **Today's Answer**: Shows the current day's Canuckle answer
- **Archive**: Browse past Canuckle puzzles
- **Interactive Solver**: Get optimal suggestions based on your guesses

## Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4
- **Solver**: Rust compiled to WebAssembly (WASM)
- **Algorithm**: Shannon entropy for information gain optimization

## How It Works

The solver uses entropy to measure how much information each possible guess provides. Higher entropy = better guess for narrowing down the possible answers.

For each guess, the solver:
1. Calculates all possible feedback patterns (3^5 = 243 patterns)
2. Computes the probability distribution of each pattern
3. Calculates entropy: H = -Σ p_i * log2(p_i)
4. Ranks guesses by entropy (higher is better)

## Getting Started

```bash
# Install dependencies
npm install

# Build the WASM solver (requires Rust and wasm-pack)
cd canuckle-solver-wasm
wasm-pack build --target web --out-dir ../public/wasm
cd ..

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── canuckle-solver-wasm/    # Rust WASM solver
│   ├── src/
│   │   └── lib.rs          # Entropy algorithm implementation
│   ├── build.rs            # Embeds word list in binary
│   └── Cargo.toml
├── public/
│   └── wasm/               # Compiled WASM files
├── src/
│   ├── app/                # Next.js app router
│   ├── components/         # React components
│   └── lib/                # Utilities
└── package.json
```

## API

The WASM solver exposes these methods:

| Method | Description |
|--------|-------------|
| `get_best_guess()` | Returns optimal guess with highest entropy |
| `get_suggestions(n)` | Top N suggestions sorted by entropy |
| `add_guess(word, feedback)` | Update state with your guess results |
| `get_possible_answers()` | Get remaining possible words |
| `remaining_count()` | Count of remaining possible answers |

## License

MIT
