import { createClient } from './supabase/client';
import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface ProcessingResult {
  documentId: string;
  pages: ProcessedPage[];
  totalPages: number;
}

export interface ProcessedPage {
  pageNumber: number;
  originalText: string;
  simplifiedText?: string;
  audioUrl?: string;
  flowchartData?: any;
  keyConcepts?: string[];
  summary?: string;
}

export class DocumentProcessor {
  private supabase = createClient();

  async processFile(file: File, userId: string, simplificationLevel: 'easy' | 'medium' | 'original'): Promise<string> {
    // Upload file to Supabase Storage
    const fileName = `${userId}/${Date.now()}_${file.name}`;
    const { data: uploadData, error: uploadError } = await this.supabase.storage
      .from('documents')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    // Create document record
    const { data: document, error: docError } = await this.supabase
      .from('documents')
      .insert({
        user_id: userId,
        filename: fileName,
        original_filename: file.name,
        file_type: file.type,
        file_size: file.size,
        upload_path: uploadData.path,
        status: 'processing'
      })
      .select()
      .single();

    if (docError) throw docError;

    // Start processing in background
    this.processDocument(document.id, file, simplificationLevel);

    return document.id;
  }

  private async processDocument(documentId: string, file: File, simplificationLevel: 'easy' | 'medium' | 'original') {
    try {
      let extractedText: string[] = [];

      // Extract text based on file type
      if (file.type === 'application/pdf') {
        extractedText = await this.extractTextFromPDF(file);
      } else if (file.type.includes('word') || file.name.endsWith('.docx')) {
        extractedText = await this.extractTextFromWord(file);
      } else if (file.type.startsWith('image/')) {
        const text = await this.extractTextFromImage(file);
        extractedText = [text];
      } else if (file.type === 'text/plain') {
        const text = await file.text();
        extractedText = [text];
      }

      // Update document with page count
      await this.supabase
        .from('documents')
        .update({ page_count: extractedText.length })
        .eq('id', documentId);

      // Process each page
      for (let i = 0; i < extractedText.length; i++) {
        const pageText = extractedText[i];
        
        // Create processing job
        const { data: job } = await this.supabase
          .from('processing_jobs')
          .insert({
            document_id: documentId,
            user_id: (await this.supabase.auth.getUser()).data.user!.id,
            job_type: 'simplification',
            simplification_level: simplificationLevel,
            status: 'processing'
          })
          .select()
          .single();

        // Simplify text
        const simplifiedText = await this.simplifyText(pageText, simplificationLevel);
        
        // Generate additional features
        const audioUrl = await this.generateAudio(simplifiedText);
        const flowchartData = await this.generateFlowchart(simplifiedText);
        const keyConcepts = await this.extractKeyConcepts(simplifiedText);
        const summary = await this.generateSummary(simplifiedText);

        // Save processed content
        await this.supabase
          .from('simplified_content')
          .insert({
            document_id: documentId,
            user_id: (await this.supabase.auth.getUser()).data.user!.id,
            page_number: i + 1,
            original_text: pageText,
            simplified_text: simplifiedText,
            simplification_level: simplificationLevel,
            audio_url: audioUrl,
            flowchart_data: flowchartData,
            key_concepts: keyConcepts,
            summary: summary
          });

        // Update job status
        await this.supabase
          .from('processing_jobs')
          .update({ 
            status: 'completed',
            progress: 100,
            completed_at: new Date().toISOString()
          })
          .eq('id', job!.id);
      }

      // Update document status
      await this.supabase
        .from('documents')
        .update({ status: 'completed' })
        .eq('id', documentId);

    } catch (error) {
      console.error('Processing error:', error);
      
      // Update document status to error
      await this.supabase
        .from('documents')
        .update({ status: 'error' })
        .eq('id', documentId);
    }
  }

  private async extractTextFromPDF(file: File): Promise<string[]> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const text = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      pages.push(text);
    }

    return pages;
  }

  private async extractTextFromWord(file: File): Promise<string[]> {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return [result.value];
  }

  private async extractTextFromImage(file: File): Promise<string> {
    const { data: { text } } = await Tesseract.recognize(file, 'eng', {
      logger: m => console.log(m)
    });
    return text;
  }

  private async simplifyText(text: string, level: 'easy' | 'medium' | 'original'): Promise<string> {
    if (level === 'original') return text;

    // This would integrate with your AI service (Groq, OpenAI, etc.)
    // For now, we'll simulate the API call
    const prompt = level === 'easy' 
      ? 'Simplify this text for a 5th grade reading level:'
      : 'Simplify this text for a high school reading level:';

    try {
      // Replace with actual AI API call
      const response = await fetch('/api/ai/simplify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, prompt, level })
      });

      if (!response.ok) throw new Error('AI service unavailable');
      
      const data = await response.json();
      return data.simplifiedText;
    } catch (error) {
      console.error('Simplification error:', error);
      return text; // Return original text if simplification fails
    }
  }

  private async generateAudio(text: string): Promise<string | null> {
    try {
      const response = await fetch('/api/ai/text-to-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) return null;
      
      const data = await response.json();
      return data.audioUrl;
    } catch (error) {
      console.error('Audio generation error:', error);
      return null;
    }
  }

  private async generateFlowchart(text: string): Promise<any> {
    try {
      const response = await fetch('/api/ai/generate-flowchart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) return null;
      
      const data = await response.json();
      return data.flowchartData;
    } catch (error) {
      console.error('Flowchart generation error:', error);
      return null;
    }
  }

  private async extractKeyConcepts(text: string): Promise<string[]> {
    try {
      const response = await fetch('/api/ai/extract-concepts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) return [];
      
      const data = await response.json();
      return data.concepts;
    } catch (error) {
      console.error('Concept extraction error:', error);
      return [];
    }
  }

  private async generateSummary(text: string): Promise<string | null> {
    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) return null;
      
      const data = await response.json();
      return data.summary;
    } catch (error) {
      console.error('Summary generation error:', error);
      return null;
    }
  }
}