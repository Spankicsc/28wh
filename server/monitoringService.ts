interface SourceStatus {
  url: string;
  source: string;
  isActive: boolean;
  lastChecked: Date;
  lastSuccessful: Date | null;
  consecutiveFailures: number;
  averageResponseTime: number;
  errorMessage?: string;
}

interface MonitoringStats {
  totalSources: number;
  activeSources: number;
  inactiveSources: number;
  sources: SourceStatus[];
  systemHealth: 'healthy' | 'degraded' | 'critical';
}

export class MonitoringService {
  private sourceStatuses = new Map<string, SourceStatus>();
  private readonly maxConsecutiveFailures = 5;
  private readonly checkInterval = 30 * 60 * 1000; // 30 minutes

  constructor() {
    // Start monitoring loop
    setInterval(() => this.monitorAllSources(), this.checkInterval);
  }

  async checkSourceAvailability(url: string, source: string): Promise<SourceStatus> {
    const startTime = Date.now();
    let status: SourceStatus = this.sourceStatuses.get(url) || {
      url,
      source,
      isActive: true,
      lastChecked: new Date(),
      lastSuccessful: null,
      consecutiveFailures: 0,
      averageResponseTime: 0
    };

    try {
      const response = await fetch(url, {
        method: 'HEAD',
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; 28WH-NewsBot/1.0)'
        }
      });

      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        status = {
          ...status,
          isActive: true,
          lastChecked: new Date(),
          lastSuccessful: new Date(),
          consecutiveFailures: 0,
          averageResponseTime: this.updateAverageResponseTime(status.averageResponseTime, responseTime),
          errorMessage: undefined
        };
      } else {
        status = this.handleFailure(status, `HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      status = this.handleFailure(status, errorMessage);
    }

    this.sourceStatuses.set(url, status);
    return status;
  }

  private handleFailure(status: SourceStatus, errorMessage: string): SourceStatus {
    const newFailureCount = status.consecutiveFailures + 1;
    
    return {
      ...status,
      isActive: newFailureCount < this.maxConsecutiveFailures,
      lastChecked: new Date(),
      consecutiveFailures: newFailureCount,
      errorMessage
    };
  }

  private updateAverageResponseTime(currentAverage: number, newTime: number): number {
    // Simple moving average
    return currentAverage === 0 ? newTime : Math.round((currentAverage + newTime) / 2);
  }

  async monitorAllSources(): Promise<void> {
    console.log('Starting RSS source health check...');
    
    // Import RSS config here to avoid circular dependencies
    const { rssConfig } = await import('./rssConfig');
    
    const checkPromises = rssConfig.feeds.map(feed => 
      this.checkSourceAvailability(feed.url, feed.source)
    );

    await Promise.allSettled(checkPromises);
    
    const stats = this.getMonitoringStats();
    console.log(`Health check complete: ${stats.activeSources}/${stats.totalSources} sources active`);
    
    if (stats.systemHealth !== 'healthy') {
      console.warn(`System health: ${stats.systemHealth}`);
      this.logFailedSources();
    }
  }

  getMonitoringStats(): MonitoringStats {
    const sources = Array.from(this.sourceStatuses.values());
    const activeSources = sources.filter(s => s.isActive).length;
    const totalSources = sources.length;
    const inactiveSources = totalSources - activeSources;

    let systemHealth: 'healthy' | 'degraded' | 'critical' = 'healthy';
    
    if (inactiveSources > totalSources * 0.5) {
      systemHealth = 'critical';
    } else if (inactiveSources > totalSources * 0.2) {
      systemHealth = 'degraded';
    }

    return {
      totalSources,
      activeSources,
      inactiveSources,
      sources: sources.sort((a, b) => b.lastChecked.getTime() - a.lastChecked.getTime()),
      systemHealth
    };
  }

  getFailedSources(): SourceStatus[] {
    return Array.from(this.sourceStatuses.values())
      .filter(status => !status.isActive)
      .sort((a, b) => b.consecutiveFailures - a.consecutiveFailures);
  }

  private logFailedSources(): void {
    const failedSources = this.getFailedSources();
    
    if (failedSources.length > 0) {
      console.warn('Failed RSS sources:');
      failedSources.forEach(source => {
        console.warn(`  - ${source.source}: ${source.consecutiveFailures} failures, last error: ${source.errorMessage}`);
      });
    }
  }

  async getSourceBackupStrategy(failedUrl: string): Promise<string[]> {
    // Return backup URLs or alternative sources based on the failed source
    const backupStrategies: { [key: string]: string[] } = {
      'who.int': [
        'https://www.who.int/feeds/entity/mediacentre/news/en/rss.xml',
        'https://apps.who.int/mediacentre/news/releases/en/rss.xml'
      ],
      'paho.org': [
        'https://www.paho.org/en/news/feeds',
        'https://iris.paho.org/browse?type=dateissued'
      ],
      'gob.mx': [
        'https://www.gob.mx/busqueda?utf8=%E2%9C%93&categoria=noticias',
        'https://presidente.gob.mx/noticias/'
      ]
    };

    for (const [domain, backups] of Object.entries(backupStrategies)) {
      if (failedUrl.includes(domain)) {
        return backups;
      }
    }

    return [];
  }

  reset(): void {
    this.sourceStatuses.clear();
  }
}

export const monitoringService = new MonitoringService();