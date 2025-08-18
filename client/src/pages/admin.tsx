import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Article } from "@shared/schema";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Heart, ExternalLink, Check, X, Clock, RefreshCw, Trash2, Plus, ImageIcon, Pin, PinOff, BarChart3, Tag, Monitor } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Función para limpiar texto markdown del summary
function cleanMarkdownText(text: string): string {
  return text
    .replace(/!\[.*?\]\(.*?\)/g, '') // Remover imágenes markdown ![alt](url)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convertir enlaces [text](url) a solo text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remover negritas **text**
    .replace(/\*(.*?)\*/g, '$1') // Remover cursivas *text*
    .replace(/#{1,6}\s+/g, '') // Remover headers # ## ###
    .replace(/\n+/g, ' ') // Convertir saltos de línea a espacios
    .trim();
}

// Component for handling image loading with fallback
function ArticleImage({ src, alt, className }: { src?: string | null; alt: string; className: string }) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div className={`${className} bg-gray-100 flex items-center justify-center`}>
        <ImageIcon className="w-8 h-8 text-gray-400" />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
    />
  );
}

// Diagnostic Button Component
function DiagnosticButton({ 
  title, 
  description, 
  endpoint, 
  method = "GET", 
  color = "blue", 
  requiresAuth = false 
}: { 
  title: string; 
  description: string; 
  endpoint: string; 
  method?: "GET" | "POST"; 
  color?: "blue" | "purple" | "green"; 
  requiresAuth?: boolean;
}) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);

  const colorClasses = {
    blue: "bg-blue-600 hover:bg-blue-700 border-blue-200",
    purple: "bg-purple-600 hover:bg-purple-700 border-purple-200",
    green: "bg-green-600 hover:bg-green-700 border-green-200"
  };

  const handleTest = async () => {
    setIsLoading(true);
    try {
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      if (requiresAuth) {
        options.credentials = 'include';
      }
      
      if (method === 'POST') {
        options.body = JSON.stringify({});
      }

      const response = await fetch(endpoint, options);
      const data = await response.json();
      
      setLastResult(data);
      
      if (response.ok) {
        toast({
          title: "✅ Test Exitoso",
          description: `${title} completado correctamente`,
        });
        
        // Log detailed results to console
        console.log(`=== RESULTADO ${title.toUpperCase()} ===`);
        console.log(JSON.stringify(data, null, 2));
        
      } else {
        toast({
          title: "❌ Test Fallido",
          description: data.message || `Error en ${title}`,
          variant: "destructive",
        });
        console.error(`Error en ${title}:`, data);
      }
      
    } catch (error) {
      console.error(`Error ejecutando ${title}:`, error);
      toast({
        title: "❌ Error de Conexión",
        description: `No se pudo ejecutar ${title}`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="p-4 border rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
        <p className="text-sm text-gray-600 mb-3">{description}</p>
        <Button
          onClick={handleTest}
          disabled={isLoading}
          className={`${colorClasses[color]} text-white text-sm`}
          size="sm"
        >
          {isLoading ? (
            <>
              <Clock className="w-4 h-4 mr-2 animate-spin" />
              Ejecutando...
            </>
          ) : (
            `🔍 Ejecutar ${title}`
          )}
        </Button>
      </div>
      
      {lastResult && (
        <div className="text-xs bg-gray-100 p-3 rounded border">
          <strong>Último resultado:</strong>
          <div className="mt-1 font-mono">
            {lastResult.success ? "✅ Exitoso" : "❌ Fallido"} - {lastResult.message}
          </div>
          {lastResult.diagnostics && (
            <div className="mt-2">
              <div>🔧 OpenAI: {lastResult.diagnostics.openaiTest.accessible ? "✅ OK" : "❌ Error"}</div>
              <div>📡 RSS: {lastResult.diagnostics.rssTest.accessible ? "✅ OK" : "❌ Error"}</div>
              <div>💾 DB: {lastResult.diagnostics.databaseTest.accessible ? "✅ OK" : "❌ Error"}</div>
            </div>
          )}
          {lastResult.articleCount && (
            <div className="mt-1">📰 Artículos encontrados: {lastResult.articleCount}</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [webUrl, setWebUrl] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'published' | 'pending' | 'nuevos'>('all');
  const [selectedArticles, setSelectedArticles] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  const { data: articles, isLoading } = useQuery<Article[]>({
    queryKey: ["/api/admin/articles"],
    enabled: isAuthenticated,
  });

  const togglePublishedMutation = useMutation({
    mutationFn: async (articleId: string) => {
      const response = await fetch(`/api/admin/articles/${articleId}/toggle-published`, {
        method: "PATCH",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to toggle published status");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      toast({
        title: "Éxito",
        description: "Estado de publicación actualizado correctamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de publicación",
        variant: "destructive",
      });
    },
  });

  const updateNewsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/extract-news');
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "¡Noticias actualizadas!",
        description: data.message || "Se han extraído las noticias más recientes del RSS feed",
      });
    },
    onError: (error) => {
      console.error('Error actualizando noticias:', error);
      toast({
        title: "Error al actualizar noticias",
        description: "No se pudieron extraer las noticias más recientes. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const gptSearchMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/search-empowerment-news');
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "¡Búsqueda GPT completada!",
        description: data.message || `Se encontraron noticias sobre logros de mujeres en la industria`,
      });
    },
    onError: (error) => {
      console.error('Error en búsqueda GPT:', error);
      toast({
        title: "Error en búsqueda GPT",
        description: "No se pudieron encontrar noticias relevantes. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const comprehensiveRssMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/extract-comprehensive-rss');
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "¡RSS Comprensivo completado!",
        description: data.message || `Se extrajeron noticias de ${data.feedsProcessed || 27} feeds especializados`,
      });
    },
    onError: (error) => {
      console.error('Error en RSS comprensivo:', error);
      toast({
        title: "Error en RSS comprensivo",
        description: "No se pudieron extraer noticias de los feeds comprensivos. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const pinArticleMutation = useMutation({
    mutationFn: async (articleId: string) => {
      const response = await apiRequest('PATCH', `/api/admin/articles/${articleId}/pin`, { position: 4 });
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "¡Artículo pineado!",
        description: data.message || "El artículo ha sido pineado en la cuarta posición",
      });
    },
    onError: (error) => {
      console.error('Error pineando artículo:', error);
      toast({
        title: "Error al pinear",
        description: "No se pudo pinear el artículo. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const unpinArticleMutation = useMutation({
    mutationFn: async (articleId: string) => {
      const response = await apiRequest('PATCH', `/api/admin/articles/${articleId}/unpin`);
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Artículo despineado",
        description: data.message || "El artículo ya no está pineado",
      });
    },
    onError: (error) => {
      console.error('Error despineando artículo:', error);
      toast({
        title: "Error al despinear",
        description: "No se pudo despinear el artículo. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const deleteArticleMutation = useMutation({
    mutationFn: async (articleId: string) => {
      const response = await apiRequest('DELETE', `/api/admin/articles/${articleId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Artículo eliminado",
        description: "El artículo ha sido eliminado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error al eliminar",
        description: "No se pudo eliminar el artículo. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const webUrlMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest('POST', '/api/extract-from-url', { url });
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      setWebUrl("");
      toast({
        title: "¡Contenido extraído exitosamente!",
        description: data.message || "Se ha extraído el contenido de la URL y guardado como borrador",
      });
    },
    onError: (error) => {
      console.error('Error extrayendo contenido de URL:', error);
      toast({
        title: "Error",
        description: "No se pudo extraer contenido de la URL. Verifica que sea una página web válida.",
        variant: "destructive",
      });
    },
  });

  const deleteMultipleMutation = useMutation({
    mutationFn: async (articleIds: string[]) => {
      try {
        const response = await apiRequest('DELETE', '/api/admin/articles/bulk', { articleIds });
        return response.json();
      } catch (error: any) {
        console.error('Error en deleteMultiple:', error);
        if (error.message?.includes('401')) {
          throw new Error('No autorizado. Por favor, inicia sesión nuevamente.');
        }
        throw error;
      }
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      setSelectedArticles([]);
      setSelectAll(false);
      toast({
        title: "Artículos eliminados",
        description: data.message || "Los artículos seleccionados han sido eliminados",
      });
    },
    onError: (error: any) => {
      console.error('Error completo:', error);
      const isAuthError = error.message?.includes('401') || error.message?.includes('No autorizado');
      
      toast({
        title: "Error al eliminar",
        description: isAuthError 
          ? "Tu sesión ha expirado. Por favor, inicia sesión nuevamente."
          : "No se pudieron eliminar los artículos seleccionados. Inténtalo de nuevo.",
        variant: "destructive",
      });
      
      if (isAuthError) {
        // Redirigir al login después de un pequeño delay
        setTimeout(() => {
          window.location.href = '/api/login';
        }, 2000);
      }
    },
  });

  const publishMultipleMutation = useMutation({
    mutationFn: async (articleIds: string[]) => {
      const response = await apiRequest('PATCH', '/api/admin/articles/bulk/publish', { articleIds });
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      setSelectedArticles([]);
      setSelectAll(false);
      toast({
        title: "Artículos publicados",
        description: data.message || "Los artículos seleccionados han sido publicados",
      });
    },
    onError: () => {
      toast({
        title: "Error al publicar",
        description: "No se pudieron publicar los artículos seleccionados. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleTogglePublished = (articleId: string) => {
    togglePublishedMutation.mutate(articleId);
  };

  const handleDeleteArticle = (articleId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este artículo? Esta acción no se puede deshacer.')) {
      deleteArticleMutation.mutate(articleId);
    }
  };

  const handleWebUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!webUrl.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingresa una URL válida",
        variant: "destructive",
      });
      return;
    }
    
    // Basic URL validation
    try {
      new URL(webUrl.trim());
    } catch {
      toast({
        title: "Error",
        description: "Por favor ingresa una URL válida (debe empezar con http:// o https://)",
        variant: "destructive",
      });
      return;
    }
    
    webUrlMutation.mutate(webUrl.trim());
  };

  const handleSelectArticle = (articleId: string, checked: boolean) => {
    if (checked) {
      setSelectedArticles(prev => [...prev, articleId]);
    } else {
      setSelectedArticles(prev => prev.filter(id => id !== articleId));
      setSelectAll(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedArticles(filteredArticles.map(article => article.id));
    } else {
      setSelectedArticles([]);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedArticles.length === 0) {
      toast({
        title: "Error",
        description: "Por favor selecciona al menos un artículo para eliminar",
        variant: "destructive",
      });
      return;
    }

    console.log('Intentando eliminar artículos:', selectedArticles);
    
    if (window.confirm(`¿Estás seguro de que quieres eliminar ${selectedArticles.length} artículo(s)? Esta acción no se puede deshacer.`)) {
      deleteMultipleMutation.mutate(selectedArticles);
    }
  };

  const handlePublishSelected = () => {
    if (selectedArticles.length === 0) {
      toast({
        title: "Error",
        description: "Por favor selecciona al menos un artículo para publicar",
        variant: "destructive",
      });
      return;
    }

    if (window.confirm(`¿Estás seguro de que quieres publicar ${selectedArticles.length} artículo(s)?`)) {
      publishMultipleMutation.mutate(selectedArticles);
    }
  };

  // Filter articles based on selected filter
  const filteredArticles = articles?.filter(article => {
    switch (selectedFilter) {
      case 'published':
        return article.published;
      case 'pending':
        return !article.published;
      case 'nuevos':
        // Artículos creados en las últimas 24 horas
        const now = new Date();
        const articleDate = new Date(article.createdAt!);
        const hoursDiff = (now.getTime() - articleDate.getTime()) / (1000 * 60 * 60);
        return hoursDiff <= 24;
      default:
        return true;
    }
  }) || [];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-magazine-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-white animate-spin" />
          </div>
          <p className="text-magazine-neutral">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-magazine-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-magazine-gray-900 mb-2">
            Acceso Restringido
          </h1>
          <p className="text-magazine-neutral mb-4">
            Necesitas estar autenticado para acceder al panel de administración.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="magazine-gradient text-white"
            data-testid="button-login"
          >
            Iniciar Sesión
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-magazine-gray-50">
      <Header />
      
      {/* Navigation Menu */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap gap-4">
            <Link href="/analytics">
              <Button variant="outline" className="flex items-center gap-2 hover:bg-blue-50 hover:border-blue-300">
                <BarChart3 className="h-4 w-4" />
                Analytics Dashboard
              </Button>
            </Link>
            <Link href="/tags">
              <Button variant="outline" className="flex items-center gap-2 hover:bg-green-50 hover:border-green-300">
                <Tag className="h-4 w-4" />
                Sistema de Etiquetas
              </Button>
            </Link>
            <Link href="/monitoring">
              <Button variant="outline" className="flex items-center gap-2 hover:bg-orange-50 hover:border-orange-300">
                <Monitor className="h-4 w-4" />
                Monitoreo del Sistema
              </Button>
            </Link>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
            Panel de <span className="magazine-gradient-text">Administración</span>
          </h1>
          <p className="text-lg text-magazine-neutral">
            Gestiona la publicación de artículos del sitio
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-16 bg-gray-200 rounded-lg animate-pulse"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-full"></div>
                  </div>
                  <div className="w-20 h-8 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        ) : articles && articles.length > 0 ? (
          <div className="space-y-6">
            {/* Información sobre métodos de extracción de noticias */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <Plus className="w-5 h-5" />
                  🚀 Nuevo: Sistema Comprensivo de RSS + GPT
                </CardTitle>
                <CardDescription className="text-blue-600">
                  Tres métodos especializados para obtener noticias de alta calidad sobre mujeres en la industria
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-blue-700">🌐 RSS Comprensivo (Nuevo)</h4>
                    <ul className="space-y-1 text-blue-600">
                      <li>• 27 feeds especializados en 6 categorías</li>
                      <li>• WHO, PAHO, Gobierno México, ONU Mujeres</li>
                      <li>• FiercePharma, Roche, Sanofi, Nature</li>
                      <li>• Instituciones + Industria + Ciencia</li>
                      <li>• Procesamiento inteligente por categorías</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-purple-700">✨ Búsqueda GPT</h4>
                    <ul className="space-y-1 text-purple-600">
                      <li>• Busca noticias sobre mujeres líderes</li>
                      <li>• Enfoque en México y Latinoamérica</li>
                      <li>• Verifica credibilidad de fuentes</li>
                      <li>• Traduce contenido inglés a español</li>
                      <li>• Encuentra ~15 noticias relevantes</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700">📡 RSS Legacy</h4>
                    <ul className="space-y-1 text-gray-600">
                      <li>• Feed tradicional único</li>
                      <li>• Contenido general de salud</li>
                      <li>• Fuentes mexicanas establecidas</li>
                      <li>• Procesamiento automático básico</li>
                      <li>• Para respaldo y comparación</li>
                    </ul>
                  </div>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg text-sm text-blue-700">
                  <strong>Recomendación:</strong> Usa "RSS Comprensivo" para obtener una amplia cobertura de fuentes institucionales y de industria. Complementa con "Búsqueda GPT" para encontrar noticias específicas sobre liderazgo femenino ejecutivo.
                </div>
              </CardContent>
            </Card>

            {/* Formulario extracción de URL Web */}
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Extraer Contenido de URL
                </CardTitle>
                <CardDescription>
                  Ingresa la URL de cualquier página web para extraer automáticamente su contenido y convertirlo en un artículo borrador
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWebUrlSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="web-url">URL de la página web</Label>
                    <Input
                      id="web-url"
                      type="url"
                      placeholder="https://ejemplo.com/articulo"
                      value={webUrl}
                      onChange={(e) => setWebUrl(e.target.value)}
                      className="w-full"
                      data-testid="input-web-url"
                    />
                    <p className="text-sm text-muted-foreground">
                      Ejemplo: https://www.eluniversal.com.mx/noticias/articulo-de-ejemplo
                    </p>
                  </div>
                  <Button
                    type="submit"
                    disabled={webUrlMutation.isPending || !webUrl.trim()}
                    className="magazine-gradient text-white"
                    data-testid="button-extract-web-url"
                  >
                    {webUrlMutation.isPending ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Extrayendo contenido...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Extraer Artículo
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Sistema de Diagnóstico para Production Debugging */}
            <Card className="bg-red-50 border-red-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  🔧 Sistema de Diagnóstico - Production Debug
                </CardTitle>
                <CardDescription className="text-red-600">
                  Herramientas para diagnosticar problemas en el deployment de producción
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <DiagnosticButton
                    title="Diagnóstico Completo"
                    description="Verifica conectividad, APIs y base de datos"
                    endpoint="/api/debug/system-check"
                    method="GET"
                    color="blue"
                  />
                  <DiagnosticButton
                    title="Test GPT Search"
                    description="Prueba específica del sistema GPT"
                    endpoint="/api/debug/test-gpt-search"
                    method="POST"
                    color="purple"
                    requiresAuth
                  />
                  <DiagnosticButton
                    title="Test Performance"
                    description="Compara rendimiento vs producción"
                    endpoint="/api/debug/performance-comparison"
                    method="POST"
                    color="green"
                    requiresAuth
                  />
                </div>
                <div className="bg-yellow-100 p-3 rounded-lg text-sm text-yellow-700">
                  <strong>📋 Diagnóstico del Problema de Producción:</strong>
                  <div className="mt-2 space-y-1">
                    <div><strong>Problema identificado:</strong> Menor cantidad de artículos en producción (desarrollo: 193, producción: mucho menos)</div>
                    <div><strong>1. Test Performance:</strong> Ejecuta "Test Performance" aqui para medir RSS y GPT</div>
                    <div><strong>2. En producción:</strong> Ejecuta <code className="bg-yellow-200 px-1 rounded">/api/debug/performance-comparison</code></div>
                    <div><strong>3. Compara tiempos:</strong> RSS y GPT pueden tener timeouts en producción</div>
                    <div><strong>4. Posibles causas:</strong> Timeouts más cortos, rate limiting, menos memoria/CPU</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              {/* Filtros de estadísticas (botones) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
                <Button
                  onClick={() => setSelectedFilter('all')}
                  variant={selectedFilter === 'all' ? 'default' : 'outline'}
                  className={`p-4 h-auto text-center flex flex-col rounded-xl shadow-sm transition-all ${
                    selectedFilter === 'all' 
                      ? 'bg-magazine-gray-900 text-white hover:bg-magazine-gray-800' 
                      : 'bg-white hover:bg-gray-50'
                  }`}
                  data-testid="filter-all"
                >
                  <div className={`text-2xl font-bold ${
                    selectedFilter === 'all' ? 'text-white' : 'text-magazine-gray-900'
                  }`}>
                    {articles.length}
                  </div>
                  <div className={`text-sm ${
                    selectedFilter === 'all' ? 'text-gray-200' : 'text-magazine-neutral'
                  }`}>
                    Total Artículos
                  </div>
                </Button>
                
                <Button
                  onClick={() => setSelectedFilter('published')}
                  variant={selectedFilter === 'published' ? 'default' : 'outline'}
                  className={`p-4 h-auto text-center flex flex-col rounded-xl shadow-sm transition-all ${
                    selectedFilter === 'published' 
                      ? 'bg-green-600 text-white hover:bg-green-700' 
                      : 'bg-green-50 hover:bg-green-100'
                  }`}
                  data-testid="filter-published"
                >
                  <div className={`text-2xl font-bold ${
                    selectedFilter === 'published' ? 'text-white' : 'text-green-600'
                  }`}>
                    {articles.filter(a => a.published).length}
                  </div>
                  <div className={`text-sm ${
                    selectedFilter === 'published' ? 'text-green-100' : 'text-green-700'
                  }`}>
                    Publicados
                  </div>
                </Button>
                
                <Button
                  onClick={() => setSelectedFilter('pending')}
                  variant={selectedFilter === 'pending' ? 'default' : 'outline'}
                  className={`p-4 h-auto text-center flex flex-col rounded-xl shadow-sm transition-all ${
                    selectedFilter === 'pending' 
                      ? 'bg-orange-600 text-white hover:bg-orange-700' 
                      : 'bg-orange-50 hover:bg-orange-100'
                  }`}
                  data-testid="filter-pending"
                >
                  <div className={`text-2xl font-bold ${
                    selectedFilter === 'pending' ? 'text-white' : 'text-orange-600'
                  }`}>
                    {articles.filter(a => !a.published).length}
                  </div>
                  <div className={`text-sm ${
                    selectedFilter === 'pending' ? 'text-orange-100' : 'text-orange-700'
                  }`}>
                    Pendientes
                  </div>
                </Button>
                
                <Button
                  onClick={() => setSelectedFilter('nuevos')}
                  variant={selectedFilter === 'nuevos' ? 'default' : 'outline'}
                  className={`p-4 h-auto text-center flex flex-col rounded-xl shadow-sm transition-all ${
                    selectedFilter === 'nuevos' 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-blue-50 hover:bg-blue-100'
                  }`}
                  data-testid="filter-nuevos"
                >
                  <div className={`text-2xl font-bold ${
                    selectedFilter === 'nuevos' ? 'text-white' : 'text-blue-600'
                  }`}>
                    {articles.filter(a => {
                      const now = new Date();
                      const articleDate = new Date(a.createdAt!);
                      const hoursDiff = (now.getTime() - articleDate.getTime()) / (1000 * 60 * 60);
                      return hoursDiff <= 24;
                    }).length}
                  </div>
                  <div className={`text-sm ${
                    selectedFilter === 'nuevos' ? 'text-blue-100' : 'text-blue-700'
                  }`}>
                    Nuevos (24h)
                  </div>
                </Button>
              </div>
              
              {/* Botones de búsqueda de noticias */}
              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  onClick={() => updateNewsMutation.mutate()}
                  disabled={updateNewsMutation.isPending}
                  className="magazine-gradient text-white px-6 py-3 h-auto flex flex-col items-center gap-2 min-w-[140px]"
                  data-testid="button-update-news"
                >
                  {updateNewsMutation.isPending ? (
                    <>
                      <Clock className="w-5 h-5 animate-spin" />
                      <span className="text-xs">Actualizando...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5" />
                      <span className="text-xs font-medium">RSS Legacy</span>
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => comprehensiveRssMutation.mutate()}
                  disabled={comprehensiveRssMutation.isPending}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 h-auto flex flex-col items-center gap-2 min-w-[140px]"
                  data-testid="button-comprehensive-rss"
                >
                  {comprehensiveRssMutation.isPending ? (
                    <>
                      <Clock className="w-5 h-5 animate-spin" />
                      <span className="text-xs">Extrayendo...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5" />
                      <span className="text-xs font-medium">RSS Comprensivo</span>
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={() => gptSearchMutation.mutate()}
                  disabled={gptSearchMutation.isPending}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 h-auto flex flex-col items-center gap-2 min-w-[140px]"
                  data-testid="button-gpt-search"
                >
                  {gptSearchMutation.isPending ? (
                    <>
                      <Clock className="w-5 h-5 animate-spin" />
                      <span className="text-xs">Buscando...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span className="text-xs font-medium">Búsqueda GPT</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Indicador de filtro activo */}
            {selectedFilter !== 'all' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700">
                    Mostrando {filteredArticles.length} artículos {selectedFilter === 'published' ? 'publicados' : selectedFilter === 'pending' ? 'pendientes' : 'nuevos (últimas 24 horas)'}
                  </span>
                  <Button
                    onClick={() => setSelectedFilter('all')}
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Mostrar todos
                  </Button>
                </div>
              </div>
            )}

            {/* Controles de selección múltiple */}
            {filteredArticles.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="select-all"
                      checked={selectAll}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                      data-testid="checkbox-select-all"
                    />
                    <label htmlFor="select-all" className="text-sm font-medium text-gray-700">
                      Seleccionar todos ({filteredArticles.length})
                    </label>
                    {selectedArticles.length > 0 && (
                      <span className="text-sm text-gray-500">
                        {selectedArticles.length} seleccionado(s)
                      </span>
                    )}
                  </div>
                  
                  {selectedArticles.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={handlePublishSelected}
                        disabled={publishMultipleMutation.isPending}
                        variant="default"
                        size="sm"
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white"
                        data-testid="button-publish-selected"
                      >
                        {publishMultipleMutation.isPending ? (
                          <>
                            <Clock className="w-4 h-4 animate-spin" />
                            Publicando...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            Publicar seleccionados ({selectedArticles.length})
                          </>
                        )}
                      </Button>
                      
                      <Button
                        onClick={handleDeleteSelected}
                        disabled={deleteMultipleMutation.isPending}
                        variant="destructive"
                        size="sm"
                        className="flex items-center gap-2"
                        data-testid="button-delete-selected"
                      >
                        {deleteMultipleMutation.isPending ? (
                          <>
                            <Clock className="w-4 h-4 animate-spin" />
                            Eliminando...
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4" />
                            Eliminar seleccionados ({selectedArticles.length})
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {filteredArticles.map((article) => (
              <div 
                key={article.id} 
                className={`bg-white rounded-2xl shadow-lg p-6 border-l-4 transition-all duration-300 ${
                  article.published 
                    ? 'border-green-500 bg-green-50/30' 
                    : 'border-orange-500 bg-orange-50/30'
                } ${selectedArticles.includes(article.id) ? 'ring-2 ring-primary ring-opacity-50' : ''}`}
              >
                <div className="flex items-start gap-6">
                  {/* Checkbox de selección */}
                  <div className="flex-shrink-0 pt-2">
                    <input
                      type="checkbox"
                      checked={selectedArticles.includes(article.id)}
                      onChange={(e) => handleSelectArticle(article.id, e.target.checked)}
                      className="w-4 h-4 text-primary focus:ring-primary border-gray-300 rounded"
                      data-testid={`checkbox-article-${article.id}`}
                    />
                  </div>
                  
                  {/* Imagen del artículo */}
                  <div className="flex-shrink-0">
                    <ArticleImage 
                      src={article.imageUrl} 
                      alt={article.title}
                      className="w-32 h-20 object-cover rounded-lg"
                    />
                  </div>
                  
                  {/* Contenido del artículo */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium">
                          {article.category}
                        </span>
                        <span className="text-xs text-magazine-neutral">
                          {new Date(article.createdAt!).toLocaleDateString('es-ES')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          article.published 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {article.published ? 'Publicado' : 'Borrador'}
                        </span>
                        {article.pinnedPosition === 4 && (
                          <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                            <Pin className="w-3 h-3" />
                            Pineado #4
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-heading font-semibold text-magazine-gray-900 mb-2 line-clamp-2">
                      {article.title}
                    </h3>
                    
                    <p className="text-sm text-magazine-neutral mb-3 line-clamp-2">
                      {cleanMarkdownText(article.summary)}
                    </p>
                    
                    <div className="flex items-center gap-6 text-xs text-magazine-neutral">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {article.views || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {article.likes || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-3 h-3 magazine-gradient rounded-full flex items-center justify-center">
                          <span className="text-white text-[8px]">
                            {article.mediaName?.charAt(0) || 'E'}
                          </span>
                        </span>
                        {article.mediaName || 'Editor'}
                      </span>
                      {article.sourceUrl && (
                        <a 
                          href={article.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Fuente
                        </a>
                      )}
                    </div>
                  </div>
                  
                  {/* Controles de publicación */}
                  <div className="flex-shrink-0 flex flex-col gap-2">
                    <Button
                      onClick={() => handleTogglePublished(article.id)}
                      disabled={togglePublishedMutation.isPending}
                      className={`${
                        article.published 
                          ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                          : 'bg-green-500 hover:bg-green-600 text-white'
                      } px-4 py-2 text-sm transition-colors`}
                      data-testid={`button-toggle-${article.id}`}
                    >
                      {togglePublishedMutation.isPending ? (
                        <Clock className="w-4 h-4 animate-spin" />
                      ) : article.published ? (
                        <>
                          <X className="w-4 h-4 mr-1" />
                          Despublicar
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Publicar
                        </>
                      )}
                    </Button>

                    {/* Botón de Pin - Solo para artículos publicados */}
                    {article.published && (
                      <Button
                        onClick={() => article.pinnedPosition === 4 
                          ? unpinArticleMutation.mutate(article.id)
                          : pinArticleMutation.mutate(article.id)
                        }
                        disabled={pinArticleMutation.isPending || unpinArticleMutation.isPending}
                        className={`${
                          article.pinnedPosition === 4
                            ? 'bg-yellow-500 hover:bg-yellow-600 text-white' 
                            : 'bg-gray-500 hover:bg-gray-600 text-white'
                        } px-4 py-2 text-sm transition-colors`}
                        data-testid={`button-pin-${article.id}`}
                      >
                        {(pinArticleMutation.isPending || unpinArticleMutation.isPending) ? (
                          <Clock className="w-4 h-4 animate-spin" />
                        ) : article.pinnedPosition === 4 ? (
                          <>
                            <PinOff className="w-4 h-4 mr-1" />
                            Quitar Pin
                          </>
                        ) : (
                          <>
                            <Pin className="w-4 h-4 mr-1" />
                            Pin 4ta pos
                          </>
                        )}
                      </Button>
                    )}
                    
                    <Button
                      onClick={() => window.location.href = `/article/${article.id}`}
                      variant="outline"
                      className="px-4 py-2 text-sm"
                      data-testid={`button-preview-${article.id}`}
                    >
                      Ver
                    </Button>
                    
                    <Button
                      onClick={() => handleDeleteArticle(article.id)}
                      disabled={deleteArticleMutation.isPending}
                      variant="destructive"
                      className="px-4 py-2 text-sm"
                      data-testid={`button-delete-${article.id}`}
                    >
                      {deleteArticleMutation.isPending ? (
                        <Clock className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 mr-1" />
                          Eliminar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
              <RefreshCw className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-heading font-semibold text-magazine-gray-900 mb-2">
              No hay artículos disponibles
            </h3>
            <p className="text-magazine-neutral mb-6">
              Haz clic en "Extraer Noticias" para obtener las últimas noticias del RSS feed.
            </p>
            <Button
              onClick={() => updateNewsMutation.mutate()}
              disabled={updateNewsMutation.isPending}
              className="magazine-gradient text-white px-6 py-3"
              data-testid="button-extract-initial-news"
            >
              {updateNewsMutation.isPending ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Extrayendo Noticias...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Extraer Noticias
                </>
              )}
            </Button>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  );
}