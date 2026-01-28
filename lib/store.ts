import type { GeneratedLesson } from "./types"

// Simulated storage for saved lessons (in production, this would be a database)
let savedLessons: GeneratedLesson[] = []

export function getSavedLessons(): GeneratedLesson[] {
  return savedLessons
}

export function saveLesson(lesson: GeneratedLesson): void {
  const existingIndex = savedLessons.findIndex((l) => l.id === lesson.id)
  if (existingIndex >= 0) {
    savedLessons[existingIndex] = { ...lesson, savedForFuture: true }
  } else {
    savedLessons.push({ ...lesson, savedForFuture: true })
  }
}

export function deleteLesson(id: string): void {
  savedLessons = savedLessons.filter((l) => l.id !== id)
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}
