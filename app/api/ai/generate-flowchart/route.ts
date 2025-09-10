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

    const systemPrompt = `You are an expert at creating flowchart data from text. 
    Analyze the given text and create a JSON structure representing a flowchart with nodes and edges.
    Return only valid JSON in this format:
    {
      "nodes": [
        {"id": "1", "label": "Start", "type": "start"},
        {"id": "2", "label": "Process", "type": "process"},
        {"id": "3", "label": "Decision", "type": "decision"},
        {"id": "4", "label": "End", "type": "end"}
      ],
      "edges": [
        {"from": "1", "to": "2"},
        {"from": "2", "to": "3"},
        {"from": "3", "to": "4"}
      ]
    }`;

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
          { role: 'user', content: `Create a flowchart for this text:\n\n${text}` }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const flowchartText = data.choices[0]?.message?.content || '{}';
    
    try {
      const flowchartData = JSON.parse(flowchartText);
      return NextResponse.json({ flowchartData });
    } catch (parseError) {
      // If JSON parsing fails, return a simple default flowchart
      const defaultFlowchart = {
        nodes: [
          { id: '1', label: 'Main Topic', type: 'start' },
          { id: '2', label: 'Key Points', type: 'process' },
          { id: '3', label: 'Conclusion', type: 'end' }
        ],
        edges: [
          { from: '1', to: '2' },
          { from: '2', to: '3' }
        ]
      };
      return NextResponse.json({ flowchartData: defaultFlowchart });
    }
  } catch (error) {
    console.error('Flowchart generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate flowchart' },
      { status: 500 }
    );
  }
}