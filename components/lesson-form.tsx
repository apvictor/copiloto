"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Loader2, ArrowRight, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

const lessonSchema = z.object({
  turma: z.string().min(1, "Nome da turma é obrigatório"),
  serie: z.string().min(1, "Série é obrigatória"),
  disciplina: z.string().min(1, "Disciplina é obrigatória"),
  assunto: z.string().min(1, "Assunto é obrigatório"),
  iaModel: z.string().min(1, "Selecione um modelo de IA"),
  tipoConteudo: z.enum(["teorico", "teorico-quiz", "quiz"], {
    required_error: "Selecione o tipo de conteúdo",
  }),
  observacoes: z.string().optional(),
})

type LessonFormData = z.infer<typeof lessonSchema>

const DISCIPLINAS = [
  "Matemática",
  "Português",
  "História",
  "Geografia",
  "Ciências",
  "Educação Física",
  "Artes",
  "Inglês",
  "Espanhol",
  "Física",
  "Química",
  "Biologia",
  "Filosofia",
  "Sociologia",
]

const IA_MODELS = [
  { value: "gpt-4", label: "GPT-4 (Mais preciso)" },
  { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo (Mais rápido)" },
  { value: "gemini-pro", label: "Gemini Pro (Google - Balanceado)" },
  { value: "claude-3", label: "Claude 3 (Análise profunda)" },
]

export function LessonForm() {
  const [step, setStep] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LessonFormData>({
    resolver: zodResolver(lessonSchema),
  })

  const tipoConteudo = watch("tipoConteudo")
  const iaModel = watch("iaModel")

  const onSubmit = async (data: LessonFormData) => {
    setIsGenerating(true)
    try {
      const response = await fetch("/api/generate-lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Erro ao gerar plano de aula")
      }

      const result = await response.json()
      
      // Salvar no sessionStorage para a página de resultado
      sessionStorage.setItem("lessonResult", JSON.stringify({
        ...data,
        content: result.content,
        lessonId: result.lessonId,
      }))

      router.push("/resultado")
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível gerar o plano de aula. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const nextStep = () => {
    if (step < 3) {
      setStep(step + 1)
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Step 1: Informações da Turma */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="turma">Nome da Turma *</Label>
            <Input
              id="turma"
              {...register("turma")}
              placeholder="Ex: 3º Ano A"
              aria-invalid={errors.turma ? "true" : "false"}
              aria-describedby={errors.turma ? "turma-error" : undefined}
            />
            {errors.turma && (
              <p id="turma-error" className="text-sm text-destructive mt-1">
                {errors.turma.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="serie">Série/Ano *</Label>
            <Select
              onValueChange={(value) => setValue("serie", value)}
              aria-label="Selecione a série"
            >
              <SelectTrigger id="serie" aria-invalid={errors.serie ? "true" : "false"}>
                <SelectValue placeholder="Selecione a série" />
              </SelectTrigger>
              <SelectContent>
                {["1º Ano", "2º Ano", "3º Ano", "4º Ano", "5º Ano", "6º Ano", "7º Ano", "8º Ano", "9º Ano", "1º EM", "2º EM", "3º EM"].map((serie) => (
                  <SelectItem key={serie} value={serie}>
                    {serie}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.serie && (
              <p className="text-sm text-destructive mt-1">
                {errors.serie.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="observacoes">Observações (opcional)</Label>
            <Textarea
              id="observacoes"
              {...register("observacoes")}
              placeholder="Informações adicionais sobre a turma ou contexto da aula..."
              rows={3}
            />
          </div>
        </div>
      )}

      {/* Step 2: Disciplina e Assunto */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="disciplina">Disciplina *</Label>
            <Select
              onValueChange={(value) => setValue("disciplina", value)}
              aria-label="Selecione a disciplina"
            >
              <SelectTrigger id="disciplina" aria-invalid={errors.disciplina ? "true" : "false"}>
                <SelectValue placeholder="Selecione a disciplina" />
              </SelectTrigger>
              <SelectContent>
                {DISCIPLINAS.map((disciplina) => (
                  <SelectItem key={disciplina} value={disciplina}>
                    {disciplina}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.disciplina && (
              <p className="text-sm text-destructive mt-1">
                {errors.disciplina.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="assunto">Assunto da Aula *</Label>
            <Input
              id="assunto"
              {...register("assunto")}
              placeholder="Ex: Frações, Revolução Francesa, Fotossíntese..."
              aria-invalid={errors.assunto ? "true" : "false"}
            />
            {errors.assunto && (
              <p className="text-sm text-destructive mt-1">
                {errors.assunto.message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Step 3: IA e Tipo de Conteúdo */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <Label htmlFor="iaModel">Modelo de IA *</Label>
            <Select
              onValueChange={(value) => setValue("iaModel", value)}
              value={iaModel}
              aria-label="Selecione o modelo de IA"
            >
              <SelectTrigger id="iaModel" aria-invalid={errors.iaModel ? "true" : "false"}>
                <SelectValue placeholder="Selecione o modelo de IA" />
              </SelectTrigger>
              <SelectContent>
                {IA_MODELS.map((model) => (
                  <SelectItem key={model.value} value={model.value}>
                    {model.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.iaModel && (
              <p className="text-sm text-destructive mt-1">
                {errors.iaModel.message}
              </p>
            )}
          </div>

          <div>
            <Label>Tipo de Conteúdo *</Label>
            <Tabs
              value={tipoConteudo}
              onValueChange={(value) => setValue("tipoConteudo", value as any)}
              className="mt-2"
            >
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="teorico">Teórico</TabsTrigger>
                <TabsTrigger value="teorico-quiz">Teórico + Quiz</TabsTrigger>
                <TabsTrigger value="quiz">Apenas Quiz</TabsTrigger>
              </TabsList>
              <TabsContent value="teorico" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Conteúdo Teórico</CardTitle>
                    <CardDescription>
                      Gera apenas o conteúdo teórico da aula, ideal para explicações e apresentações.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </TabsContent>
              <TabsContent value="teorico-quiz" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Teórico + Quiz</CardTitle>
                    <CardDescription>
                      Gera conteúdo teórico completo com questões de avaliação para fixação do aprendizado.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </TabsContent>
              <TabsContent value="quiz" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Apenas Quiz</CardTitle>
                    <CardDescription>
                      Gera apenas questões de avaliação sobre o assunto, ideal para revisão e testes.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </TabsContent>
            </Tabs>
            {errors.tipoConteudo && (
              <p className="text-sm text-destructive mt-1">
                {errors.tipoConteudo.message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          disabled={step === 1}
          aria-label="Voltar"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>

        {step < 3 ? (
          <Button
            type="button"
            onClick={nextStep}
            aria-label="Próximo"
          >
            Próximo
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={isGenerating}
            aria-label="Gerar plano de aula"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                Gerar Plano de Aula
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        )}
      </div>

      {/* Step Indicator */}
      <div className="flex justify-center gap-2 pt-4">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-2 w-2 rounded-full ${
              s === step
                ? "bg-primary w-8"
                : s < step
                ? "bg-primary/50"
                : "bg-muted"
            }`}
            aria-label={`Passo ${s}`}
          />
        ))}
      </div>
    </form>
  )
}
