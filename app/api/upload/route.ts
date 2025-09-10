import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { DocumentProcessor } from '@/lib/document-processor';
import { UsageTracker } from '@/lib/usage-tracker';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = cookies();
    const supabase = createRouteHandlerClient({ cookies: () => cookieStore });
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const simplificationLevel = formData.get('simplificationLevel') as 'easy' | 'medium' | 'original';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Check file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Maximum size is 50MB.' }, { status: 400 });
    }

    // Check usage limits
    const usageTracker = new UsageTracker();
    const isPDF = file.type === 'application/pdf';
    
    // Estimate page count for usage checking
    const estimatedPages = isPDF ? Math.ceil(file.size / (100 * 1024)) : 1; // Rough estimate
    
    const pageCheck = await usageTracker.canUseResource(user.id, 'pages', estimatedPages);
    if (!pageCheck.allowed) {
      return NextResponse.json({ error: pageCheck.reason }, { status: 403 });
    }

    if (isPDF) {
      const pdfCheck = await usageTracker.canUseResource(user.id, 'pdfs', 1);
      if (!pdfCheck.allowed) {
        return NextResponse.json({ error: pdfCheck.reason }, { status: 403 });
      }
    }

    // Process the document
    const processor = new DocumentProcessor();
    const documentId = await processor.processFile(file, user.id, simplificationLevel);

    // Track usage
    await usageTracker.trackUsage(user.id, 'pages', estimatedPages);
    if (isPDF) {
      await usageTracker.trackUsage(user.id, 'pdfs', 1);
    }

    return NextResponse.json({ 
      success: true, 
      documentId,
      message: 'Document uploaded and processing started'
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    );
  }
}