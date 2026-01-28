"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import type { Teacher } from "./types"

interface AuthContextType {
  teacher: Teacher | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (data: {
    name: string
    email: string
    password: string
    subject: string
    school?: string
  }) => Promise<{ success: boolean; error?: string }>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [teacher, setTeacher] = useState<Teacher | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar se há um professor logado no localStorage
    const savedTeacher = localStorage.getItem("teacher")
    if (savedTeacher) {
      try {
        setTeacher(JSON.parse(savedTeacher))
      } catch {
        localStorage.removeItem("teacher")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (response.ok && data.teacher) {
        setTeacher(data.teacher)
        localStorage.setItem("teacher", JSON.stringify(data.teacher))
        return { success: true }
      }

      return { success: false, error: data.error || "Erro ao fazer login" }
    } catch {
      return { success: false, error: "Erro de conexão" }
    }
  }

  const register = async (registerData: {
    name: string
    email: string
    password: string
    subject: string
    school?: string
  }) => {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData),
      })

      const data = await response.json()

      if (response.ok && data.teacher) {
        setTeacher(data.teacher)
        localStorage.setItem("teacher", JSON.stringify(data.teacher))
        return { success: true }
      }

      return { success: false, error: data.error || "Erro ao cadastrar" }
    } catch {
      return { success: false, error: "Erro de conexão" }
    }
  }

  const logout = () => {
    setTeacher(null)
    localStorage.removeItem("teacher")
  }

  return (
    <AuthContext.Provider value={{ teacher, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
