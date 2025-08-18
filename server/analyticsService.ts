import { db } from "./db";
import { articles, users } from "@shared/schema";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";

export interface CategoryMetrics {
  category: string;
  totalArticles: number;
  publishedArticles: number;
  totalViews: number;
  totalLikes: number;
  averageViews: number;
  averageLikes: number;
  engagementRate: number;
}

export interface SourceMetrics {
  source: string;
  articlesCount: number;
  totalViews: number;
  totalLikes: number;
  averageEngagement: number;
}

export interface TimeSeriesData {
  date: string;
  articles: number;
  views: number;
  likes: number;
}

export interface AnalyticsDashboard {
  overview: {
    totalArticles: number;
    publishedArticles: number;
    totalViews: number;
    totalLikes: number;
    averageEngagement: number;
  };
  categoryMetrics: CategoryMetrics[];
  sourceMetrics: SourceMetrics[];
  timeSeriesData: TimeSeriesData[];
  topPerformingArticles: Array<{
    id: string;
    title: string;
    views: number;
    likes: number;
    engagementScore: number;
    category: string;
    publishedAt: string;
  }>;
}

export class AnalyticsService {
  async getDashboardData(daysBack: number = 30): Promise<AnalyticsDashboard> {
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - daysBack);

    const [
      overview,
      categoryMetrics,
      sourceMetrics,
      timeSeriesData,
      topPerformingArticles
    ] = await Promise.all([
      this.getOverviewMetrics(),
      this.getCategoryMetrics(),
      this.getSourceMetrics(),
      this.getTimeSeriesData(dateFrom),
      this.getTopPerformingArticles(10)
    ]);

    return {
      overview,
      categoryMetrics,
      sourceMetrics,
      timeSeriesData,
      topPerformingArticles
    };
  }

  private async getOverviewMetrics() {
    const [totalStats] = await db
      .select({
        totalArticles: sql<number>`count(*)`,
        publishedArticles: sql<number>`sum(case when published = true then 1 else 0 end)`,
        totalViews: sql<number>`sum(coalesce(views, 0))`,
        totalLikes: sql<number>`sum(coalesce(likes, 0))`
      })
      .from(articles);

    const averageEngagement = totalStats.totalViews > 0 
      ? (totalStats.totalLikes / totalStats.totalViews) * 100
      : 0;

    return {
      totalArticles: totalStats.totalArticles,
      publishedArticles: totalStats.publishedArticles,
      totalViews: totalStats.totalViews,
      totalLikes: totalStats.totalLikes,
      averageEngagement: Number(averageEngagement.toFixed(2))
    };
  }

  private async getCategoryMetrics(): Promise<CategoryMetrics[]> {
    const categoryStats = await db
      .select({
        category: articles.category,
        totalArticles: sql<number>`count(*)`,
        publishedArticles: sql<number>`sum(case when published = true then 1 else 0 end)`,
        totalViews: sql<number>`sum(coalesce(views, 0))`,
        totalLikes: sql<number>`sum(coalesce(likes, 0))`
      })
      .from(articles)
      .groupBy(articles.category)
      .orderBy(desc(sql`sum(coalesce(views, 0))`));

    return categoryStats.map(stat => {
      const averageViews = stat.totalArticles > 0 ? stat.totalViews / stat.totalArticles : 0;
      const averageLikes = stat.totalArticles > 0 ? stat.totalLikes / stat.totalArticles : 0;
      const engagementRate = stat.totalViews > 0 ? (stat.totalLikes / stat.totalViews) * 100 : 0;

      return {
        category: stat.category,
        totalArticles: stat.totalArticles,
        publishedArticles: stat.publishedArticles,
        totalViews: stat.totalViews,
        totalLikes: stat.totalLikes,
        averageViews: Number(averageViews.toFixed(1)),
        averageLikes: Number(averageLikes.toFixed(1)),
        engagementRate: Number(engagementRate.toFixed(2))
      };
    });
  }

  private async getSourceMetrics(): Promise<SourceMetrics[]> {
    const sourceStats = await db
      .select({
        source: articles.mediaName,
        articlesCount: sql<number>`count(*)`,
        totalViews: sql<number>`sum(coalesce(views, 0))`,
        totalLikes: sql<number>`sum(coalesce(likes, 0))`
      })
      .from(articles)
      .where(eq(articles.published, true))
      .groupBy(articles.mediaName)
      .orderBy(desc(sql`count(*)`));

    return sourceStats.map(stat => {
      const averageEngagement = stat.totalViews > 0 
        ? (stat.totalLikes / stat.totalViews) * 100 
        : 0;

      return {
        source: stat.source || 'Unknown',
        articlesCount: stat.articlesCount,
        totalViews: stat.totalViews,
        totalLikes: stat.totalLikes,
        averageEngagement: Number(averageEngagement.toFixed(2))
      };
    });
  }

  private async getTimeSeriesData(dateFrom: Date): Promise<TimeSeriesData[]> {
    const timeSeriesStats = await db
      .select({
        date: sql<string>`DATE(created_at)`,
        articles: sql<number>`count(*)`,
        views: sql<number>`sum(coalesce(views, 0))`,
        likes: sql<number>`sum(coalesce(likes, 0))`
      })
      .from(articles)
      .where(
        and(
          eq(articles.published, true),
          gte(articles.createdAt, dateFrom)
        )
      )
      .groupBy(sql`DATE(created_at)`)
      .orderBy(sql`DATE(created_at)`);

    return timeSeriesStats;
  }

  private async getTopPerformingArticles(limit: number = 10) {
    const topArticles = await db
      .select({
        id: articles.id,
        title: articles.title,
        views: articles.views,
        likes: articles.likes,
        category: articles.category,
        publishedAt: articles.createdAt
      })
      .from(articles)
      .where(eq(articles.published, true))
      .orderBy(desc(sql`(coalesce(views, 0) + coalesce(likes, 0) * 2)`))
      .limit(limit);

    return topArticles.map(article => ({
      ...article,
      engagementScore: (article.views || 0) + (article.likes || 0) * 2,
      publishedAt: article.publishedAt?.toISOString() || ''
    }));
  }

  async getEngagementTrends(daysBack: number = 7): Promise<{
    dailyViews: number[];
    dailyLikes: number[];
    labels: string[];
  }> {
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - daysBack);

    const trends = await db
      .select({
        date: sql<string>`DATE(created_at)`,
        views: sql<number>`sum(coalesce(views, 0))`,
        likes: sql<number>`sum(coalesce(likes, 0))`
      })
      .from(articles)
      .where(
        and(
          eq(articles.published, true),
          gte(articles.createdAt, dateFrom)
        )
      )
      .groupBy(sql`DATE(created_at)`)
      .orderBy(sql`DATE(created_at)`);

    // Fill missing dates with 0 values
    const labels: string[] = [];
    const dailyViews: number[] = [];
    const dailyLikes: number[] = [];

    for (let i = daysBack - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      labels.push(date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }));
      
      const dayData = trends.find(t => t.date === dateStr);
      dailyViews.push(dayData?.views || 0);
      dailyLikes.push(dayData?.likes || 0);
    }

    return { dailyViews, dailyLikes, labels };
  }
}

export const analyticsService = new AnalyticsService();