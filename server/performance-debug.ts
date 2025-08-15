import { newsExtractor } from "./newsExtractor";
import { storage } from "./storage";

interface PerformanceMetrics {
  timestamp: string;
  environment: string;
  rssPerformance: {
    success: boolean;
    durationMs?: number;
    articlesExtracted?: number;
    error?: string;
  };
  gptPerformance: {
    success: boolean;
    durationMs?: number;
    articlesFound?: number;
    error?: string;
  };
  databaseStats: {
    success: boolean;
    totalArticles?: number;
    queryDurationMs?: number;
    error?: string;
  };
  systemInfo: {
    nodeVersion: string;
    memoryUsageMB: number;
    uptime: number;
  };
}

export async function runPerformanceComparison(): Promise<PerformanceMetrics> {
  console.log('=== DIAGNÓSTICO DE RENDIMIENTO ===');
  
  const metrics: PerformanceMetrics = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    rssPerformance: { success: false },
    gptPerformance: { success: false },
    databaseStats: { success: false },
    systemInfo: {
      nodeVersion: process.version,
      memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      uptime: process.uptime()
    }
  };

  // Test RSS Feed Performance
  console.log('Testing RSS Feed performance...');
  try {
    const rssStartTime = Date.now();
    const rssArticles = await newsExtractor.extractNewsFromRSSFeed();
    const rssEndTime = Date.now();
    
    metrics.rssPerformance = {
      success: true,
      durationMs: rssEndTime - rssStartTime,
      articlesExtracted: rssArticles.length
    };
    
    console.log(`RSS: ${rssArticles.length} artículos en ${rssEndTime - rssStartTime}ms`);
    
  } catch (error) {
    metrics.rssPerformance = {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
    console.error('RSS Error:', error);
  }

  // Test GPT Performance
  console.log('Testing GPT Search performance...');
  try {
    const gptStartTime = Date.now();
    const gptArticles = await newsExtractor.searchWomenEmpowermentNews();
    const gptEndTime = Date.now();
    
    metrics.gptPerformance = {
      success: true,
      durationMs: gptEndTime - gptStartTime,
      articlesFound: gptArticles.length
    };
    
    console.log(`GPT: ${gptArticles.length} artículos en ${gptEndTime - gptStartTime}ms`);
    
  } catch (error) {
    metrics.gptPerformance = {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
    console.error('GPT Error:', error);
  }

  // Test Database Performance
  console.log('Testing database performance...');
  try {
    const dbStartTime = Date.now();
    const allArticles = await storage.getArticles();
    const dbEndTime = Date.now();
    
    metrics.databaseStats = {
      success: true,
      totalArticles: allArticles.length,
      queryDurationMs: dbEndTime - dbStartTime
    };
    
    console.log(`DB: ${allArticles.length} artículos en ${dbEndTime - dbStartTime}ms`);
    
  } catch (error) {
    metrics.databaseStats = {
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
    console.error('DB Error:', error);
  }

  console.log('=== MÉTRICAS COMPLETADAS ===');
  return metrics;
}