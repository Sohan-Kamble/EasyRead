'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Volume2, 
  BarChart3,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ProcessedDocument {
  id: string;
  name: string;
  type: string;
  processedAt: string;
  status: 'completed' | 'processing' | 'error';
  simplificationLevel: 'easy' | 'medium' | 'original';
  features: string[];
  size: string;
}

const mockHistory: ProcessedDocument[] = [
  {
    id: '1',
    name: 'Research Paper - AI Ethics.pdf',
    type: 'PDF',
    processedAt: '2025-01-20T10:30:00Z',
    status: 'completed',
    simplificationLevel: 'easy',
    features: ['Simplified Text', 'Audio', 'Flowchart', 'Summary'],
    size: '2.4 MB'
  },
  {
    id: '2',
    name: 'Legal Contract.docx',
    type: 'DOCX',
    processedAt: '2025-01-19T15:45:00Z',
    status: 'completed',
    simplificationLevel: 'medium',
    features: ['Simplified Text', 'Key Points', 'Audio'],
    size: '1.8 MB'
  },
  {
    id: '3',
    name: 'Medical Report.pdf',
    type: 'PDF',
    processedAt: '2025-01-18T09:15:00Z',
    status: 'processing',
    simplificationLevel: 'easy',
    features: ['Simplified Text'],
    size: '5.2 MB'
  },
  {
    id: '4',
    name: 'Technical Manual.pdf',
    type: 'PDF',
    processedAt: '2025-01-17T14:20:00Z',
    status: 'completed',
    simplificationLevel: 'medium',
    features: ['Simplified Text', 'Diagrams', 'Audio', 'Interactive Guide'],
    size: '12.3 MB'
  }
];

export function ProcessingHistory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const filteredHistory = mockHistory.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-orange-600" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getTypeIcon = (type: string) => {
    return <FileText className="w-5 h-5 text-blue-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Processing History</h2>
          <p className="text-slate-600">View and manage all your processed documents</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-white/60 backdrop-blur-lg border-0">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="size">Size</SelectItem>
                <SelectItem value="type">Type</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* History List */}
      <div className="space-y-4">
        {filteredHistory.map((doc, index) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-white/60 backdrop-blur-lg border-0 hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      {getTypeIcon(doc.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        {doc.name}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <Badge variant="outline" className="flex items-center space-x-1">
                          {getStatusIcon(doc.status)}
                          <span className="capitalize">{doc.status}</span>
                        </Badge>
                        
                        <Badge variant="secondary">
                          {doc.simplificationLevel}
                        </Badge>
                        
                        <Badge variant="outline">
                          {doc.type}
                        </Badge>
                        
                        <Badge variant="outline">
                          {doc.size}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-slate-600">
                          <Clock className="w-4 h-4 mr-2" />
                          Processed {formatDate(doc.processedAt)}
                        </div>
                        
                        <div className="flex flex-wrap gap-1">
                          {doc.features.map((feature, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col md:flex-row items-end md:items-center space-y-2 md:space-y-0 md:space-x-2 ml-4">
                    {doc.status === 'completed' && (
                      <>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        
                        <Button size="sm" variant="outline">
                          <Volume2 className="w-4 h-4 mr-1" />
                          Listen
                        </Button>
                        
                        <Button size="sm" variant="outline">
                          <BarChart3 className="w-4 h-4 mr-1" />
                          Charts
                        </Button>
                        
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                      </>
                    )}
                    
                    {doc.status === 'processing' && (
                      <Badge variant="secondary" className="animate-pulse">
                        Processing...
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filteredHistory.length === 0 && (
        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No documents found
            </h3>
            <p className="text-slate-600">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Start by uploading your first document'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}