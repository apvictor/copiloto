import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const { name, email, password, subject, school } = await request.json()

    // Validações
    if (!name || !email || !password || !subject) {
      return NextResponse.json(
        { error: "Nome, email, senha e matéria são obrigatórios" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "A senha deve ter pelo menos 6 caracteres" },
        { status: 400 }
      )
    }

    // Verificar se o email já está em uso
    const existingTeacher = await prisma.teacher.findUnique({
      where: { email },
    })

    if (existingTeacher) {
      return NextResponse.json(
        { error: "Este email já está cadastrado" },
        { status: 400 }
      )
    }

    // Criar o professor (em produção, usar bcrypt para hash da senha)
    const teacher = await prisma.teacher.create({
      data: {
        name,
        email,
        password, // Em produção, usar: await bcrypt.hash(password, 10)
        subject,
        school: school || null,
      },
    })

    // Retornar dados do professor (sem a senha)
    const { password: _, ...teacherWithoutPassword } = teacher

    return NextResponse.json({
      success: true,
      teacher: teacherWithoutPassword,
    })
  } catch (error) {
    console.error("Erro no cadastro:", error)
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    )
  }
}
