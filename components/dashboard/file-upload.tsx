'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  FileText, 
  Image, 
  File,
  X,
  CheckCircle,
  AlertCircle,
  Loader,
  Settings,
  Eye,
  Download
} from 'lucide-react';

interface FileUploadProps {
  userStats: any;
  setUserStats: (stats: any) => void;
  onUploadComplete?: () => void;
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  simplificationLevel: 'easy' | 'medium' | 'original';
  result?: {
    originalText: string;
    simplifiedText: string;
    audioUrl?: string;
    flowchartUrl?: string;
  };
}

export function FileUpload({ userStats, setUserStats, onUploadComplete }: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [defaultSimplification, setDefaultSimplification] = useState<'easy' | 'medium' | 'original'>('medium');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supportedFormats = [
    { type: 'PDF', icon: FileText, color: 'text-red-600' },
    { type: 'DOC/DOCX', icon: FileText, color: 'text-blue-600' },
    { type: 'TXT', icon: File, color: 'text-gray-600' },
    { type: 'Images', icon: Image, color: 'text-green-600' },
  ];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files ? Array.from(e.target.files) : [];
    handleFiles(selectedFiles);
  };

  const handleFiles = (fileList: File[]) => {
    // Check if user can upload more files
    const pdfCount = fileList.filter(f => f.type === 'application/pdf').length;
    const totalPages = fileList.reduce((acc, f) => acc + Math.ceil(f.size / (100 * 1024)), 0);
    
    if (userStats.subscription === 'free') {
      if (userStats.pdfsProcessed + pdfCount > userStats.limits.pdfs) {
        alert(`You've reached your PDF limit. Upgrade to process more files.`);
        return;
      }
      if (userStats.pagesProcessed + totalPages > userStats.limits.pages) {
        alert(`You've reached your page limit. Upgrade to process more files.`);
        return;
      }
    }

    const newFiles: UploadedFile[] = fileList.map(file => ({
      id: Math.random().toString(36).substring(7),
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'uploading',
      progress: 0,
      simplificationLevel: defaultSimplification
    }));

    setFiles(prev => [...prev, ...newFiles]);

    // Simulate file processing
    // Process files with actual upload
    newFiles.forEach(file => {
      uploadAndProcessFile(file, fileList.find(f => f.name === file.name)!);
    });
  };

  const uploadAndProcessFile = async (uploadedFile: UploadedFile, actualFile: File) => {
    try {
      // Update status to uploading
      setFiles(prev => prev.map(file => 
        file.id === uploadedFile.id ? { ...file, status: 'uploading', progress: 25 } : file
      ));

      const formData = new FormData();
      formData.append('file', actualFile);
      formData.append('simplificationLevel', uploadedFile.simplificationLevel);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }

      const result = await response.json();

      // Update status to processing
      setFiles(prev => prev.map(file => 
        file.id === uploadedFile.id ? { 
          ...file, 
          status: 'processing', 
          progress: 50 
        } : file
      ));

      // Poll for completion (in a real app, you'd use websockets or server-sent events)
      pollForCompletion(uploadedFile.id, result.documentId);

    } catch (error: any) {
      console.error('Upload error:', error);
      setFiles(prev => prev.map(file => 
        file.id === uploadedFile.id ? { 
          ...file, 
          status: 'error', 
          progress: 0 
        } : file
      ));
    }
  };

  const pollForCompletion = async (fileId: string, documentId: string) => {
    const maxAttempts = 30;
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await fetch(`/api/documents/${documentId}/status`);
        if (response.ok) {
          const data = await response.json();
          
          if (data.status === 'completed') {
            setFiles(prev => prev.map(file => 
              file.id === fileId ? { 
                ...file, 
                status: 'completed', 
                progress: 100,
                result: {
                  originalText: 'Processing completed',
                  simplifiedText: 'Content has been simplified',
                  audioUrl: data.audioUrl,
                  flowchartUrl: data.flowchartUrl
                }
              } : file
            ));
            
            // Refresh user stats
            if (onUploadComplete) {
              onUploadComplete();
            }
            return;
          } else if (data.status === 'error') {
            setFiles(prev => prev.map(file => 
              file.id === fileId ? { ...file, status: 'error' } : file
            ));
            return;
          }
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 2000);
        } else {
          setFiles(prev => prev.map(file => 
            file.id === fileId ? { ...file, status: 'error' } : file
          ));
        }
      } catch (error) {
        console.error('Polling error:', error);
        setFiles(prev => prev.map(file => 
          file.id === fileId ? { ...file, status: 'error' } : file
        ));
      }
    };

    setTimeout(poll, 1000);
  };

  const removeFile = (fileId: string) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return FileText;
    if (type.includes('image')) return Image;
    if (type.includes('doc') || type.includes('word')) return FileText;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card className="bg-white/60 backdrop-blur-lg border-0 border-2 border-dashed border-slate-300 hover:border-blue-400 transition-colors">
        <CardContent className="p-8">
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
            onDragLeave={() => setIsDragActive(false)}
            className={`text-center transition-colors ${isDragActive ? 'bg-blue-50' : ''}`}
          >
            <motion.div
              animate={isDragActive ? { scale: 1.05 } : { scale: 1 }}
              className="mb-4"
            >
              <Upload className="mx-auto h-12 w-12 text-slate-400" />
            </motion.div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Drop files here or click to browse
            </h3>
            <p className="text-slate-600 mb-4">
              Support for PDF, DOC, DOCX, TXT, and image files with OCR
            </p>
            
            {/* File Format Support */}
            <div className="flex flex-wrap justify-center gap-4 mb-6">
              {supportedFormats.map((format, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm">
                  <format.icon className={`w-4 h-4 ${format.color}`} />
                  <span>{format.type}</span>
                </div>
              ))}
            </div>

            {/* Settings */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mb-6">
              <div className="flex items-center space-x-2">
                <Settings className="w-4 h-4 text-slate-600" />
                <span className="text-sm text-slate-600">Default Level:</span>
                <Select value={defaultSimplification} onValueChange={setDefaultSimplification as any}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="original">Original</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <Button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              Select Files
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* File Processing List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-white/60 backdrop-blur-lg border-0">
              <CardHeader>
                <CardTitle>Processing Files</CardTitle>
                <CardDescription>
                  Track the progress of your document processing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {files.map((file) => {
                  const FileIcon = getFileIcon(file.type);
                  
                  return (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="border rounded-lg p-4 bg-white/40"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <FileIcon className="w-6 h-6 text-blue-600" />
                          <div>
                            <p className="font-medium text-slate-900">{file.name}</p>
                            <p className="text-sm text-slate-600">
                              {formatFileSize(file.size)} • {file.simplificationLevel}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {file.status === 'completed' && (
                            <>
                              <Button size="sm" variant="outline">
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              <Button size="sm" variant="outline">
                                <Download className="w-4 h-4 mr-1" />
                                Export
                              </Button>
                            </>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeFile(file.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center space-x-2">
                            {file.status === 'uploading' && <Loader className="w-4 h-4 animate-spin text-blue-600" />}
                            {file.status === 'processing' && <Loader className="w-4 h-4 animate-spin text-orange-600" />}
                            {file.status === 'completed' && <CheckCircle className="w-4 h-4 text-green-600" />}
                            {file.status === 'error' && <AlertCircle className="w-4 h-4 text-red-600" />}
                            <span className="capitalize text-slate-600">
                              {file.status === 'uploading' ? 'Uploading' :
                               file.status === 'processing' ? 'Processing' :
                               file.status === 'completed' ? 'Completed' : 'Error'}
                            </span>
                          </span>
                          <span className="text-slate-600">{file.progress}%</span>
                        </div>
                        <Progress value={file.progress} className="h-2" />
                      </div>

                      {file.status === 'completed' && file.result && (
                        <div className="mt-4 pt-4 border-t border-slate-200">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="font-medium text-slate-700 mb-1">Features Generated:</p>
                              <div className="flex flex-wrap gap-1">
                                <Badge variant="secondary">Simplified Text</Badge>
                                <Badge variant="secondary">Audio</Badge>
                                <Badge variant="secondary">Flowchart</Badge>
                              </div>
                            </div>
                            <div>
                              <p className="font-medium text-slate-700 mb-1">Processing Time:</p>
                              <p className="text-slate-600">2.3 seconds</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}