"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, XCircle } from "lucide-react"
import type { GeneratedLesson } from "@/lib/types"

interface LessonResultProps {
  lesson: GeneratedLesson
}

export function LessonResult({ lesson }: LessonResultProps) {
  return (
    <div className="space-y-6" id="lesson-content">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{lesson.title}</CardTitle>
              <CardDescription className="mt-2">
                {lesson.config.subject} - {lesson.classInfo.className}
              </CardDescription>
            </div>
            <Badge variant="outline">{lesson.config.duration} min</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm md:grid-cols-4">
            <div>
              <dt className="font-medium text-muted-foreground">Escola</dt>
              <dd>{lesson.classInfo.schoolName}</dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Série</dt>
              <dd>{lesson.classInfo.grade}</dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Alunos</dt>
              <dd>{lesson.classInfo.numberOfStudents} alunos</dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Gerado por</dt>
              <dd className="uppercase">{lesson.config.aiModel}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {lesson.config.learningObjectives && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Objetivos de Aprendizagem</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {lesson.config.learningObjectives}
            </p>
          </CardContent>
        </Card>
      )}

      {lesson.theoryContent && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Conteúdo Teórico</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              {lesson.theoryContent.split("\n\n").map((paragraph, index) => {
                if (paragraph.startsWith("## ")) {
                  return (
                    <h2 key={index} className="mt-6 text-xl font-semibold">
                      {paragraph.replace("## ", "")}
                    </h2>
                  )
                }
                if (paragraph.startsWith("### ")) {
                  return (
                    <h3 key={index} className="mt-4 text-lg font-medium">
                      {paragraph.replace("### ", "")}
                    </h3>
                  )
                }
                if (paragraph.startsWith("- ")) {
                  const items = paragraph.split("\n")
                  return (
                    <ul key={index} className="my-4 list-disc space-y-1 pl-6">
                      {items.map((item, i) => (
                        <li key={i}>{item.replace("- ", "")}</li>
                      ))}
                    </ul>
                  )
                }
                return (
                  <p key={index} className="my-4 leading-relaxed">
                    {paragraph}
                  </p>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {lesson.quiz && lesson.quiz.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quiz de Fixação</CardTitle>
            <CardDescription>
              {lesson.quiz.length} questões para avaliar o aprendizado
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {lesson.quiz.map((question, qIndex) => (
              <div key={qIndex}>
                <div className="mb-3 font-medium">
                  {qIndex + 1}. {question.question}
                </div>
                <div className="space-y-2 pl-4">
                  {question.options.map((option, oIndex) => {
                    const isCorrect = oIndex === question.correctAnswer
                    return (
                      <div
                        key={oIndex}
                        className={`flex items-center gap-2 rounded-md p-2 ${isCorrect && "bg-accent/10"
                          }`}
                      >
                        {isCorrect ? (
                          <CheckCircle className="h-4 w-4 text-accent" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground/50" />
                        )}
                        <span className={isCorrect ? "font-medium" : ""}>
                          {String.fromCharCode(65 + oIndex)}) {option}
                        </span>
                      </div>
                    )
                  })}
                </div>
                {question.explanation && (
                  <div className="mt-2 rounded-md bg-muted/50 p-3 text-sm">
                    <span className="font-medium">Explicação:</span> {question.explanation}
                  </div>
                )}
                {qIndex < lesson.quiz!.length - 1 && <Separator className="mt-6" />}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
