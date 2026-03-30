'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronDown, ChevronUp, Search, ExternalLink } from 'lucide-react';

// Static archive data
const ARCHIVE_DATA = [
  { puzzleNumber: 1400, date: "Mar 14, 2026", word: "RADII", avgGuesses: 5.09, funFact: "Radii are the lines from the centre to the edge of a circle – the building blocks of Pi, celebrated worldwide on March 14." },
  { puzzleNumber: 1399, date: "Mar 13, 2026", word: "PLAIT", avgGuesses: 3.77, funFact: "Plaits, or braids, are more than a hairstyle in many Indigenous cultures – they are sacred and symbolic." },
  { puzzleNumber: 1398, date: "Mar 12, 2026", word: "JETON", avgGuesses: 5.41, funFact: "Jetons are small tokens once used for counting and calculations long before modern calculators existed." },
  { puzzleNumber: 1397, date: "Mar 11, 2026", word: "APHID", avgGuesses: 4.26, funFact: "Aphids are a common pest in Canada, with over 800 species found across the country." },
  { puzzleNumber: 1396, date: "Mar 10, 2026", word: "BOGGY", avgGuesses: 5.09, funFact: "Boggy landscapes are a defining feature of Canada's wilderness, especially across the north." },
  { puzzleNumber: 1395, date: "Mar 9, 2026", word: "PIPES", avgGuesses: 5.43, funFact: "Canada has a long tradition of bagpipe music, especially in communities with strong Scottish roots." },
  { puzzleNumber: 1394, date: "Mar 8, 2026", word: "FEMME", avgGuesses: 5.02, funFact: "Adopted into English from French, femme celebrates women and femininity." },
  { puzzleNumber: 1393, date: "Mar 7, 2026", word: "FRILL", avgGuesses: 4.70, funFact: "No Frills is a Canadian discount supermarket chain that keeps shopping simple and affordable." },
  { puzzleNumber: 1392, date: "Mar 6, 2026", word: "PHOCA", avgGuesses: 4.67, funFact: "Canada's coasts and Arctic waters are home to phoca, the earless seals." },
  { puzzleNumber: 1391, date: "Mar 5, 2026", word: "TEAMS", avgGuesses: 3.90, funFact: "Fifty Canadian Paralympians are bound for the 2026 Winter Paralympics!" },
  { puzzleNumber: 1390, date: "Mar 4, 2026", word: "HYENA", avgGuesses: 4.59, funFact: "Hyena Road is a 2015 Canadian war drama film directed by and starring Paul Gross." },
  { puzzleNumber: 1389, date: "Mar 3, 2026", word: "DRAFT", avgGuesses: 4.10, funFact: "The Wanda Sue was a locally built sternwheeler that cruised the rivers of Kamloops, British Columbia." },
  { puzzleNumber: 1388, date: "Mar 2, 2026", word: "VINES", avgGuesses: 5.84, funFact: "Canada's wine country stretches from coast to coast." },
  { puzzleNumber: 1387, date: "Mar 1, 2026", word: "MAMBA", avgGuesses: 5.46, funFact: "The Saskatoon Mamba are the newest identity in the Canadian Elite Basketball League." },
  { puzzleNumber: 1386, date: "Feb 28, 2026", word: "SLEEP", avgGuesses: 3.90, funFact: "Covenant House is the country's largest agency serving youth who are homeless, trafficked, or at risk." },
  { puzzleNumber: 1385, date: "Feb 27, 2026", word: "BITER", avgGuesses: 4.73, funFact: "In curling, a biter is a stone that just barely touches the scoring area." },
  { puzzleNumber: 1384, date: "Feb 26, 2026", word: "MILKY", avgGuesses: 4.37, funFact: "Canada's dairy industry produces world-class milk and dairy products." },
  { puzzleNumber: 1383, date: "Feb 25, 2026", word: "WRIST", avgGuesses: 3.84, funFact: "Hockey players rely on strong wrists for powerful shots." },
  { puzzleNumber: 1382, date: "Feb 24, 2026", word: "MANIC", avgGuesses: 4.21, funFact: "Self-care and mental health awareness are growing priorities across Canada." },
  { puzzleNumber: 1381, date: "Feb 23, 2026", word: "SPOOR", avgGuesses: 5.13, funFact: "Wildlife tracking using spoor is an important skill for Canadian outdoors enthusiasts." },
];

export function ArchivePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedAnswer, setExpandedAnswer] = useState<number | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredAnswers = ARCHIVE_DATA
    .filter(answer => 
      answer.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      answer.date.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortOrder === 'desc') {
        return b.puzzleNumber - a.puzzleNumber;
      }
      return a.puzzleNumber - b.puzzleNumber;
    });

  const toggleExpand = (puzzleNumber: number) => {
    setExpandedAnswer(expandedAnswer === puzzleNumber ? null : puzzleNumber);
  };

  return (
    <div className="space-y-4">
      {/* Search and Filter */}
      <Card className="shadow-lg bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-red-600" />
            Canuckle Archive
          </CardTitle>
          <CardDescription>
            Browse past Canuckle puzzles and their answers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by word or date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            {/* Sort Button */}
            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="flex items-center gap-2"
            >
              {sortOrder === 'desc' ? (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Newest First
                </>
              ) : (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Oldest First
                </>
              )}
            </Button>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Showing {filteredAnswers.length} puzzles
          </p>
        </CardContent>
      </Card>

      {/* Archive List */}
      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
        {filteredAnswers.map((answer) => (
          <Card
            key={answer.puzzleNumber}
            className="shadow bg-white hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => toggleExpand(answer.puzzleNumber)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Puzzle Number */}
                  <div className="text-gray-400 text-sm font-mono w-16">
                    #{answer.puzzleNumber}
                  </div>

                  {/* Date */}
                  <div className="text-gray-500 text-sm w-28">
                    {answer.date}
                  </div>

                  {/* Word */}
                  <div className="flex gap-1">
                    {answer.word.split('').map((letter, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 bg-red-600 text-white flex items-center justify-center text-sm font-bold rounded"
                      >
                        {letter}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expand Icon */}
                <div className="text-gray-400">
                  {expandedAnswer === answer.puzzleNumber ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </div>
              </div>

              {/* Expanded Content */}
              {expandedAnswer === answer.puzzleNumber && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-500 mb-1">
                        Average Guesses
                      </h4>
                      <p className="text-lg">{answer.avgGuesses.toFixed(2)}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-500 mb-1">
                        Puzzle Number
                      </h4>
                      <p className="text-lg">#{answer.puzzleNumber}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <h4 className="text-sm font-semibold text-red-600 mb-1">
                      🍁 Canadian Fun Fact
                    </h4>
                    <p className="text-gray-600">{answer.funFact}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAnswers.length === 0 && (
        <Card className="shadow-lg bg-white">
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">No puzzles found matching your search.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
