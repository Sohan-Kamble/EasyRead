import { createClient } from './supabase/client';
import { format } from 'date-fns';

export interface UsageLimits {
  pages: number;
  pdfs: number;
  audio: number;
  flowcharts: number;
}

export const SUBSCRIPTION_LIMITS: Record<string, UsageLimits> = {
  free: { pages: 10, pdfs: 5, audio: 10, flowcharts: 5 },
  pro: { pages: -1, pdfs: -1, audio: -1, flowcharts: -1 }, // -1 means unlimited
  enterprise: { pages: -1, pdfs: -1, audio: -1, flowcharts: -1 }
};

export class UsageTracker {
  private supabase = createClient();

  async trackUsage(
    userId: string, 
    resourceType: 'pages' | 'pdfs' | 'audio' | 'flowcharts', 
    amount: number = 1
  ): Promise<void> {
    const monthYear = format(new Date(), 'yyyy-MM');

    // Check if usage record exists for this month
    const { data: existingUsage } = await this.supabase
      .from('usage_tracking')
      .select('*')
      .eq('user_id', userId)
      .eq('resource_type', resourceType)
      .eq('month_year', monthYear)
      .single();

    if (existingUsage) {
      // Update existing usage
      await this.supabase
        .from('usage_tracking')
        .update({ amount: existingUsage.amount + amount })
        .eq('id', existingUsage.id);
    } else {
      // Create new usage record
      await this.supabase
        .from('usage_tracking')
        .insert({
          user_id: userId,
          resource_type: resourceType,
          amount,
          month_year: monthYear
        });
    }
  }

  async getCurrentUsage(userId: string): Promise<Record<string, number>> {
    const monthYear = format(new Date(), 'yyyy-MM');

    const { data: usage } = await this.supabase
      .from('usage_tracking')
      .select('resource_type, amount')
      .eq('user_id', userId)
      .eq('month_year', monthYear);

    const usageMap: Record<string, number> = {
      pages: 0,
      pdfs: 0,
      audio: 0,
      flowcharts: 0
    };

    usage?.forEach(item => {
      usageMap[item.resource_type] = item.amount;
    });

    return usageMap;
  }

  async canUseResource(
    userId: string, 
    resourceType: 'pages' | 'pdfs' | 'audio' | 'flowcharts',
    amount: number = 1
  ): Promise<{ allowed: boolean; reason?: string }> {
    // Get user's subscription tier
    const { data: profile } = await this.supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('id', userId)
      .single();

    if (!profile) {
      return { allowed: false, reason: 'User profile not found' };
    }

    const limits = SUBSCRIPTION_LIMITS[profile.subscription_tier];
    const limit = limits[resourceType];

    // If unlimited (-1), allow usage
    if (limit === -1) {
      return { allowed: true };
    }

    // Check current usage
    const currentUsage = await this.getCurrentUsage(userId);
    const used = currentUsage[resourceType] || 0;

    if (used + amount > limit) {
      return { 
        allowed: false, 
        reason: `${resourceType} limit exceeded. Used: ${used}/${limit}` 
      };
    }

    return { allowed: true };
  }

  async getUsageStats(userId: string): Promise<{
    current: Record<string, number>;
    limits: UsageLimits;
    percentages: Record<string, number>;
  }> {
    // Get user's subscription tier
    const { data: profile } = await this.supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('id', userId)
      .single();

    const subscriptionTier = profile?.subscription_tier || 'free';
    const limits = SUBSCRIPTION_LIMITS[subscriptionTier];
    const current = await this.getCurrentUsage(userId);

    const percentages: Record<string, number> = {};
    Object.keys(current).forEach(key => {
      const limit = limits[key as keyof UsageLimits];
      if (limit === -1) {
        percentages[key] = 0; // Unlimited
      } else {
        percentages[key] = Math.min((current[key] / limit) * 100, 100);
      }
    });

    return { current, limits, percentages };
  }
}