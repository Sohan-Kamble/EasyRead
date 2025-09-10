'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, Star, ArrowRight } from 'lucide-react';

export function UpgradePrompt() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-0 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-1">
                  You're close to your limit!
                </h3>
                <p className="text-blue-100">
                  Upgrade now for unlimited processing and advanced features
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge className="bg-white/20 text-white hover:bg-white/30">
                <Star className="w-3 h-3 mr-1" />
                Popular
              </Badge>
              <Button 
                variant="secondary" 
                className="bg-white text-blue-600 hover:bg-gray-50"
              >
                Upgrade Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}