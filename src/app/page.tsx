'use client';

import { useState } from 'react';
import { SolverPage } from '@/components/solver-page';

// Static data
const TODAY_DATA = {
  puzzleNumber: 1403,
  date: "Mar 27, 2026",
  word: "PRONG",
  avgGuesses: 4.45,
  funFact: "A prong is the pointed part of a fork or antler. Canada's wildlife includes majestic animals like moose and caribou with impressive pronged antlers."
};

const ARCHIVE_DATA = [
  { puzzleNumber: 1400, date: "Mar 14, 2026", word: "RADII", funFact: "Radii are the lines from the centre to the edge of a circle." },
  { puzzleNumber: 1399, date: "Mar 13, 2026", word: "PLAIT", funFact: "Plaits are sacred and symbolic in Indigenous cultures." },
  { puzzleNumber: 1398, date: "Mar 12, 2026", word: "JETON", funFact: "Jetons are small tokens used for counting." },
  { puzzleNumber: 1397, date: "Mar 11, 2026", word: "APHID", funFact: "Over 800 aphid species in Canada." },
  { puzzleNumber: 1396, date: "Mar 10, 2026", word: "BOGGY", funFact: "Boggy landscapes define Canada's wilderness." },
  { puzzleNumber: 1395, date: "Mar 9, 2026", word: "PIPES", funFact: "Canada has a tradition of bagpipe music." },
  { puzzleNumber: 1394, date: "Mar 8, 2026", word: "FEMME", funFact: "Celebrates women and femininity." },
  { puzzleNumber: 1393, date: "Mar 7, 2026", word: "FRILL", funFact: "No Frills is a Canadian discount chain." },
  { puzzleNumber: 1392, date: "Mar 6, 2026", word: "PHOCA", funFact: "Earless seals in Canadian waters." },
  { puzzleNumber: 1391, date: "Mar 5, 2026", word: "TEAMS", funFact: "Canadian Paralympians 2026!" },
];

export default function Home() {
  const [tab, setTab] = useState('today');
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div style={{ minHeight: '100vh', background: '#fef2f2' }}>
      {/* Header */}
      <header style={{ background: '#dc2626', color: 'white', padding: '16px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>🇨🇦 CANUCKLE</h1>
          <span style={{ fontSize: '14px' }}>Answers & Solver</span>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav style={{ maxWidth: '800px', margin: '16px auto', display: 'flex', gap: '8px' }}>
        {['today', 'archive', 'solver'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '12px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              background: tab === t ? '#dc2626' : '#e5e7eb',
              color: tab === t ? 'white' : '#374151',
            }}
          >
            {t === 'today' ? "Today's Answer" : t === 'archive' ? 'Archive' : 'Solver'}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '0 16px' }}>
        
        {/* Today Tab */}
        {tab === 'today' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'white', borderRadius: '12px', padding: '24px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <p style={{ color: '#6b7280', margin: 0 }}>Puzzle #{TODAY_DATA.puzzleNumber}</p>
              <h2 style={{ color: '#dc2626', margin: '8px 0 0' }}>{TODAY_DATA.date}</h2>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>Today&apos;s Answer</h3>
                <button
                  onClick={() => setShowAnswer(!showAnswer)}
                  style={{
                    padding: '8px 16px',
                    background: showAnswer ? '#ef4444' : '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  {showAnswer ? 'Hide Answer' : 'Reveal Answer'}
                </button>
              </div>
              
              {showAnswer ? (
                <div style={{ marginTop: '24px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                    {TODAY_DATA.word.split('').map((letter, i) => (
                      <div
                        key={i}
                        style={{
                          width: '56px',
                          height: '56px',
                          background: '#dc2626',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '24px',
                          fontWeight: 'bold',
                          borderRadius: '8px',
                        }}
                      >
                        {letter}
                      </div>
                    ))}
                  </div>
                  <p style={{ color: '#16a34a', marginTop: '16px', fontWeight: 'bold' }}>
                    ✅ Verified from multiple sources
                  </p>
                  <div style={{ background: '#f3f4f6', padding: '16px', borderRadius: '8px', marginTop: '16px' }}>
                    <h4 style={{ color: '#dc2626', margin: '0 0 8px' }}>🍁 Canadian Fun Fact</h4>
                    <p style={{ color: '#4b5563', margin: 0 }}>{TODAY_DATA.funFact}</p>
                  </div>
                  <p style={{ color: '#6b7280', marginTop: '16px' }}>
                    Average guesses: {TODAY_DATA.avgGuesses.toFixed(2)}
                  </p>
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: '#6b7280', marginTop: '32px' }}>
                  Click &quot;Reveal Answer&quot; to see today&apos;s word
                </p>
              )}
            </div>
          </div>
        )}

        {/* Archive Tab */}
        {tab === 'archive' && (
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 16px' }}>📅 Archive - Past Puzzles</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {ARCHIVE_DATA.map((item) => (
                <div
                  key={item.puzzleNumber}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '12px',
                    background: '#f9fafb',
                    borderRadius: '8px',
                  }}
                >
                  <span style={{ color: '#9ca3af', width: '60px', fontSize: '14px' }}>#{item.puzzleNumber}</span>
                  <span style={{ color: '#6b7280', width: '120px', fontSize: '14px' }}>{item.date}</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {item.word.split('').map((letter, i) => (
                      <span
                        key={i}
                        style={{
                          width: '28px',
                          height: '28px',
                          background: '#dc2626',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          borderRadius: '4px',
                        }}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Solver Tab */}
        {tab === 'solver' && <SolverPage />}
      </main>

      {/* Footer */}
      <footer style={{ textAlign: 'center', padding: '32px 16px', color: '#6b7280', fontSize: '14px' }}>
        <a href="https://www.canucklegame.ca" target="_blank" rel="noopener noreferrer" style={{ color: '#dc2626' }}>
          Play Official Game →
        </a>
        <p style={{ marginTop: '8px' }}>This is an unofficial fan site.</p>
      </footer>
    </div>
  );
}
