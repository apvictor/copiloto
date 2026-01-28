export interface Teacher {
  id: string
  name: string
  email: string
  subject: string
  school?: string
  createdAt: Date
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
  subject: string
  school?: string
}

export interface ClassInfo {
  schoolName: string
  className: string
  grade: string
  numberOfStudents: number
  period: "morning" | "afternoon" | "evening"
}

export interface LessonConfig {
  subject: string
  topic: string
  duration: number
  learningObjectives: string
  aiModel: "gpt-4" | "gpt-3.5" | "claude" | "gemini"
  contentType: "theory" | "theory-quiz" | "quiz"
}

export interface QuizQuestion {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface GeneratedLesson {
  id: string
  title: string
  classInfo: ClassInfo
  config: LessonConfig
  theoryContent?: string
  quiz?: QuizQuestion[]
  createdAt: Date
  savedForFuture: boolean
}

export interface FormData {
  classInfo: ClassInfo
  lessonConfig: LessonConfig
}
