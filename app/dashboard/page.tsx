'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  FileText, 
  Clock, 
  TrendingUp, 
  Volume2, 
  BarChart3, 
  Settings,
  User,
  CreditCard,
  History,
  Plus,
  Filter,
  Search
} from 'lucide-react';
import { DashboardNavigation } from '@/components/dashboard/navigation';
import { FileUpload } from '@/components/dashboard/file-upload';
import { ProcessingHistory } from '@/components/dashboard/processing-history';
import { UsageStats } from '@/components/dashboard/usage-stats';
import { UpgradePrompt } from '@/components/dashboard/upgrade-prompt';
import { getCurrentUser } from '@/lib/auth';
import { UsageTracker } from '@/lib/usage-tracker';
import { useRouter } from 'next/navigation';

interface UserStats {
  pagesProcessed: number;
  pdfsProcessed: number;
  totalDocuments: number;
  subscription: 'free' | 'pro' | 'enterprise';
  usagePercentage: number;
  limits: {
    pages: number;
    pdfs: number;
    audio: number;
    flowcharts: number;
  };
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('upload');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userStats, setUserStats] = useState<UserStats>({
    pagesProcessed: 0,
    pdfsProcessed: 0,
    totalDocuments: 0,
    subscription: 'free',
    usagePercentage: 0,
    limits: { pages: 10, pdfs: 5, audio: 10, flowcharts: 5 }
  });
  const router = useRouter();

  const loadUserData = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        router.push('/auth');
        return;
      }

      setUser(currentUser);

      // Load usage stats
      const usageTracker = new UsageTracker();
      const stats = await usageTracker.getUsageStats(currentUser.id);
      
      setUserStats({
        pagesProcessed: stats.current.pages || 0,
        pdfsProcessed: stats.current.pdfs || 0,
        totalDocuments: (stats.current.pdfs || 0) + Math.floor((stats.current.pages || 0) / 3), // Estimate
        subscription: currentUser.subscription_tier,
        usagePercentage: Math.max(...Object.values(stats.percentages)),
        limits: stats.limits
      });
    } catch (error) {
      console.error('Error loading user data:', error);
      router.push('/auth');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);
  const isNearLimit = userStats.subscription === 'free' && (
    userStats.pagesProcessed >= userStats.limits.pages * 0.8 || 
    userStats.pdfsProcessed >= userStats.limits.pdfs * 0.8
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <DashboardNavigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                Welcome back{user?.full_name ? `, ${user.full_name}` : ''}! 👋
              </h1>
              <p className="text-slate-600">
                Ready to simplify more documents?
              </p>
            </div>
            <div className="flex items-center space-x-2 mt-4 md:mt-0">
              <Badge variant={userStats.subscription === 'free' ? 'secondary' : 'default'}>
                {userStats.subscription.toUpperCase()} Plan
              </Badge>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-white/60 backdrop-blur-lg border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Pages Used</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {userStats.pagesProcessed}/{userStats.limits.pages === -1 ? '∞' : userStats.limits.pages}
                    </p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <Progress value={(userStats.pagesProcessed / 10) * 100} className="mt-2" />
                <Progress value={
                  userStats.limits.pages === -1 ? 0 : (userStats.pagesProcessed / userStats.limits.pages) * 100
                } className="mt-2" />
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-lg border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">PDFs Used</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {userStats.pdfsProcessed}/{userStats.limits.pdfs === -1 ? '∞' : userStats.limits.pdfs}
                    </p>
                  </div>
                  <Upload className="w-8 h-8 text-purple-600" />
                </div>
                <Progress value={(userStats.pdfsProcessed / 5) * 100} className="mt-2" />
                <Progress value={
                  userStats.limits.pdfs === -1 ? 0 : (userStats.pdfsProcessed / userStats.limits.pdfs) * 100
                } className="mt-2" />
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-lg border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Documents</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {userStats.totalDocuments}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-lg border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">This Month</p>
                    <p className="text-2xl font-bold text-slate-900">12</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upgrade Prompt */}
          {isNearLimit && <UpgradePrompt />}
        </motion.div>

        {/* Main Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-white/60 backdrop-blur-lg border-0">
              <TabsTrigger value="upload" className="flex items-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Upload</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center space-x-2">
                <History className="w-4 h-4" />
                <span>History</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center space-x-2">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6">
              <FileUpload 
                userStats={userStats} 
                setUserStats={setUserStats}
                onUploadComplete={loadUserData}
              />
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <ProcessingHistory userId={user?.id} />
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <UsageStats userStats={userStats} userId={user?.id} />
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Account Settings */}
                <Card className="bg-white/60 backdrop-blur-lg border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <User className="w-5 h-5" />
                      <span>Account Settings</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <p className="text-slate-600">user@example.com</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Plan</label>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary">Free Trial</Badge>
                        <Button variant="outline" size="sm">Upgrade</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Preferences */}
                <Card className="bg-white/60 backdrop-blur-lg border-0">
                  <CardHeader>
                    <CardTitle>Preferences</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Default Simplification Level</label>
                      <select className="w-full mt-1 p-2 border rounded-md">
                        <option>Easy</option>
                        <option>Medium</option>
                        <option>Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Text-to-Speech Voice</label>
                      <select className="w-full mt-1 p-2 border rounded-md">
                        <option>English (US) - Female</option>
                        <option>English (US) - Male</option>
                        <option>English (UK) - Female</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}