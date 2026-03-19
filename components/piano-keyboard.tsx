"use client"

import { cn } from "@/lib/utils"
import { useRef, useState, useEffect } from "react"

interface PianoKeyboardProps {
  visibleKeys: string[]
  targetNotes: string[]
  pressedNotes: string[]
  keyStatus: Record<string, "correct" | "incorrect" | null>
  onKeyPress: (note: string) => void
}

const ALL_NOTES = [
  "C3", "C#3", "D3", "D#3", "E3", "F3", "F#3", "G3", "G#3", "A3", "A#3", "B3",
  "C4", "C#4", "D4", "D#4", "E4", "F4", "F#4", "G4", "G#4", "A4", "A#4", "B4",
  "C5", "C#5", "D5", "D#5", "E5", "F5", "F#5", "G5", "G#5", "A5", "A#5", "B5",
  "C6",
]

const isBlackKey = (note: string) => note.includes("#")

const getKeyLabel = (note: string) => {
  const name = note.replace(/\d/, "")
  if (name === "C") return "C"
  return name
}

export function PianoKeyboard({
  visibleKeys,
  targetNotes,
  pressedNotes,
  keyStatus,
  onKeyPress,
}: PianoKeyboardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [keyWidth, setKeyWidth] = useState(20)

  const whiteKeys = visibleKeys.filter((note) => !isBlackKey(note))
  const blackKeys = visibleKeys.filter((note) => isBlackKey(note))

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      const width = entries[0].contentRect.width
      setKeyWidth(Math.floor(width / whiteKeys.length))
    })
    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [whiteKeys.length])

  const whiteKeyHeight = keyWidth * 4.5
  const blackKeyWidth = Math.max(10, Math.floor(keyWidth * 0.58))
  const blackKeyHeight = Math.floor(whiteKeyHeight * 0.6)
  const fontSize = Math.max(7, Math.floor(keyWidth * 0.48))
  const blackFontSize = Math.max(6, Math.floor(blackKeyWidth * 0.42))

  const getBlackKeyPosition = (note: string) => {
    const baseNote = note.replace("#", "")
    return whiteKeys.indexOf(baseNote)
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex" style={{ height: whiteKeyHeight }}>
        {/* White Keys */}
        {whiteKeys.map((note) => {
          const isTarget = targetNotes.includes(note)
          const status = keyStatus[note]

          return (
            <button
              key={note}
              onClick={() => onKeyPress(note)}
              style={{ width: keyWidth, height: whiteKeyHeight, flexShrink: 0 }}
              className={cn(
                "relative border border-border rounded-b-md transition-all duration-100",
                "flex flex-col items-center justify-end",
                "hover:bg-muted active:bg-muted/80 select-none touch-manipulation",
                status === "correct" && "bg-correct text-correct-foreground",
                status === "incorrect" && "bg-incorrect text-incorrect-foreground",
                !status && isTarget && "bg-primary/10 border-primary",
                !status && !isTarget && "bg-card text-card-foreground"
              )}
            >
              <span
                style={{ fontSize, paddingBottom: Math.max(2, keyWidth * 0.1) }}
                className={cn(
                  "text-muted-foreground leading-none font-medium",
                  status === "correct" && "text-white",
                  status === "incorrect" && "text-white",
                  isTarget && !status && "text-primary font-semibold"
                )}
              >
                {getKeyLabel(note)}
              </span>
            </button>
          )
        })}

        {/* Black Keys */}
        {blackKeys.map((note) => {
          const position = getBlackKeyPosition(note)
          if (position === -1) return null

          const isTarget = targetNotes.includes(note)
          const status = keyStatus[note]

          return (
            <button
              key={note}
              onClick={() => onKeyPress(note)}
              style={{
                left: (position + 1) * keyWidth - blackKeyWidth / 2,
                width: blackKeyWidth,
                height: blackKeyHeight,
              }}
              className={cn(
                "absolute top-0 rounded-b-md z-10 transition-all duration-100",
                "flex flex-col items-center justify-end",
                "hover:opacity-80 active:opacity-60 select-none touch-manipulation",
                status === "correct" && "bg-correct",
                status === "incorrect" && "bg-incorrect",
                !status && isTarget && "bg-primary border border-primary-foreground/40",
                !status && !isTarget && "bg-foreground"
              )}
            >
              <span
                style={{ fontSize: blackFontSize, paddingBottom: 2 }}
                className={cn(
                  "text-background leading-none font-medium",
                  isTarget && !status && "text-primary-foreground font-semibold"
                )}
              >
                {getKeyLabel(note)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export { ALL_NOTES, isBlackKey }
