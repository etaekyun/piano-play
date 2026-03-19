"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { PianoKeyboard, ALL_NOTES, isBlackKey } from "./piano-keyboard"
import { SongSheet } from "./song-sheet"
import { SONG_SHEETS, type SongSheetData } from "@/lib/song-data"
import {
  loadProgressFromFirebase,
  saveProgressToFirebase,
  resetProgressInFirebase,
} from "@/lib/progress-service"
import { Button } from "@/components/ui/button"
import {
  RotateCcw, ChevronRight, Music, Cloud, CloudOff, Loader2,
  Users, X, Save, BookOpen,
} from "lucide-react"

interface Chord {
  name: string
  nameKr: string
  notes: string[]
  songKr: string
}

const CHORDS: Chord[] = [
  { name: "C Major", nameKr: "다장조", notes: ["C4", "E4", "G4"],  songKr: "반짝반짝 작은 별" },
  { name: "D Major", nameKr: "라장조", notes: ["D4", "F#4", "A4"], songKr: "고향의 봄" },
  { name: "E Major", nameKr: "마장조", notes: ["E4", "G#4", "B4"], songKr: "봄나들이" },
  { name: "F Major", nameKr: "바장조", notes: ["F4", "A4", "C5"],  songKr: "과수원 길" },
  { name: "G Major", nameKr: "사장조", notes: ["G4", "B4", "D5"],  songKr: "학교종" },
  { name: "A Major", nameKr: "가장조", notes: ["A4", "C#5", "E5"], songKr: "우리의 소원" },
  { name: "C Minor", nameKr: "다단조", notes: ["C4", "D#4", "G4"], songKr: "뱃노래" },
  { name: "D Minor", nameKr: "라단조", notes: ["D4", "F4", "A4"],  songKr: "밀양 아리랑" },
  { name: "E Minor", nameKr: "마단조", notes: ["E4", "G4", "B4"],  songKr: "아리랑" },
  { name: "A Minor", nameKr: "가단조", notes: ["A4", "C5", "E5"],  songKr: "자장가" },
]

function computeFixedVisibleKeys(chords: Chord[]): string[] {
  const allWhiteNotes = ALL_NOTES.filter((n) => !isBlackKey(n))
  let globalMin = Infinity
  let globalMax = -Infinity
  for (const chord of chords) {
    for (const note of chord.notes) {
      if (isBlackKey(note)) continue
      const idx = allWhiteNotes.indexOf(note)
      if (idx < globalMin) globalMin = idx
      if (idx > globalMax) globalMax = idx
    }
  }
  const startWhiteIdx = Math.max(0, globalMin - 2)
  const endWhiteIdx = Math.min(allWhiteNotes.length - 1, globalMax + 2)
  const startIdx = ALL_NOTES.indexOf(allWhiteNotes[startWhiteIdx])
  const endIdx = ALL_NOTES.indexOf(allWhiteNotes[endWhiteIdx])
  return ALL_NOTES.slice(startIdx, endIdx + 1)
}

const FIXED_VISIBLE_KEYS = computeFixedVisibleKeys(CHORDS)

// ── 사용자 관리 모달 ──────────────────────────────────────────────────────────
interface UserManagerModalProps {
  users: string[]
  currentUser: string
  onSelect: (name: string) => void
  onAdd: (name: string) => void
  onDelete: (name: string) => void
  onClose?: () => void
}

function UserManagerModal({ users, currentUser, onSelect, onAdd, onDelete, onClose }: UserManagerModalProps) {
  const [newName, setNewName] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (users.length === 0) inputRef.current?.focus()
  }, [users.length])

  const isDuplicate = users.includes(newName.trim())

  const handleAdd = () => {
    const trimmed = newName.trim()
    if (!trimmed || isDuplicate) return
    onAdd(trimmed)
    setNewName("")
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm sm:rounded-2xl">
      <div className="bg-background rounded-2xl shadow-2xl border border-border w-[300px] flex flex-col overflow-hidden">

        {/* 모달 헤더 */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card">
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-primary" />
            <h2 className="text-xs font-bold text-foreground">사용자 선택</h2>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="w-5 h-5 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 사용자 목록 */}
        <div className="overflow-y-auto" style={{ maxHeight: 210 }}>
          {users.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-xs text-muted-foreground">등록된 사용자가 없습니다</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">아래에서 이름을 추가하세요</p>
            </div>
          ) : (
            <ul className="py-1">
              {users.map((user) => {
                const isActive = user === currentUser
                const initial = user.charAt(0).toUpperCase()
                return (
                  <li
                    key={user}
                    className={`flex items-center gap-2.5 px-3 py-2 transition-colors ${
                      isActive ? "bg-primary/8" : "hover:bg-muted/40"
                    }`}
                  >
                    {/* 아바타 */}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {initial}
                    </div>

                    {/* 이름 */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs truncate ${isActive ? "font-semibold text-foreground" : "text-foreground"}`}>
                        {user}
                      </p>
                      {isActive && (
                        <p className="text-[9px] text-primary leading-none mt-0.5">● 사용 중</p>
                      )}
                    </div>

                    {/* 버튼들 */}
                    {!isActive && (
                      <button
                        onClick={() => onSelect(user)}
                        className="text-[9px] px-2 py-0.5 rounded border border-primary/40 text-primary hover:bg-primary/10 transition-colors shrink-0"
                      >
                        선택
                      </button>
                    )}
                    <button
                      onClick={() => onDelete(user)}
                      className="text-[9px] px-2 py-0.5 rounded border border-destructive/40 text-destructive hover:bg-destructive/10 transition-colors shrink-0"
                    >
                      삭제
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* 새 사용자 등록 */}
        <div className="border-t border-border px-3 py-2.5 flex gap-2 bg-muted/20">
          <input
            ref={inputRef}
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="새 이름 입력"
            maxLength={20}
            className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs text-foreground placeholder:text-muted-foreground bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 transition-colors ${
              isDuplicate ? "border-destructive/60" : "border-border"
            }`}
          />
          <Button
            size="sm"
            className="h-7 px-3 text-xs shrink-0"
            onClick={handleAdd}
            disabled={!newName.trim() || isDuplicate}
          >
            추가
          </Button>
        </div>
        {isDuplicate && newName.trim() && (
          <p className="text-[9px] text-destructive text-center pb-1.5">이미 있는 이름입니다</p>
        )}
      </div>
    </div>
  )
}

// ── 메인 컴포넌트 ─────────────────────────────────────────────────────────────
export function ChordPractice() {
  const [currentChordIndex, setCurrentChordIndex] = useState(0)
  const [pressedNotes, setPressedNotes] = useState<string[]>([])
  const [keyStatus, setKeyStatus] = useState<Record<string, "correct" | "incorrect" | null>>({})
  const [isComplete, setIsComplete] = useState(false)
  const [completedCount, setCompletedCount] = useState(0)
  const [showingSong, setShowingSong] = useState<SongSheetData | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")

  // 사용자 관련 상태
  const [users, setUsers] = useState<string[]>([])
  const [username, setUsername] = useState<string>("")
  const [showUserModal, setShowUserModal] = useState(false)

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentChord = CHORDS[currentChordIndex]
  const visibleKeys = FIXED_VISIBLE_KEYS

  const resetCurrentChord = useCallback(() => {
    setPressedNotes([])
    setKeyStatus({})
    setIsComplete(false)
  }, [])

  const nextChord = useCallback(() => {
    setCurrentChordIndex((prev) => (prev + 1) % CHORDS.length)
    resetCurrentChord()
  }, [resetCurrentChord])

  const handleKeyPress = useCallback(
    (note: string) => {
      if (isComplete) return
      if (pressedNotes.includes(note)) return
      const isTargetNote = currentChord.notes.includes(note)
      setPressedNotes((prev) => [...prev, note])
      setKeyStatus((prev) => ({ ...prev, [note]: isTargetNote ? "correct" : "incorrect" }))
      if (!isTargetNote) {
        setTimeout(() => { resetCurrentChord() }, 800)
        return
      }
      const newPressedNotes = [...pressedNotes, note]
      const allTargetNotesPressed = currentChord.notes.every((n) => newPressedNotes.includes(n))
      if (allTargetNotesPressed) {
        setIsComplete(true)
        setCompletedCount((prev) => prev + 1)
      }
    },
    [currentChord.notes, isComplete, pressedNotes, resetCurrentChord]
  )

  useEffect(() => {
    resetCurrentChord()
  }, [currentChordIndex, resetCurrentChord])

  // 앱 최초 마운트: 사용자 목록 + 현재 사용자 로드
  useEffect(() => {
    const savedUsers: string[] = JSON.parse(localStorage.getItem("piano-users") ?? "[]")
    setUsers(savedUsers)
    const savedUsername = localStorage.getItem("piano-username") ?? ""
    if (savedUsername && savedUsers.includes(savedUsername)) {
      setUsername(savedUsername)
    } else {
      setShowUserModal(true)
    }
  }, [])

  // username 변경 시 해당 사용자 진도 로드
  useEffect(() => {
    if (!username) return
    let cancelled = false
    setIsLoaded(false)
    resetCurrentChord()
    ;(async () => {
      try {
        const saved = localStorage.getItem(`piano-progress-${username}`)
        if (saved) {
          const { completedCount: c, currentChordIndex: i } = JSON.parse(saved)
          if (typeof c === "number") setCompletedCount(c)
          if (typeof i === "number") setCurrentChordIndex(i)
        } else {
          setCompletedCount(0)
          setCurrentChordIndex(0)
        }
      } catch {
        setCompletedCount(0)
        setCurrentChordIndex(0)
      }
      setSyncStatus("saving")
      const remote = await loadProgressFromFirebase(username)
      if (!cancelled) {
        if (remote) {
          setCompletedCount(remote.completedCount)
          setCurrentChordIndex(remote.currentChordIndex)
          // 마지막 화면 복원
          if (remote.lastScreen === "song" && remote.lastSongKey) {
            const song = SONG_SHEETS[remote.lastSongKey]
            if (song) setShowingSong(song)
          }
          try { localStorage.setItem(`piano-progress-${username}`, JSON.stringify(remote)) } catch {}
        }
        setSyncStatus("saved")
        setTimeout(() => setSyncStatus("idle"), 1500)
        setIsLoaded(true)
      }
    })()
    return () => { cancelled = true }
  }, [username]) // eslint-disable-line react-hooks/exhaustive-deps

  // 진행상황 저장
  useEffect(() => {
    if (!isLoaded || !username) return
    try { localStorage.setItem(`piano-progress-${username}`, JSON.stringify({ completedCount, currentChordIndex })) } catch {}
    setSyncStatus("saving")
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(async () => {
      try {
        await saveProgressToFirebase(username, { completedCount, currentChordIndex })
        setSyncStatus("saved")
        setTimeout(() => setSyncStatus("idle"), 1500)
      } catch { setSyncStatus("error") }
    }, 1000)
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current) }
  }, [isLoaded, username, completedCount, currentChordIndex])

  // 사용자 선택
  const handleSelectUser = useCallback((name: string) => {
    localStorage.setItem("piano-username", name)
    setUsername(name)
    setShowUserModal(false)
  }, [])

  // 새 사용자 추가 후 자동 선택
  const handleAddUser = useCallback((name: string) => {
    setUsers((prev) => {
      const updated = [...prev, name]
      localStorage.setItem("piano-users", JSON.stringify(updated))
      return updated
    })
    localStorage.setItem("piano-username", name)
    setUsername(name)
    setShowUserModal(false)
  }, [])

  // 사용자 삭제
  const handleDeleteUser = useCallback((name: string) => {
    setUsers((prev) => {
      const updated = prev.filter((u) => u !== name)
      localStorage.setItem("piano-users", JSON.stringify(updated))
      return updated
    })
    try { localStorage.removeItem(`piano-progress-${name}`) } catch {}
    if (name === username) {
      localStorage.removeItem("piano-username")
      setUsername("")
      setIsLoaded(false)
    }
  }, [username])

  // 진행 초기화
  const resetProgress = useCallback(() => {
    setCompletedCount(0)
    setCurrentChordIndex(0)
    resetCurrentChord()
    setConfirmReset(false)
    if (username) {
      try { localStorage.removeItem(`piano-progress-${username}`) } catch {}
      setSyncStatus("saving")
      resetProgressInFirebase(username)
        .then(() => { setSyncStatus("saved"); setTimeout(() => setSyncStatus("idle"), 1500) })
        .catch(() => setSyncStatus("error"))
    }
  }, [resetCurrentChord, username])

  const handleResetClick = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true)
      setTimeout(() => setConfirmReset(false), 2500)
    } else {
      resetProgress()
    }
  }, [confirmReset, resetProgress])

  // 현재 화면 상태를 명시적으로 저장 (코드 연습 화면)
  const handleSavePractice = useCallback(async () => {
    if (!username || !isLoaded) return
    const data: import("@/lib/progress-service").ProgressData = {
      completedCount,
      currentChordIndex,
      lastScreen: "practice",
    }
    try {
      localStorage.setItem(`piano-progress-${username}`, JSON.stringify(data))
      setSyncStatus("saving")
      await saveProgressToFirebase(username, data)
      setSyncStatus("saved")
      setTimeout(() => setSyncStatus("idle"), 2000)
    } catch {
      setSyncStatus("error")
    }
  }, [username, isLoaded, completedCount, currentChordIndex])

  // 악보 화면에서 저장 (song-sheet에 콜백으로 전달)
  const handleSaveSong = useCallback(async (songKey: string) => {
    if (!username) return
    const data: import("@/lib/progress-service").ProgressData = {
      completedCount,
      currentChordIndex,
      lastScreen: "song",
      lastSongKey: songKey,
    }
    localStorage.setItem(`piano-progress-${username}`, JSON.stringify(data))
    await saveProgressToFirebase(username, data)
  }, [username, completedCount, currentChordIndex])

  if (showingSong) {
    return (
      <SongSheet
        song={showingSong}
        onBack={() => setShowingSong(null)}
        username={username}
        onSave={() => handleSaveSong(showingSong.title)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center p-0 sm:p-6">
      <div className="relative w-full max-w-[844px] h-screen sm:h-[390px] sm:rounded-2xl sm:shadow-2xl overflow-hidden bg-background flex flex-col">

        {/* 사용자 관리 모달 */}
        {showUserModal && (
          <UserManagerModal
            users={users}
            currentUser={username}
            onSelect={handleSelectUser}
            onAdd={handleAddUser}
            onDelete={handleDeleteUser}
            onClose={username ? () => setShowUserModal(false) : undefined}
          />
        )}

        {/* Header */}
        <header className="shrink-0 border-b border-border bg-card">
          <div className="px-4 py-1.5 flex items-center justify-between">
            {/* 좌: 앱 타이틀 + 사용자명 */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <Music className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <button
                onClick={() => setShowUserModal(true)}
                className="text-left group"
              >
                <h1 className="text-xs font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
                  피아노 코드 연습
                  {username && (
                    <span className="font-normal text-muted-foreground group-hover:text-primary/70">
                      {" "}({username})
                    </span>
                  )}
                </h1>
                <p className="text-[9px] text-muted-foreground group-hover:text-primary/60 transition-colors">
                  {username ? "탭하여 사용자 변경" : "탭하여 사용자 선택"}
                </p>
              </button>
            </div>

            {/* 우: 저장 + 초기화 + 진도 */}
            <div className="flex items-center gap-2">
              {/* 저장 버튼 */}
              <button
                onClick={handleSavePractice}
                className="flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded border border-primary/40 text-primary hover:bg-primary/10 transition-colors"
                title="현재 화면 저장"
              >
                <Save className="w-2.5 h-2.5" />
                저장
              </button>
              <button
                onClick={handleResetClick}
                className={`text-[9px] px-1.5 py-0.5 rounded border transition-colors ${
                  confirmReset
                    ? "border-destructive text-destructive font-bold bg-destructive/5"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {confirmReset ? "확인?" : "초기화"}
              </button>
              <div className="flex flex-col items-end gap-0.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-foreground">{completedCount}</span>
                  <span className="text-[10px] text-muted-foreground">/ {CHORDS.length}</span>
                </div>
                <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${(completedCount / CHORDS.length) * 100}%` }}
                  />
                </div>
                <div className="flex items-center gap-0.5">
                  {syncStatus === "saving" && <Loader2 className="w-2.5 h-2.5 text-muted-foreground animate-spin" />}
                  {syncStatus === "saved"  && <Cloud    className="w-2.5 h-2.5 text-correct" />}
                  {syncStatus === "error"  && <CloudOff className="w-2.5 h-2.5 text-destructive" />}
                  <p className="text-[9px] text-muted-foreground">
                    {syncStatus === "saving" ? "저장 중" : syncStatus === "saved" ? "저장됨" : syncStatus === "error" ? "저장 실패" : "진도"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 flex flex-col px-3 py-1 gap-1 overflow-hidden">

          {/* ① 코드 정보 */}
          <div className="shrink-0 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-foreground leading-none">{currentChord.name}</span>
                <span className="text-sm text-muted-foreground">{currentChord.nameKr}</span>
              </div>
              {/* 악보 이동 버튼 — 탭하면 악보 화면으로 이동함을 명확히 표시 */}
              <button
                onClick={() => setShowingSong(SONG_SHEETS[currentChord.songKr] ?? null)}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-primary/35 bg-primary/5 hover:bg-primary/12 active:scale-95 active:bg-primary/20 transition-all group w-fit"
              >
                <BookOpen className="w-3 h-3 text-primary shrink-0" />
                <span className="text-[10px] text-primary font-medium leading-none">{currentChord.songKr}</span>
                <span className="text-[9px] text-primary/50 group-hover:text-primary/80 transition-colors leading-none">
                  악보 →
                </span>
              </button>
            </div>
            <div className="flex items-center gap-1 flex-wrap justify-end">
              {currentChord.notes.map((note) => (
                <span
                  key={note}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors ${
                    keyStatus[note] === "correct"
                      ? "bg-correct text-white"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {note}
                </span>
              ))}
            </div>
          </div>

          {/* ② 피아노 건반 */}
          <div className="shrink-0 flex justify-center">
            <div className="w-full max-w-[560px]">
              <PianoKeyboard
                visibleKeys={visibleKeys}
                targetNotes={currentChord.notes}
                pressedNotes={pressedNotes}
                keyStatus={keyStatus}
                onKeyPress={handleKeyPress}
              />
            </div>
          </div>

          {/* ③ 건반 아래 */}
          <div className="shrink-0 flex flex-col items-center gap-1">
            <div className="h-7 flex items-center justify-center">
              {isComplete ? (
                <div className="text-center animate-in fade-in zoom-in duration-300">
                  <p className="text-sm font-bold text-correct leading-none">✓ 정답입니다!</p>
                  <p className="text-[9px] text-muted-foreground">다음을 눌러 계속하세요</p>
                </div>
              ) : (
                <p className="text-[10px] text-muted-foreground">
                  순서 상관없이 코드의 모든 음을 눌러보세요
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={resetCurrentChord} className="gap-1 text-xs h-7 px-4">
                <RotateCcw className="w-3 h-3" />
                다시
              </Button>
              <Button size="sm" onClick={nextChord} className="gap-1 text-xs h-7 px-4" disabled={!isComplete}>
                다음
                <ChevronRight className="w-3 h-3" />
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
