use std::env;
use std::fs::File;
use std::io::{BufRead, BufReader, Write};
use std::path::Path;

fn main() {
    // Tell cargo to invalidate the built crate whenever the word list changes
    println!("cargo:rerun-if-changed=../canuckle_words.txt");

    let out_dir = env::var("OUT_DIR").unwrap();
    let dest_path = Path::new(&out_dir).join("words.rs");
    let mut f = File::create(&dest_path).unwrap();

    // Read the word list
    let word_file = File::open("../canuckle_words.txt").expect("Failed to open word list");
    let reader = BufReader::new(word_file);

    let mut words: Vec<String> = Vec::new();
    for line in reader.lines() {
        let word = line.unwrap().trim().to_uppercase();
        if word.len() == 5 && word.chars().all(|c| c.is_ascii_alphabetic()) {
            words.push(word);
        }
    }

    // Sort for consistency
    words.sort();
    words.dedup();

    // Write as a static array
    writeln!(f, "/// Embedded Canuckle word list ({} words)", words.len()).unwrap();
    writeln!(f, "pub static WORD_LIST: &[&str] = &[").unwrap();

    for word in &words {
        writeln!(f, "    \"{}\",", word).unwrap();
    }

    writeln!(f, "];").unwrap();

    println!("cargo:warning=Embedded {} words in WASM binary", words.len());
}
