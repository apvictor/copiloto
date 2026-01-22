"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { School, Users, Clock, BookOpen, Brain, Sparkles } from "lucide-react"
import type { FormData } from "@/lib/types"

interface ReviewStepProps {
  data: FormData
}

const periodLabels = {
  morning: "Matutino",
  afternoon: "Vespertino",
  evening: "Noturno",
}

const contentTypeLabels = {
  theory: "Somente Teoria",
  "theory-quiz": "Teoria + Quiz",
  quiz: "Somente Quiz",
}

const aiModelLabels = {
  "gpt-4": "GPT-4",
  "gpt-3.5": "GPT-3.5",
  claude: "Claude",
  gemini: "Gemini",
}

export function ReviewStep({ data }: ReviewStepProps) {
  const { classInfo, lessonConfig } = data

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <School className="h-5 w-5" />
            Informações da Turma
          </CardTitle>
          <CardDescription>Revise os dados da turma antes de gerar</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 md:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Escola</dt>
              <dd className="text-foreground">{classInfo.schoolName || "Não informado"}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Turma</dt>
              <dd className="text-foreground">{classInfo.className || "Não informado"}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted-foreground">Série/Ano</dt>
              <dd className="text-foreground">{classInfo.grade || "Não informado"}</dd>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Alunos</dt>
                <dd className="flex items-center gap-1 text-foreground">
                  <Users className="h-4 w-4" />
                  {classInfo.numberOfStudents || 0}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Período</dt>
                <dd className="text-foreground">
                  {classInfo.period ? periodLabels[classInfo.period] : "Não informado"}
                </dd>
              </div>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Configuração da Aula
          </CardTitle>
          <CardDescription>Detalhes do conteúdo que será gerado</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{lessonConfig.subject || "Disciplina não informada"}</Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {lessonConfig.duration || 0} minutos
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {aiModelLabels[lessonConfig.aiModel]}
            </Badge>
            <Badge variant="default" className="flex items-center gap-1">
              <Brain className="h-3 w-3" />
              {contentTypeLabels[lessonConfig.contentType]}
            </Badge>
          </div>

          <div>
            <dt className="text-sm font-medium text-muted-foreground">Tema</dt>
            <dd className="text-lg font-medium text-foreground">
              {lessonConfig.topic || "Não informado"}
            </dd>
          </div>

          <div>
            <dt className="text-sm font-medium text-muted-foreground">Objetivos de Aprendizagem</dt>
            <dd className="text-foreground whitespace-pre-wrap">
              {lessonConfig.learningObjectives || "Não informado"}
            </dd>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
