"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { BookOpen, History, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"

export function Header() {
  const router = useRouter()
  const { teacher, logout } = useAuth()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <BookOpen className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Professor Copiloto</h1>
            <p className="text-xs text-muted-foreground">Gerador de Planos de Aula</p>
          </div>
        </Link>
        <nav className="flex items-center gap-2">
          {teacher && (
            <div className="flex items-center gap-2 mr-2 px-3 py-1.5 bg-muted rounded-full">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {teacher.name.split(" ")[0]}
              </span>
              <span className="text-xs text-primary font-medium">
                {teacher.subject}
              </span>
            </div>
          )}
          <Button variant="ghost" size="sm" asChild>
            <Link href="/saved">
              <History className="mr-2 h-4 w-4" />
              Aulas Salvas
            </Link>
          </Button>
          {teacher && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}
