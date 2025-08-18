import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Eye, Heart, FileText, BarChart3, Users } from "lucide-react";

interface CategoryMetrics {
  category: string;
  totalArticles: number;
  publishedArticles: number;
  totalViews: number;
  totalLikes: number;
  averageViews: number;
  averageLikes: number;
  engagementRate: number;
}

interface SourceMetrics {
  source: string;
  articlesCount: number;
  totalViews: number;
  totalLikes: number;
  averageEngagement: number;
}

interface AnalyticsDashboard {
  overview: {
    totalArticles: number;
    publishedArticles: number;
    totalViews: number;
    totalLikes: number;
    averageEngagement: number;
  };
  categoryMetrics: CategoryMetrics[];
  sourceMetrics: SourceMetrics[];
  timeSeriesData: Array<{
    date: string;
    articles: number;
    views: number;
    likes: number;
  }>;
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

export default function AnalyticsDashboard() {
  const { data: dashboard, isLoading, error } = useQuery<AnalyticsDashboard>({
    queryKey: ['/api/analytics/dashboard'],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const { data: trends } = useQuery<{
    dailyViews: number[];
    dailyLikes: number[];
    labels: string[];
  }>({
    queryKey: ['/api/analytics/engagement-trends'],
    refetchInterval: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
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

  if (error || !dashboard) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-600">Error cargando el dashboard de analytics. Intenta nuevamente.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { overview, categoryMetrics, sourceMetrics, timeSeriesData, topPerformingArticles } = dashboard;

  const categoryColors = [
    '#9333ea', '#2563eb', '#16a34a', '#dc2626', '#ea580c', '#0891b2'
  ];

  const pieData = categoryMetrics.map((cat, index) => ({
    name: cat.category,
    value: cat.totalViews,
    color: categoryColors[index % categoryColors.length]
  }));

  const trendsData = trends ? trends.labels.map((label, index) => ({
    date: label,
    views: trends.dailyViews[index],
    likes: trends.dailyLikes[index]
  })) : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6" data-testid="analytics-dashboard">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard de Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Métricas de engagement y rendimiento del contenido
          </p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card data-testid="card-total-articles">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Artículos</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.totalArticles.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {overview.publishedArticles} publicados
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-total-views">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Visualizaciones</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.totalViews.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Across all published articles
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-total-likes">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Likes</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.totalLikes.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Community engagement
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-engagement-rate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tasa de Engagement</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.averageEngagement}%</div>
              <p className="text-xs text-muted-foreground">
                Likes per view ratio
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="categories" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="categories" data-testid="tab-categories">Categorías</TabsTrigger>
            <TabsTrigger value="sources" data-testid="tab-sources">Fuentes</TabsTrigger>
            <TabsTrigger value="trends" data-testid="tab-trends">Tendencias</TabsTrigger>
            <TabsTrigger value="top-articles" data-testid="tab-top-articles">Top Artículos</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Distribución por Categorías</CardTitle>
                  <CardDescription>Visualizaciones por categoría de contenido</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Visualizaciones']} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Métricas por Categoría</CardTitle>
                  <CardDescription>Rendimiento detallado por categoría</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {categoryMetrics.map((category, index) => (
                      <div key={category.category} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{category.category}</span>
                          <Badge 
                            variant="outline"
                            style={{ backgroundColor: categoryColors[index % categoryColors.length] + '20', 
                                    borderColor: categoryColors[index % categoryColors.length] }}
                          >
                            {category.engagementRate}% engagement
                          </Badge>
                        </div>
                        <Progress 
                          value={(category.totalViews / Math.max(...categoryMetrics.map(c => c.totalViews))) * 100} 
                          className="h-2"
                        />
                        <div className="text-xs text-muted-foreground">
                          {category.totalArticles} artículos • {category.totalViews.toLocaleString()} views • {category.totalLikes.toLocaleString()} likes
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sources" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Rendimiento por Fuente</CardTitle>
                <CardDescription>Métricas de engagement por fuente de contenido</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={sourceMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="source" 
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="articlesCount" fill="#2563eb" name="Artículos" />
                    <Bar dataKey="totalViews" fill="#16a34a" name="Visualizaciones" />
                    <Bar dataKey="averageEngagement" fill="#9333ea" name="Engagement %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Tendencias de Engagement</CardTitle>
                <CardDescription>Evolución diaria de visualizaciones y likes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={trendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="views" 
                      stroke="#2563eb" 
                      strokeWidth={2}
                      name="Visualizaciones"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="likes" 
                      stroke="#dc2626" 
                      strokeWidth={2}
                      name="Likes"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="top-articles" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Artículos de Mejor Rendimiento</CardTitle>
                <CardDescription>Top 10 artículos por engagement score</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPerformingArticles.map((article, index) => (
                    <div key={article.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <div className="flex-shrink-0">
                        <Badge variant="outline">#{index + 1}</Badge>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium truncate">{article.title}</h4>
                        <div className="mt-1 flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>{article.category}</span>
                          <span>•</span>
                          <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6 text-sm">
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{article.views.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Heart className="h-4 w-4" />
                          <span>{article.likes.toLocaleString()}</span>
                        </div>
                        <Badge variant="secondary">
                          Score: {article.engagementScore}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}