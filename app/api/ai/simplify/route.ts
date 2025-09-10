import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function POST(request: NextRequest) {
  try {
    const { text, prompt, level } = await request.json();

    if (!GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'AI service not configured' },
        { status: 500 }
      );
    }

    const systemPrompt = level === 'easy' 
      ? 'You are an expert at simplifying complex text for elementary school students (5th grade level). Use simple words, short sentences, and clear explanations.'
      : 'You are an expert at simplifying complex text for high school students. Maintain accuracy while making the content more accessible and easier to understand.';

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-70b-8192',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${prompt}\n\n${text}` }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const simplifiedText = data.choices[0]?.message?.content || text;

    return NextResponse.json({ simplifiedText });
  } catch (error) {
    console.error('Simplification error:', error);
    return NextResponse.json(
      { error: 'Failed to simplify text' },
      { status: 500 }
    );
  }
}