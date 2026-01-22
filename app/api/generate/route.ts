import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@ai-sdk/openai'
import { google } from '@ai-sdk/google'
import { generateText } from 'ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, model } = body

    // Verificar se a chave da API está configurada
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && (model === 'gemini' || !model)) {
      console.error('GOOGLE_GENERATIVE_AI_API_KEY não está configurada')
      return NextResponse.json(
        { error: 'Chave da API do Google não configurada', details: 'Configure GOOGLE_GENERATIVE_AI_API_KEY no .env.local' },
        { status: 500 }
      )
    }

    if (!process.env.OPENAI_API_KEY && (model === 'gpt-4' || model === 'gpt-3.5')) {
      console.error('OPENAI_API_KEY não está configurada')
      return NextResponse.json(
        { error: 'Chave da API da OpenAI não configurada', details: 'Configure OPENAI_API_KEY no .env.local' },
        { status: 500 }
      )
    }

    let aiModel
    // Default to Gemini (padrão) - seguindo o padrão do exemplo que funciona
    if (model === "gpt-4") {
      aiModel = openai("gpt-4-turbo-preview")
    } else if (model === "gpt-3.5") {
      aiModel = openai("gpt-3.5-turbo")
    } else {
      // Gemini é o padrão - usando gemini-2.0-flash (modelo do exemplo que funciona)
      // Passar o modelId como string diretamente, igual ao exemplo
      aiModel = google("gemini-2.0-flash")
    }

    console.log(`Gerando conteúdo com modelo: ${model || 'gemini (padrão)'}`)

    // Usar generateText com as mesmas configurações do exemplo
    const result = await generateText({
      model: aiModel,
      prompt,
      maxTokens: model === 'gpt-4' ? 4000 : model === 'gemini' || !model ? 4000 : 2000,
      temperature: 0.8,
    })

    console.log('Conteúdo gerado com sucesso')
    return NextResponse.json({ text: result.text })
  } catch (error: any) {
    console.error('Error calling AI:', error)
    console.error('Error details:', {
      message: error.message,
      cause: error.cause,
      stack: error.stack,
      name: error.name,
    })
    
    // Retornar mensagem de erro mais detalhada
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao gerar conteúdo'
    const errorDetails = error instanceof Error 
      ? (error.cause?.toString() || error.stack?.substring(0, 200) || 'Sem detalhes adicionais')
      : 'Sem detalhes adicionais'
    
    return NextResponse.json(
      { 
        error: 'Erro ao gerar conteúdo', 
        details: errorMessage,
        hint: errorDetails,
        model: model || 'gemini (padrão)'
      },
      { status: 500 }
    )
  }
}
