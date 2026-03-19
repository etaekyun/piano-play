"use client"

import { useState } from "react"
import { ChevronLeft, Music2, UserRound, Save, Check, CloudOff } from "lucide-react"
import type { SongSheetData } from "@/lib/song-data"

// ── 오선지 상수 ───────────────────────────────────────────────────
const STEP_H  = 7          // 한 칸(선↔공간) 높이 px  ← 원래대로
const TOP_PAD = 8          // SVG 상단 여백            ← 원래대로
const SVG_H   = 92         // 전체 높이 (C4 보조선 + 큰 음표 머리 여유)
const SVG_W   = 64         // 음표 SVG 너비 (임시표 공간 확보)
const SLOT_W  = 125        // 코드 하나당 가로 슬롯 px
const NOTE_CX = SVG_W / 2

// 오선 y 좌표 (아래→위: E4=1선, G4=2선, B4=3선, D5=4선, F5=5선) ← 원래대로
const STAFF_Y = [64, 50, 36, 22, 8] as const

// 위아래 바(Bar)선 범위
const BAR_TOP    = STAFF_Y[4]                         // 8
const BAR_HEIGHT = STAFF_Y[0] - STAFF_Y[4] + 1        // 57

// ── 높은음자리표 step 위치 (step 0 = E4 · 1선) ──────────────────
const NOTE_STEP: Record<string, number> = {
  "C4": -2, "C#4": -2, "Db4": -2,
  "D4": -1, "D#4": -1, "Eb4": -1,
  "E4":  0,
  "F4":  1, "F#4":  1,
  "G4":  2, "G#4":  2, "Ab4":  2,
  "A4":  3, "A#4":  3, "Bb4":  3,
  "B4":  4, "B#4":  4,
  "C5":  5, "C#5":  5, "Db5":  5,
  "D5":  6, "D#5":  6, "Eb5":  6,
  "E5":  7,
  "F5":  8, "F#5":  8,
}

// ── 코드 이름 → 구성음 ────────────────────────────────────────────
const CHORD_NOTES: Record<string, string[]> = {
  "C"  : ["C4","E4","G4"],
  "D"  : ["D4","F#4","A4"],
  "E"  : ["E4","G#4","B4"],
  "F"  : ["F4","A4","C5"],
  "G"  : ["G4","B4","D5"],
  "A"  : ["A4","C#5","E5"],
  "B"  : ["B4","D#5","F#5"],
  "Bb" : ["Bb4","D5","F5"],
  "Am" : ["A4","C5","E5"],
  "Dm" : ["D4","F4","A4"],
  "Em" : ["E4","G4","B4"],
  "Fm" : ["F4","Ab4","C5"],
  "Gm" : ["G4","Bb4","D5"],
  "Cm" : ["C4","Eb4","G4"],
  "B7" : ["B4","D#5","F#5"],
}

function stepY(step: number) {
  return (8 - step) * STEP_H + TOP_PAD
}

// ── 음표 머리만 그리는 SVG (오선 없음) ──────────────────────────
function NoteHeads({ chordName }: { chordName: string }) {
  const rawNotes = CHORD_NOTES[chordName] ?? []

  const notes = rawNotes
    .filter(n => NOTE_STEP[n] !== undefined)
    .map(n => ({ n, step: NOTE_STEP[n], y: stepY(NOTE_STEP[n]) }))
    .sort((a, b) => a.step - b.step)

  const items = notes.map((item, i) => {
    const prev = notes[i - 1]
    const dx = prev && Math.abs(item.step - prev.step) <= 1 ? 13 : 0
    return { ...item, cx: NOTE_CX + dx }
  })

  return (
    <svg width={SVG_W} height={SVG_H} className="text-foreground overflow-visible">
      {items.map(({ n, step, y, cx }, i) => (
        <g key={i}>
          {/* C4 보조선 */}
          {step <= -2 && (
            <line x1={cx - 13} y1={y} x2={cx + 13} y2={y}
              stroke="currentColor" strokeWidth="1" opacity="0.5" />
          )}
          {/* 올림표 ♯ */}
          {n[1] === "#" && (
            <text x={cx - 18} y={y + 5} fontSize="12" fill="currentColor" opacity="0.85">♯</text>
          )}
          {/* 내림표 ♭ */}
          {n[1] === "b" && (
            <text x={cx - 17} y={y + 5} fontSize="12" fill="currentColor" opacity="0.85">♭</text>
          )}
          {/* 음표 머리 */}
          <ellipse cx={cx} cy={y} rx={6.2} ry={4.4} fill="currentColor"
            transform={`rotate(-12, ${cx}, ${y})`} />
        </g>
      ))}
    </svg>
  )
}

// ── 악보 한 줄: 연속 오선 + 코드 슬롯들 ─────────────────────────
function StaffLine({ segments }: { segments: SongSheetData["lines"][number]["segments"] }) {
  const lineW = segments.length * SLOT_W

  return (
    <div className="mx-auto" style={{ width: lineW }}>

      {/* 코드 이름 행 */}
      <div className="flex" style={{ height: 20 }}>
        {segments.map((seg, si) => (
          <div key={si} style={{ width: SLOT_W }}
            className="flex items-end justify-center pb-0.5">
            <span className="text-xs font-bold text-primary leading-none">
              {seg.chord ?? ""}
            </span>
          </div>
        ))}
      </div>

      {/* 오선 + 음표 영역 */}
      <div className="relative" style={{ height: SVG_H }}>

        {/* ── 5선 (좌→우 연속) ── */}
        {STAFF_Y.map((y, i) => (
          <div key={i} className="absolute left-0 right-0 border-t border-foreground/30"
            style={{ top: y }} />
        ))}

        {/* ── 왼쪽 세로 바(Bar)선 ── */}
        <div className="absolute left-0 bg-foreground/40 w-px"
          style={{ top: BAR_TOP, height: BAR_HEIGHT }} />

        {/* ── 오른쪽 세로 바(Bar)선 ── */}
        <div className="absolute right-0 bg-foreground/40 w-px"
          style={{ top: BAR_TOP, height: BAR_HEIGHT }} />

        {/* ── 코드 음표 (슬롯별 절대 배치) ── */}
        {segments.map((seg, si) => (
          <div key={si} className="absolute top-0 flex justify-center items-start"
            style={{ left: si * SLOT_W, width: SLOT_W, height: SVG_H }}>
            {seg.chord && <NoteHeads chordName={seg.chord} />}
          </div>
        ))}
      </div>

      {/* 가사 행 */}
      <div className="flex mt-1.5">
        {segments.map((seg, si) => (
          <div key={si} style={{ width: SLOT_W }}
            className="flex justify-center">
            <span className="text-sm text-foreground whitespace-nowrap">
              {seg.lyric.trim()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── 악보 화면 ─────────────────────────────────────────────────────
interface SongSheetProps {
  song: SongSheetData
  onBack: () => void
  username?: string
  onSave?: () => Promise<void>
}

export function SongSheet({ song, onBack, username, onSave }: SongSheetProps) {
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")

  const handleSave = async () => {
    if (!onSave || saveStatus === "saving") return
    setSaveStatus("saving")
    try {
      await onSave()
      setSaveStatus("saved")
      setTimeout(() => setSaveStatus("idle"), 2500)
    } catch {
      setSaveStatus("error")
      setTimeout(() => setSaveStatus("idle"), 2500)
    }
  }

  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center p-0 sm:p-6">
      <div className="w-full max-w-[844px] h-screen sm:h-[390px] sm:rounded-2xl sm:shadow-2xl overflow-hidden bg-background flex flex-col">

        {/* 헤더 */}
        <header className="shrink-0 border-b border-border bg-card">
          <div className="px-3 py-1.5 flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              aria-label="뒤로 가기"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <Music2 className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-bold text-foreground leading-tight truncate">{song.title}</h2>
              <p className="text-[9px] text-muted-foreground">{song.key} · 코드 악보</p>
            </div>
            {username && (
              <div className="flex items-center gap-1 shrink-0 bg-muted/60 rounded-full px-2 py-0.5">
                <UserRound className="w-2.5 h-2.5 text-primary/70" />
                <span className="text-[9px] text-primary/80 font-medium">{username}</span>
              </div>
            )}
            {/* 저장 버튼 */}
            {onSave && (
              <button
                onClick={handleSave}
                disabled={saveStatus === "saving"}
                className={`flex items-center gap-1 shrink-0 text-[9px] px-2 py-0.5 rounded border transition-colors ${
                  saveStatus === "saved"
                    ? "border-correct/60 text-correct bg-correct/10"
                    : saveStatus === "error"
                    ? "border-destructive/60 text-destructive bg-destructive/10"
                    : "border-primary/40 text-primary hover:bg-primary/10"
                }`}
              >
                {saveStatus === "saved" ? (
                  <><Check className="w-2.5 h-2.5" />저장됨</>
                ) : saveStatus === "error" ? (
                  <><CloudOff className="w-2.5 h-2.5" />실패</>
                ) : (
                  <><Save className="w-2.5 h-2.5" />저장</>
                )}
              </button>
            )}
            {/* 범례 */}
            <div className="hidden sm:flex items-center gap-3 text-[9px] text-muted-foreground shrink-0">
              <span><span className="font-bold text-primary">C</span> = 코드</span>
              <span><span className="font-semibold">♯♭</span> = 올림·내림</span>
            </div>
          </div>
        </header>

        {/* 스크롤 가능 악보 */}
        <div className="flex-1 overflow-y-auto">
          <div className="py-5 flex flex-col items-center gap-8">
            {song.lines.map((line, li) => (
              <StaffLine key={li} segments={line.segments} />
            ))}
            <p className="text-[9px] text-muted-foreground pb-2">
              코드 이름 위치에서 해당 코드를 연주하세요
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
