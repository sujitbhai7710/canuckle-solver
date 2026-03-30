import { NextRequest, NextResponse } from 'next/server';
import { validateGuess, getLetterFrequency, fetchArchive } from '@/lib/canuckle';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { guess, targetWord } = body;
    
    if (!guess || !targetWord) {
      return NextResponse.json(
        { success: false, error: 'Missing guess or targetWord' },
        { status: 400 }
      );
    }
    
    const result = validateGuess(guess.toUpperCase(), targetWord.toUpperCase());
    
    return NextResponse.json({
      success: true,
      ...result
    });
  } catch (_error) {
    return NextResponse.json(
      { success: false, error: 'Failed to validate guess' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Return letter frequency analysis for strategy help
    const archive = await fetchArchive();
    
    if (!archive.success || !archive.data) {
      return NextResponse.json(
        { success: false, error: 'Failed to get word data' },
        { status: 500 }
      );
    }
    
    const words = archive.data.map(a => a.word);
    const frequency = getLetterFrequency(words);
    
    // Sort by frequency
    const sortedFrequency = Object.entries(frequency)
      .sort(([, a], [, b]) => b - a)
      .reduce((acc, [key, value]) => {
        acc[key] = value;
        return acc;
      }, {} as Record<string, number>);
    
    return NextResponse.json({
      success: true,
      letterFrequency: sortedFrequency,
      bestStartingLetters: Object.keys(sortedFrequency).slice(0, 5),
      totalWords: words.length
    });
  } catch (_error) {
    return NextResponse.json(
      { success: false, error: 'Failed to analyze words' },
      { status: 500 }
    );
  }
}
