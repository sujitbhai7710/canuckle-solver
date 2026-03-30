use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};
use std::collections::HashMap;

/// Feedback pattern for a guess (like Wordle colors)
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum LetterFeedback {
    #[serde(rename = "absent")]
    Absent,  // Gray - letter not in word
    #[serde(rename = "present")]
    Present, // Yellow - letter in word but wrong position
    #[serde(rename = "correct")]
    Correct, // Green - letter in correct position
}

/// Result of a guess evaluation
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GuessResult {
    pub word: String,
    pub feedback: Vec<LetterFeedback>,
}

/// Suggestion from the solver
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Suggestion {
    pub word: String,
    pub entropy: f64,
    pub expected_remaining: f64,
    pub is_possible_answer: bool,
}

/// Solver state
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SolverState {
    pub possible_answers: Vec<String>,
    pub all_words: Vec<String>,
    pub guesses: Vec<GuessResult>,
    pub suggestions: Vec<Suggestion>,
}

// Include the word list embedded in binary
include!(concat!(env!("OUT_DIR"), "/words.rs"));

/// Calculate the feedback pattern for a guess against a target word
fn get_feedback(guess: &str, target: &str) -> [LetterFeedback; 5] {
    let mut feedback = [LetterFeedback::Absent; 5];
    let guess_chars: Vec<char> = guess.chars().collect();
    let target_chars: Vec<char> = target.chars().collect();
    let mut target_used = [false; 5];

    // First pass: find correct positions (green)
    for i in 0..5 {
        if guess_chars[i] == target_chars[i] {
            feedback[i] = LetterFeedback::Correct;
            target_used[i] = true;
        }
    }

    // Second pass: find present letters (yellow)
    for i in 0..5 {
        if feedback[i] == LetterFeedback::Correct {
            continue;
        }
        for j in 0..5 {
            if !target_used[j] && guess_chars[i] == target_chars[j] {
                feedback[i] = LetterFeedback::Present;
                target_used[j] = true;
                break;
            }
        }
    }

    feedback
}

/// Convert feedback array to a unique pattern ID (3^5 = 243 possible patterns)
fn feedback_to_pattern_id(feedback: &[LetterFeedback; 5]) -> u32 {
    let mut id = 0u32;
    for (i, &f) in feedback.iter().enumerate() {
        let v = match f {
            LetterFeedback::Absent => 0,
            LetterFeedback::Present => 1,
            LetterFeedback::Correct => 2,
        };
        id += v * 3u32.pow(i as u32);
    }
    id
}

/// Calculate entropy for a guess given the remaining possible answers
/// Higher entropy = more information = better guess
fn calculate_entropy(guess: &str, possible_answers: &[String]) -> f64 {
    if possible_answers.is_empty() {
        return 0.0;
    }

    // Count occurrences of each feedback pattern
    let mut pattern_counts: HashMap<u32, usize> = HashMap::new();

    for target in possible_answers {
        let feedback = get_feedback(guess, target);
        let pattern_id = feedback_to_pattern_id(&feedback);
        *pattern_counts.entry(pattern_id).or_insert(0) += 1;
    }

    // Calculate entropy: -sum(p_i * log2(p_i))
    let total = possible_answers.len() as f64;
    let mut entropy = 0.0;

    for &count in pattern_counts.values() {
        if count > 0 {
            let p = count as f64 / total;
            entropy -= p * p.log2();
        }
    }

    entropy
}

/// Calculate expected remaining words after a guess
fn calculate_expected_remaining(guess: &str, possible_answers: &[String]) -> f64 {
    if possible_answers.is_empty() {
        return 0.0;
    }

    let mut pattern_counts: HashMap<u32, usize> = HashMap::new();

    for target in possible_answers {
        let feedback = get_feedback(guess, target);
        let pattern_id = feedback_to_pattern_id(&feedback);
        *pattern_counts.entry(pattern_id).or_insert(0) += 1;
    }

    let total = possible_answers.len() as f64;
    let mut expected = 0.0;

    for &count in pattern_counts.values() {
        let p = count as f64 / total;
        expected += p * count as f64;
    }

    expected
}

/// Filter possible answers based on a guess and its feedback
fn filter_answers(possible_answers: &[String], guess: &str, feedback: &[LetterFeedback]) -> Vec<String> {
    possible_answers
        .iter()
        .filter(|target| {
            let target_feedback = get_feedback(guess, target);
            target_feedback.as_ref() == feedback
        })
        .cloned()
        .collect()
}

/// Check if a word is still possible given all previous guesses
fn is_word_possible(word: &str, guesses: &[GuessResult]) -> bool {
    for guess in guesses {
        let feedback = get_feedback(&guess.word, word);
        if feedback.as_ref() != &guess.feedback {
            return false;
        }
    }
    true
}

/// Get top suggestions based on entropy
fn get_top_suggestions(
    possible_answers: &[String],
    all_words: &[String],
    max_suggestions: usize,
) -> Vec<Suggestion> {
    let possible_set: std::collections::HashSet<_> = possible_answers.iter().cloned().collect();

    let mut suggestions: Vec<Suggestion> = all_words
        .iter()
        .map(|word| {
            let entropy = calculate_entropy(word, possible_answers);
            let expected_remaining = calculate_expected_remaining(word, possible_answers);
            let is_possible_answer = possible_set.contains(word);
            Suggestion {
                word: word.clone(),
                entropy,
                expected_remaining,
                is_possible_answer,
            }
        })
        .collect();

    // Sort by entropy (descending), then prefer possible answers
    suggestions.sort_by(|a, b| {
        // First, prefer words with higher entropy
        let entropy_cmp = b.entropy.partial_cmp(&a.entropy).unwrap();
        if entropy_cmp != std::cmp::Ordering::Equal {
            return entropy_cmp;
        }
        // Then prefer possible answers
        b.is_possible_answer.cmp(&a.is_possible_answer)
    });

    suggestions.truncate(max_suggestions);
    suggestions
}

/// WASM-exposed solver class
#[wasm_bindgen]
pub struct CanuckleSolver {
    all_words: Vec<String>,
    possible_answers: Vec<String>,
    guesses: Vec<GuessResult>,
}

#[wasm_bindgen]
impl CanuckleSolver {
    /// Create a new solver instance with embedded word list
    #[wasm_bindgen(constructor)]
    pub fn new() -> Self {
        let all_words: Vec<String> = WORD_LIST.iter().map(|s| s.to_string()).collect();
        let possible_answers = all_words.clone();

        Self {
            all_words,
            possible_answers,
            guesses: Vec::new(),
        }
    }

    /// Reset the solver to initial state
    #[wasm_bindgen]
    pub fn reset(&mut self) {
        self.possible_answers = self.all_words.clone();
        self.guesses.clear();
    }

    /// Get the number of remaining possible answers
    #[wasm_bindgen]
    pub fn remaining_count(&self) -> usize {
        self.possible_answers.len()
    }

    /// Get all remaining possible answers
    #[wasm_bindgen]
    pub fn get_possible_answers(&self) -> Vec<JsValue> {
        self.possible_answers
            .iter()
            .map(|s| JsValue::from_str(s))
            .collect()
    }

    /// Record a guess and update the solver state
    /// feedback should be an array of "correct", "present", or "absent"
    #[wasm_bindgen]
    pub fn add_guess(&mut self, word: String, feedback: Vec<JsValue>) -> bool {
        if word.len() != 5 || feedback.len() != 5 {
            return false;
        }

        let parsed_feedback: Vec<LetterFeedback> = feedback
            .iter()
            .filter_map(|v| v.as_string())
            .map(|s| match s.as_str() {
                "correct" => LetterFeedback::Correct,
                "present" => LetterFeedback::Present,
                _ => LetterFeedback::Absent,
            })
            .collect();

        if parsed_feedback.len() != 5 {
            return false;
        }

        let guess_result = GuessResult {
            word: word.to_uppercase(),
            feedback: parsed_feedback,
        };

        self.possible_answers = filter_answers(&self.possible_answers, &word.to_uppercase(), &guess_result.feedback);
        self.guesses.push(guess_result);

        true
    }

    /// Get the best suggestions for the next guess
    #[wasm_bindgen]
    pub fn get_suggestions(&self, max_count: usize) -> JsValue {
        let suggestions = get_top_suggestions(&self.possible_answers, &self.all_words, max_count);
        serde_wasm_bindgen::to_value(&suggestions).unwrap_or(JsValue::NULL)
    }

    /// Get the best single suggestion (highest entropy)
    #[wasm_bindgen]
    pub fn get_best_guess(&self) -> String {
        if self.possible_answers.len() == 1 {
            return self.possible_answers[0].clone();
        }

        let suggestions = get_top_suggestions(&self.possible_answers, &self.all_words, 1);
        if suggestions.is_empty() {
            "ABOUT".to_string() // fallback - common starter
        } else {
            suggestions[0].word.clone()
        }
    }

    /// Get the best starting word (entropy-based)
    #[wasm_bindgen]
    pub fn get_best_starting_word(&self) -> String {
        let suggestions = get_top_suggestions(&self.all_words, &self.all_words, 1);
        if suggestions.is_empty() {
            "ABOUT".to_string()
        } else {
            suggestions[0].word.clone()
        }
    }

    /// Evaluate what feedback a guess would give against a target
    #[wasm_bindgen]
    pub fn evaluate_guess(&self, guess: String, target: String) -> Vec<JsValue> {
        let feedback = get_feedback(&guess.to_uppercase(), &target.to_uppercase());
        feedback
            .iter()
            .map(|f| {
                JsValue::from_str(match f {
                    LetterFeedback::Correct => "correct",
                    LetterFeedback::Present => "present",
                    LetterFeedback::Absent => "absent",
                })
            })
            .collect()
    }

    /// Get the current solver state as JSON
    #[wasm_bindgen]
    pub fn get_state(&self) -> JsValue {
        let state = SolverState {
            possible_answers: self.possible_answers.clone(),
            all_words: self.all_words.clone(),
            guesses: self.guesses.clone(),
            suggestions: get_top_suggestions(&self.possible_answers, &self.all_words, 10),
        };
        serde_wasm_bindgen::to_value(&state).unwrap_or(JsValue::NULL)
    }

    /// Check if word is in the word list
    #[wasm_bindgen]
    pub fn is_valid_word(&self, word: String) -> bool {
        let upper = word.to_uppercase();
        self.all_words.contains(&upper)
    }

    /// Get total word count
    #[wasm_bindgen]
    pub fn word_count(&self) -> usize {
        self.all_words.len()
    }
}

/// Initialize the WASM module (for console error panic hook)
#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}
