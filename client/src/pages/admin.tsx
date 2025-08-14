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
import { Eye, Heart, ExternalLink, Check, X, Clock, RefreshCw, Trash2, Plus } from "lucide-react";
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

export default function Admin() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [customRssUrl, setCustomRssUrl] = useState("");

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

  const customRssMutation = useMutation({
    mutationFn: async (rssUrl: string) => {
      const response = await apiRequest('POST', '/api/extract-custom-rss', {
        body: JSON.stringify({ rssUrl }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/articles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      setCustomRssUrl("");
      toast({
        title: "¡RSS personalizado procesado!",
        description: data.message || "Se han extraído las noticias del RSS personalizado",
      });
    },
    onError: (error) => {
      console.error('Error procesando RSS personalizado:', error);
      toast({
        title: "Error",
        description: "No se pudo procesar el RSS personalizado. Verifica la URL y el formato.",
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

  const handleCustomRssSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRssUrl.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingresa una URL de RSS válida",
        variant: "destructive",
      });
      return;
    }
    customRssMutation.mutate(customRssUrl.trim());
  };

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
            {/* Formulario RSS Personalizado */}
            <Card className="bg-white shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  RSS Personalizado
                </CardTitle>
                <CardDescription>
                  Ingresa una URL de RSS en formato JSON para extraer noticias personalizadas como borradores
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCustomRssSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="custom-rss">URL del RSS (formato JSON)</Label>
                    <Input
                      id="custom-rss"
                      type="url"
                      placeholder="https://ejemplo.com/rss.json"
                      value={customRssUrl}
                      onChange={(e) => setCustomRssUrl(e.target.value)}
                      className="w-full"
                      data-testid="input-custom-rss"
                    />
                    <p className="text-sm text-muted-foreground">
                      Ejemplo: https://rss.app/feeds/v1.1/_LnEf3dnl0Lsp33YH.json
                    </p>
                  </div>
                  <Button
                    type="submit"
                    disabled={customRssMutation.isPending || !customRssUrl.trim()}
                    className="magazine-gradient text-white"
                    data-testid="button-extract-custom-rss"
                  >
                    {customRssMutation.isPending ? (
                      <>
                        <Clock className="w-4 h-4 mr-2 animate-spin" />
                        Procesando RSS...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Extraer Noticias
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              {/* Estadísticas */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
                <div className="bg-white rounded-xl shadow-sm p-4 text-center">
                  <div className="text-2xl font-bold text-magazine-gray-900">
                    {articles.length}
                  </div>
                  <div className="text-sm text-magazine-neutral">Total Artículos</div>
                </div>
                <div className="bg-green-50 rounded-xl shadow-sm p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {articles.filter(a => a.published).length}
                  </div>
                  <div className="text-sm text-green-700">Publicados</div>
                </div>
                <div className="bg-orange-50 rounded-xl shadow-sm p-4 text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {articles.filter(a => !a.published).length}
                  </div>
                  <div className="text-sm text-orange-700">Pendientes</div>
                </div>
              </div>
              
              {/* Botón de actualizar noticias */}
              <div className="flex items-center">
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
                      <span className="text-xs font-medium">Actualizar Noticias</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {articles.map((article) => (
              <div 
                key={article.id} 
                className={`bg-white rounded-2xl shadow-lg p-6 border-l-4 transition-all duration-300 ${
                  article.published 
                    ? 'border-green-500 bg-green-50/30' 
                    : 'border-orange-500 bg-orange-50/30'
                }`}
              >
                <div className="flex items-start gap-6">
                  {/* Imagen del artículo */}
                  <div className="flex-shrink-0">
                    <img 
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