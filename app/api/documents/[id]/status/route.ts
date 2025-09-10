import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const documentId = params.id;

    // Get document status
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .eq('user_id', user.id)
      .single();

    if (docError || !document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get processing jobs for this document
    const { data: jobs } = await supabase
      .from('processing_jobs')
      .select('*')
      .eq('document_id', documentId)
      .eq('user_id', user.id);

    // Get simplified content if available
    const { data: content } = await supabase
      .from('simplified_content')
      .select('*')
      .eq('document_id', documentId)
      .eq('user_id', user.id)
      .order('page_number');

    return NextResponse.json({
      status: document.status,
      pageCount: document.page_count,
      jobs: jobs || [],
      content: content || [],
      audioUrl: content?.[0]?.audio_url,
      flowchartUrl: content?.[0]?.flowchart_data ? '/api/flowchart/render' : null
    });

  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    );
  }
}