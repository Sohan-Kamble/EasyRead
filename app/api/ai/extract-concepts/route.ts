import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'AI service not configured' },
        { status: 500 }
      );
    }

    const systemPrompt = `You are an expert at extracting key concepts from text. 
    Analyze the given text and extract the most important concepts, terms, and ideas.
    Return only a JSON array of strings, each representing a key concept.
    Example: ["concept1", "concept2", "concept3"]
    Limit to maximum 10 concepts.`;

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
          { role: 'user', content: `Extract key concepts from this text:\n\n${text}` }
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const conceptsText = data.choices[0]?.message?.content || '[]';
    
    try {
      const concepts = JSON.parse(conceptsText);
      return NextResponse.json({ concepts: Array.isArray(concepts) ? concepts : [] });
    } catch (parseError) {
      // If JSON parsing fails, extract concepts manually
      const words = text.split(/\s+/).filter(word => word.length > 4);
      const concepts = [...new Set(words)].slice(0, 5);
      return NextResponse.json({ concepts });
    }
  } catch (error) {
    console.error('Concept extraction error:', error);
    return NextResponse.json(
      { error: 'Failed to extract concepts' },
      { status: 500 }
    );
  }
}