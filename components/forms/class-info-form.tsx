"use client"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ClassInfo } from "@/lib/types"

interface ClassInfoFormProps {
  data: ClassInfo
  onChange: (data: ClassInfo) => void
}

const grades = [
  "1º Ano - Ensino Fundamental",
  "2º Ano - Ensino Fundamental",
  "3º Ano - Ensino Fundamental",
  "4º Ano - Ensino Fundamental",
  "5º Ano - Ensino Fundamental",
  "6º Ano - Ensino Fundamental",
  "7º Ano - Ensino Fundamental",
  "8º Ano - Ensino Fundamental",
  "9º Ano - Ensino Fundamental",
  "1º Ano - Ensino Médio",
  "2º Ano - Ensino Médio",
  "3º Ano - Ensino Médio",
]

export function ClassInfoForm({ data, onChange }: ClassInfoFormProps) {
  const updateField = <K extends keyof ClassInfo>(field: K, value: ClassInfo[K]) => {
    onChange({ ...data, [field]: value })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informações da Turma</CardTitle>
        <CardDescription>
          Preencha os dados da turma para personalizar o conteúdo gerado
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="schoolName">Nome da Escola</Label>
            <Input
              id="schoolName"
              placeholder="Ex: E.E. Professor João Silva"
              value={data.schoolName}
              onChange={(e) => updateField("schoolName", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="className">Nome da Turma</Label>
            <Input
              id="className"
              placeholder="Ex: 5º Ano A"
              value={data.className}
              onChange={(e) => updateField("className", e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="grade">Série/Ano</Label>
            <Select value={data.grade} onValueChange={(value) => updateField("grade", value)}>
              <SelectTrigger id="grade">
                <SelectValue placeholder="Selecione a série" />
              </SelectTrigger>
              <SelectContent>
                {grades.map((grade) => (
                  <SelectItem key={grade} value={grade}>
                    {grade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="numberOfStudents">Número de Alunos</Label>
            <Input
              id="numberOfStudents"
              type="number"
              min={1}
              max={100}
              placeholder="Ex: 30"
              value={data.numberOfStudents || ""}
              onChange={(e) => updateField("numberOfStudents", parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="period">Período</Label>
            <Select
              value={data.period}
              onValueChange={(value: "morning" | "afternoon" | "evening") =>
                updateField("period", value)
              }
            >
              <SelectTrigger id="period">
                <SelectValue placeholder="Selecione o período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Matutino</SelectItem>
                <SelectItem value="afternoon">Vespertino</SelectItem>
                <SelectItem value="evening">Noturno</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
