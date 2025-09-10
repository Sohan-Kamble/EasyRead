'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, FileText, Clock, Users, Zap } from 'lucide-react';

interface UsageStatsProps {
  userStats: any;
}

export function UsageStats({ userStats }: UsageStatsProps) {
  const monthlyStats = {
    documentsProcessed: 12,
    totalPages: 89,
    audioGenerated: 8,
    flowchartsCreated: 5,
    timesSaved: '4.2 hours'
  };

  const weeklyTrend = {
    documents: { value: 8, change: +25 },
    pages: { value: 34, change: -12 },
    features: { value: 15, change: +18 }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Usage Analytics</h2>
        <p className="text-slate-600">Track your document processing activity</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">This Month</p>
                <p className="text-2xl font-bold text-slate-900">{monthlyStats.documentsProcessed}</p>
                <p className="text-xs text-slate-500">Documents</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pages Processed</p>
                <p className="text-2xl font-bold text-slate-900">{monthlyStats.totalPages}</p>
                <p className="text-xs text-slate-500">Total pages</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Time Saved</p>
                <p className="text-2xl font-bold text-slate-900">{monthlyStats.timesSaved}</p>
                <p className="text-xs text-slate-500">Estimated</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">AI Features</p>
                <p className="text-2xl font-bold text-slate-900">{monthlyStats.audioGenerated + monthlyStats.flowchartsCreated}</p>
                <p className="text-xs text-slate-500">Generated</p>
              </div>
              <Zap className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage Breakdown */}
        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardHeader>
            <CardTitle>Feature Usage</CardTitle>
            <CardDescription>How you're using our AI features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Text Simplification</span>
                <span>100%</span>
              </div>
              <Progress value={100} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Audio Generation</span>
                <span>67%</span>
              </div>
              <Progress value={67} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Flowcharts</span>
                <span>42%</span>
              </div>
              <Progress value={42} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Summaries</span>
                <span>83%</span>
              </div>
              <Progress value={83} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Weekly Trends */}
        <Card className="bg-white/60 backdrop-blur-lg border-0">
          <CardHeader>
            <CardTitle>Weekly Trends</CardTitle>
            <CardDescription>Your activity compared to last week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-white/50 rounded-lg">
              <div>
                <p className="text-sm font-medium">Documents</p>
                <p className="text-2xl font-bold">{weeklyTrend.documents.value}</p>
              </div>
              <div className="flex items-center space-x-1">
                {weeklyTrend.documents.change > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <Badge variant={weeklyTrend.documents.change > 0 ? "default" : "destructive"}>
                  {weeklyTrend.documents.change > 0 ? '+' : ''}{weeklyTrend.documents.change}%
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-white/50 rounded-lg">
              <div>
                <p className="text-sm font-medium">Pages</p>
                <p className="text-2xl font-bold">{weeklyTrend.pages.value}</p>
              </div>
              <div className="flex items-center space-x-1">
                {weeklyTrend.pages.change > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <Badge variant={weeklyTrend.pages.change > 0 ? "default" : "destructive"}>
                  {weeklyTrend.pages.change > 0 ? '+' : ''}{weeklyTrend.pages.change}%
                </Badge>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-white/50 rounded-lg">
              <div>
                <p className="text-sm font-medium">AI Features</p>
                <p className="text-2xl font-bold">{weeklyTrend.features.value}</p>
              </div>
              <div className="flex items-center space-x-1">
                {weeklyTrend.features.change > 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <Badge variant={weeklyTrend.features.change > 0 ? "default" : "destructive"}>
                  {weeklyTrend.features.change > 0 ? '+' : ''}{weeklyTrend.features.change}%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plan Usage */}
      <Card className="bg-white/60 backdrop-blur-lg border-0">
        <CardHeader>
          <CardTitle>Plan Usage</CardTitle>
          <CardDescription>Your current plan limits and usage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Pages this month</span>
                <span className="text-sm text-slate-600">{userStats.pagesProcessed}/10</span>
              </div>
              <Progress value={(userStats.pagesProcessed / 10) * 100} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">PDFs this month</span>
                <span className="text-sm text-slate-600">{userStats.pdfsProcessed}/5</span>
              </div>
              <Progress value={(userStats.pdfsProcessed / 5) * 100} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}