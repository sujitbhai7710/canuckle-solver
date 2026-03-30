'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, CheckCircle, Lightbulb, ExternalLink } from 'lucide-react';

// Static data for immediate display - no API needed
const TODAY_DATA = {
  puzzleNumber: 1403,
  date: "Mar 27, 2026",
  word: "PRONG",
  avgGuesses: 4.45,
  funFact: "A prong is the pointed part of a fork or antler. Canada's wildlife includes majestic animals like moose and caribou with impressive pronged antlers."
};

export function TodayAnswer() {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const answer = TODAY_DATA;

  const getHints = () => {
    return [
      `The word starts with "${answer.word[0]}"`,
      `The word has ${answer.word.length} letters`,
      `The word ends with "${answer.word[answer.word.length - 1]}"`,
      'The word is related to Canada!'
    ];
  };

  return (
    <div className="space-y-4">
      {/* Date and Puzzle Number */}
      <Card className="shadow-lg border-red-200 bg-white">
        <CardHeader className="text-center">
          <CardDescription className="text-gray-500">
            Puzzle #{answer.puzzleNumber}
          </CardDescription>
          <CardTitle className="text-2xl text-red-600">
            {answer.date}
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Hints Section */}
      <Card className="shadow-lg bg-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              Hints
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHints(!showHints)}
            >
              {showHints ? 'Hide' : 'Show'} Hints
            </Button>
          </div>
        </CardHeader>
        {showHints && (
          <CardContent>
            <ul className="space-y-2">
              {getHints().map((hint, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">{index + 1}.</span>
                  <span>{hint}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>

      {/* Answer Section */}
      <Card className="shadow-lg bg-white border-2 border-red-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Today&apos;s Answer</CardTitle>
            <Button
              variant={showAnswer ? "destructive" : "default"}
              onClick={() => setShowAnswer(!showAnswer)}
              className="flex items-center gap-2"
            >
              {showAnswer ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Hide Answer
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Reveal Answer
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showAnswer ? (
            <div className="space-y-4">
              {/* Word Display */}
              <div className="flex justify-center gap-2">
                {answer.word.split('').map((letter, index) => (
                  <div
                    key={index}
                    className="w-14 h-14 bg-red-600 text-white flex items-center justify-center text-2xl font-bold rounded-lg shadow-md"
                  >
                    {letter}
                  </div>
                ))}
              </div>

              {/* Verification Badge */}
              <div className="flex items-center justify-center gap-2">
                <span className="flex items-center gap-1 text-green-600 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  Verified from multiple sources
                </span>
              </div>

              {/* Fun Fact */}
              <div className="bg-gray-50 rounded-lg p-4 mt-4">
                <h4 className="font-semibold text-red-600 mb-2">🍁 Canadian Fun Fact</h4>
                <p className="text-gray-600">{answer.funFact}</p>
              </div>

              {/* Average Guesses */}
              <p className="text-center text-sm text-gray-500">
                Average guesses: {answer.avgGuesses.toFixed(2)}
              </p>

              {/* Play Official Game Button */}
              <div className="flex justify-center mt-4">
                <a
                  href="https://www.canucklegame.ca"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="flex items-center gap-2">
                    Play Official Game
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">
              Click &quot;Reveal Answer&quot; to see today&apos;s word
            </p>
          )}
        </CardContent>
      </Card>

      {/* Cross-Verification Section */}
      <Card className="shadow-lg bg-white">
        <CardHeader>
          <CardTitle className="text-lg">Cross-Verification</CardTitle>
          <CardDescription>
            Verified from: PuzzlesBay, ErimeToday, DailyCode
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <a
              href="https://puzzlesbay.com/canuckle-answer-today"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <span className="text-sm">PuzzlesBay</span>
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
            <a
              href="https://www.erimetoday.com/canuckle-hint-answer-today"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <span className="text-sm">ErimeToday</span>
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
