"use client"

import Link from "next/link"
import { BookOpen, History } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Header() {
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
          <Button variant="ghost" size="sm" asChild>
            <Link href="/saved">
              <History className="mr-2 h-4 w-4" />
              Aulas Salvas
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}
