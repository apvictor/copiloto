"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Brain, HelpCircle } from "lucide-react"
import type { LessonConfig } from "@/lib/types"

interface LessonConfigFormProps {
  data: LessonConfig
  onChange: (data: LessonConfig) => void
}

const subjects = [
  "Língua Portuguesa",
  "Matemática",
  "História",
  "Geografia",
  "Ciências",
  "Biologia",
  "Física",
  "Química",
  "Educação Física",
  "Artes",
  "Inglês",
  "Filosofia",
  "Sociologia",
]

const aiModels = [
  { value: "gemini", label: "Gemini", description: "Multimodal e versátil (Padrão)" },
  { value: "gpt-4", label: "GPT-4", description: "Mais avançado e preciso" },
  { value: "gpt-3.5", label: "GPT-3.5", description: "Rápido e eficiente" },
  { value: "claude", label: "Claude", description: "Ótimo para textos longos" },
]

const contentTypes = [
  {
    value: "theory",
    label: "Somente Teoria",
    description: "Conteúdo teórico completo para a aula",
    icon: BookOpen,
  },
  {
    value: "theory-quiz",
    label: "Teoria + Quiz",
    description: "Conteúdo teórico com questionário de fixação",
    icon: Brain,
  },
  {
    value: "quiz",
    label: "Somente Quiz",
    description: "Questionário para avaliação ou revisão",
    icon: HelpCircle,
  },
]

export function LessonConfigForm({ data, onChange }: LessonConfigFormProps) {
  const updateField = <K extends keyof LessonConfig>(field: K, value: LessonConfig[K]) => {
    onChange({ ...data, [field]: value })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Aula</CardTitle>
          <CardDescription>
            Configure os detalhes do conteúdo que será gerado
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="subject">Disciplina</Label>
              <Select
                value={data.subject}
                onValueChange={(value) => updateField("subject", value)}
              >
                <SelectTrigger id="subject">
                  <SelectValue placeholder="Selecione a disciplina" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duração da Aula (minutos)</Label>
              <Input
                id="duration"
                type="number"
                min={15}
                max={180}
                step={5}
                placeholder="Ex: 50"
                value={data.duration || ""}
                onChange={(e) => updateField("duration", parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic">Assunto/Tema da Aula</Label>
            <Input
              id="topic"
              placeholder="Ex: Revolução Industrial - Causas e Consequências"
              value={data.topic}
              onChange={(e) => updateField("topic", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="learningObjectives">Objetivos de Aprendizagem</Label>
            <Textarea
              id="learningObjectives"
              placeholder="Descreva os objetivos que os alunos devem alcançar ao final da aula..."
              rows={3}
              value={data.learningObjectives}
              onChange={(e) => updateField("learningObjectives", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Modelo de IA</CardTitle>
          <CardDescription>
            Escolha o modelo de inteligência artificial para gerar o conteúdo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={data.aiModel}
            onValueChange={(value: LessonConfig["aiModel"]) => updateField("aiModel", value)}
            className="grid gap-3 md:grid-cols-2"
          >
            {aiModels.map((model) => (
              <Label
                key={model.value}
                htmlFor={model.value}
                className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
              >
                <RadioGroupItem value={model.value} id={model.value} />
                <div>
                  <div className="font-medium">{model.label}</div>
                  <div className="text-sm text-muted-foreground">{model.description}</div>
                </div>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tipo de Conteúdo</CardTitle>
          <CardDescription>
            Selecione o formato do material que será gerado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={data.contentType}
            onValueChange={(value: LessonConfig["contentType"]) =>
              updateField("contentType", value)
            }
            className="grid gap-3"
          >
            {contentTypes.map((type) => {
              const Icon = type.icon
              return (
                <Label
                  key={type.value}
                  htmlFor={type.value}
                  className="flex cursor-pointer items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                >
                  <RadioGroupItem value={type.value} id={type.value} />
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-medium">{type.label}</div>
                    <div className="text-sm text-muted-foreground">{type.description}</div>
                  </div>
                </Label>
              )
            })}
          </RadioGroup>
        </CardContent>
      </Card>
    </div>
  )
}
