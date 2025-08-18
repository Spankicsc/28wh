import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Server, 
  Activity,
  Clock,
  Zap,
  Database,
  Globe,
  TrendingUp
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface SourceStatus {
  url: string;
  source: string;
  isActive: boolean;
  lastChecked: string;
  lastSuccessful: string | null;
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

interface CacheStats {
  totalItems: number;
  activeItems: number;
  expiredItems: number;
}

export default function SystemMonitoring() {
  const [refreshing, setRefreshing] = useState(false);
  const queryClient = useQueryClient();

  // Fetch monitoring status
  const { data: monitoringStats, isLoading, refetch } = useQuery<MonitoringStats>({
    queryKey: ['/api/monitoring/status'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch failed sources
  const { data: failedSources } = useQuery<SourceStatus[]>({
    queryKey: ['/api/monitoring/failed-sources'],
    refetchInterval: 30000,
  });

  // Check sources mutation
  const checkSourcesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/monitoring/check-sources', {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to check sources');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Verificación completada",
        description: "Se ha actualizado el estado de todas las fuentes RSS.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/monitoring/status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/monitoring/failed-sources'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo completar la verificación de fuentes.",
        variant: "destructive",
      });
    }
  });

  const handleRefreshSources = async () => {
    setRefreshing(true);
    try {
      await checkSourcesMutation.mutateAsync();
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const getHealthBadgeVariant = (health: string) => {
    switch (health) {
      case 'healthy': return 'default';
      case 'degraded': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'text-green-600';
      case 'degraded': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getHealthIcon = (health: string) => {
    switch (health) {
      case 'healthy': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'degraded': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'critical': return <XCircle className="h-5 w-5 text-red-600" />;
      default: return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6" data-testid="system-monitoring">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Monitoreo del Sistema
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Estado en tiempo real de fuentes RSS y servicios del sistema
              </p>
            </div>
            <Button 
              onClick={handleRefreshSources}
              disabled={refreshing || checkSourcesMutation.isPending}
              data-testid="button-refresh-sources"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Verificar Fuentes
            </Button>
          </div>
        </div>

        {/* System Health Overview */}
        {monitoringStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card data-testid="card-system-health">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Estado del Sistema</CardTitle>
                {getHealthIcon(monitoringStats.systemHealth)}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">
                  <Badge variant={getHealthBadgeVariant(monitoringStats.systemHealth)}>
                    {monitoringStats.systemHealth === 'healthy' ? 'Saludable' :
                     monitoringStats.systemHealth === 'degraded' ? 'Degradado' : 'Crítico'}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Estado general del sistema
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-total-sources">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Fuentes</CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{monitoringStats.totalSources}</div>
                <p className="text-xs text-muted-foreground">
                  Fuentes RSS configuradas
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-active-sources">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fuentes Activas</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{monitoringStats.activeSources}</div>
                <Progress 
                  value={(monitoringStats.activeSources / monitoringStats.totalSources) * 100} 
                  className="mt-2"
                />
              </CardContent>
            </Card>

            <Card data-testid="card-inactive-sources">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fuentes Inactivas</CardTitle>
                <XCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{monitoringStats.inactiveSources}</div>
                <p className="text-xs text-muted-foreground">
                  Requieren atención
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="sources" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sources" data-testid="tab-sources">Estado de Fuentes</TabsTrigger>
            <TabsTrigger value="failed" data-testid="tab-failed">Fuentes Fallidas</TabsTrigger>
            <TabsTrigger value="performance" data-testid="tab-performance">Rendimiento</TabsTrigger>
          </TabsList>

          <TabsContent value="sources" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Estado de Todas las Fuentes RSS
                </CardTitle>
                <CardDescription>
                  Monitoreo en tiempo real de todas las fuentes RSS configuradas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {monitoringStats?.sources.map((source, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          {source.isActive ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium">{source.source}</h4>
                          <p className="text-xs text-muted-foreground truncate">{source.url}</p>
                          {source.errorMessage && (
                            <p className="text-xs text-red-600 mt-1">{source.errorMessage}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-6 text-sm">
                        <div className="text-center">
                          <div className="font-medium">{source.averageResponseTime || 0}ms</div>
                          <div className="text-xs text-muted-foreground">Resp. promedio</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium">{source.consecutiveFailures}</div>
                          <div className="text-xs text-muted-foreground">Fallos consecutivos</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xs">
                            Última verificación: {new Date(source.lastChecked).toLocaleString()}
                          </div>
                          {source.lastSuccessful && (
                            <div className="text-xs text-muted-foreground">
                              Último éxito: {new Date(source.lastSuccessful).toLocaleString()}
                            </div>
                          )}
                        </div>
                        <Badge variant={source.isActive ? "default" : "destructive"}>
                          {source.isActive ? "Activo" : "Inactivo"}
                        </Badge>
                      </div>
                    </div>
                  )) || (
                    <p className="text-center text-muted-foreground py-8">
                      No hay datos de monitoreo disponibles
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="failed" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-600" />
                  Fuentes con Problemas
                </CardTitle>
                <CardDescription>
                  Fuentes RSS que están experimentando fallos y requieren atención
                </CardDescription>
              </CardHeader>
              <CardContent>
                {failedSources && failedSources.length > 0 ? (
                  <div className="space-y-4">
                    {failedSources.map((source, index) => (
                      <Alert key={index} variant="destructive">
                        <XCircle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="space-y-2">
                            <div className="font-medium">{source.source}</div>
                            <div className="text-sm">URL: {source.url}</div>
                            <div className="text-sm">
                              Fallos consecutivos: {source.consecutiveFailures}
                            </div>
                            {source.errorMessage && (
                              <div className="text-sm">Error: {source.errorMessage}</div>
                            )}
                            <div className="text-xs">
                              Última verificación: {new Date(source.lastChecked).toLocaleString()}
                            </div>
                          </div>
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-600" />
                    <p>¡Excelente! Todas las fuentes RSS están funcionando correctamente.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Rendimiento del Sistema
                  </CardTitle>
                  <CardDescription>
                    Métricas de rendimiento y velocidad de respuesta
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tiempo de respuesta promedio</span>
                      <span className="text-sm">
                        {Math.round((monitoringStats?.sources.reduce((acc, s) => acc + (s.averageResponseTime || 0), 0) || 0) / (monitoringStats?.sources.length || 1))}ms
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tasa de éxito</span>
                      <span className="text-sm">
                        {monitoringStats ? ((monitoringStats.activeSources / monitoringStats.totalSources) * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Fuentes monitoreadas</span>
                      <span className="text-sm">{monitoringStats?.totalSources || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Estado del Cache
                  </CardTitle>
                  <CardDescription>
                    Información sobre el sistema de cache interno
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Cache RSS activo</span>
                      <Badge variant="default">Habilitado</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">TTL configurado</span>
                      <span className="text-sm">5 minutos</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Análisis de imágenes</span>
                      <Badge variant="default">Activo</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}