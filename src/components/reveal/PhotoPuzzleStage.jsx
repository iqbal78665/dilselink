import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { GENERATED_IMAGES } from '../../data/occasions.js';
import { playCelebrationChime, playTileSlide } from '../../utils/soundEffects.js';

function createSolvableBoard(size = 3) {
  const total = size * size;
  const emptyVal = total - 1;
  const board = Array.from({ length: total }, (_, i) => i);
  let emptyIdx = emptyVal;
  let lastMoved = -1;
  const shuffleSteps = size === 4 ? 72 : 36;

  for (let step = 0; step < shuffleSteps; step += 1) {
    const row = Math.floor(emptyIdx / size);
    const col = emptyIdx % size;
    const neighbors = [];
    if (row > 0) neighbors.push(emptyIdx - size);
    if (row < size - 1) neighbors.push(emptyIdx + size);
    if (col > 0) neighbors.push(emptyIdx - 1);
    if (col < size - 1) neighbors.push(emptyIdx + 1);

    const choices = neighbors.filter((n) => n !== lastMoved);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    [board[emptyIdx], board[pick]] = [board[pick], board[emptyIdx]];
    lastMoved = emptyIdx;
    emptyIdx = pick;
  }

  if (board.every((val, i) => val === i)) {
    [board[total - 2], board[total - 1]] = [board[total - 1], board[total - 2]];
  }
  return board;
}

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function PhotoPuzzleStage({
  imageUrl,
  theirName = 'Ananya',
  gridSize = 3,
  completeLabel = 'Open your letter',
  onComplete,
}) {
  const size = gridSize === 4 ? 4 : 3;
  const total = size * size;
  const emptyVal = total - 1;
  const photo = imageUrl || GENERATED_IMAGES.puzzle;

  const [tiles, setTiles] = useState(() => createSolvableBoard(size));
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const canvasRef = useRef(null);
  const celebratedRef = useRef(false);
  const swipeStartRef = useRef(null);

  const isSolved = useMemo(() => tiles.every((val, idx) => val === idx), [tiles]);

  useEffect(() => {
    setTiles(createSolvableBoard(size));
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    celebratedRef.current = false;
  }, [size, photo]);

  useEffect(() => {
    if (!started || isSolved) return;
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [started, isSolved]);

  useEffect(() => {
    if (!isSolved || celebratedRef.current) return;
    celebratedRef.current = true;
    playCelebrationChime();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#7e1d4b', '#a63268', '#d97706', '#f59e0b', '#f5ebe0'];
    const particles = Array.from({ length: 48 }, () => ({
      x: w / 2,
      y: h * 0.45,
      vx: (Math.random() - 0.5) * 8,
      vy: -Math.random() * 6.5 - 2,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      life: 1,
    }));

    let rafId;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.rot += p.vr;
        p.life -= 0.015;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      if (alive) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSolved]);

  const handleTileClick = (index) => {
    if (isSolved) return;
    if (!started) setStarted(true);

    const emptyIdx = tiles.indexOf(emptyVal);
    const r1 = Math.floor(index / size);
    const c1 = index % size;
    const r2 = Math.floor(emptyIdx / size);
    const c2 = emptyIdx % size;

    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
      playTileSlide();
      const next = [...tiles];
      [next[index], next[emptyIdx]] = [next[emptyIdx], next[index]];
      setTiles(next);
      setMoves((m) => m + 1);
    }
  };

  const handleTilePointerDown = (e, idx) => {
    swipeStartRef.current = { idx, x: e.clientX, y: e.clientY, slid: false };
  };

  const handleTilePointerMove = (e) => {
    const start = swipeStartRef.current;
    if (!start || start.slid || isSolved) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) < 16) return;

    const emptyIdx = tiles.indexOf(emptyVal);
    const r1 = Math.floor(start.idx / size);
    const c1 = start.idx % size;
    const r2 = Math.floor(emptyIdx / size);
    const c2 = emptyIdx % size;

    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const dr = r2 - r1;
    const dc = c2 - c1;
    const matchesDir =
      (dc === 1 && dx > 12) ||
      (dc === -1 && dx < -12) ||
      (dr === 1 && dy > 12) ||
      (dr === -1 && dy < -12);

    if (matchesDir) {
      start.slid = true;
      handleTileClick(start.idx);
    }
  };

  const handleTilePointerUp = (idx) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (start && start.slid) return;
    handleTileClick(idx);
  };

  const bgPercent = size === 4 ? 100 / 3 : 50;

  return (
    <div className="w-full max-w-md mx-auto rounded-3xl bg-[#fffdf9]/95 text-[#1c1619] border border-[#f3d0df] p-6 sm:p-8 shadow-2xl text-center relative overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
      />

      <p className="text-[11px] uppercase tracking-[0.2em] text-[#9a4d04] font-semibold mb-1.5">
        {size}×{size} Memory Puzzle
      </p>
      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1c1619] mb-1.5">
        {isSolved ? `Picture complete, ${theirName}!` : 'Slide the pieces together'}
      </h2>
      <p className="text-xs sm:text-sm text-[#6f5e63] mb-4 tabular-nums">
        Moves: {moves} · Time: {formatTimer(seconds)}
      </p>

      {/* Puzzle Grid */}
      <div className="relative mx-auto w-[min(280px,100%)] sm:w-[310px] aspect-square rounded-2xl bg-[#fce7f3]/70 p-2 border border-[#f3d0df] shadow-inner touch-none select-none">
        <div
          className={`grid gap-1.5 w-full h-full ${
            size === 4 ? 'grid-cols-4 grid-rows-4' : 'grid-cols-3 grid-rows-3'
          }`}
        >
          {tiles.map((tileValue, idx) => {
            if (tileValue === emptyVal && !isSolved) {
              return (
                <div
                  key="empty"
                  className="rounded-lg bg-[#fff5f0]/85 border border-dashed border-[#dec8ad]"
                />
              );
            }
            const origRow = Math.floor(tileValue / size);
            const origCol = tileValue % size;

            return (
              <motion.button
                key={tileValue}
                layout
                type="button"
                onPointerDown={(e) => handleTilePointerDown(e, idx)}
                onPointerMove={handleTilePointerMove}
                onPointerUp={() => handleTilePointerUp(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTileClick(idx);
                  }
                }}
                className="relative rounded-lg overflow-hidden shadow-xs cursor-pointer touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48]"
                style={{
                  backgroundImage: `url(${photo})`,
                  backgroundSize: `${size * 100}% ${size * 100}%`,
                  backgroundPosition: `${origCol * bgPercent}% ${origRow * bgPercent}%`,
                }}
                aria-label={`Puzzle piece ${tileValue + 1}`}
              />
            );
          })}
        </div>

        {/* Full image reference overlay */}
        {showPreview && !isSolved && (
          <div className="absolute inset-2 rounded-xl overflow-hidden bg-black/35 backdrop-blur-[1px]">
            <img
              src={photo}
              alt="Original puzzle photo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-95"
            />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2.5">
        {!isSolved ? (
          <>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#fff5f0] hover:bg-[#fce7f3] border border-[#f3d0df] text-xs font-medium text-[#5c4650] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showPreview ? 'Hide original' : 'Peek Original'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTiles(createSolvableBoard(size));
                setMoves(0);
                setSeconds(0);
                setStarted(false);
              }}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#fff5f0] hover:bg-[#fce7f3] border border-[#f3d0df] text-xs font-medium text-[#5c4650] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Shuffle</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setTiles(Array.from({ length: total }, (_, i) => i))
              }
              className="min-h-[44px] px-3 py-2 text-xs font-medium text-[#6f5e63] hover:text-[#be123c] cursor-pointer"
            >
              Finish for me
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[48px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{completeLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
