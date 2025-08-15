import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Article } from "@shared/schema";
import { ArrowLeft, Eye, Heart, ImageIcon } from "lucide-react";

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

// Función para limpiar contenido manteniendo saltos de línea
function cleanMarkdownContent(text: string): string {
  return text
    .replace(/!\[.*?\]\(.*?\)/g, '') // Remover imágenes markdown ![alt](url)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convertir enlaces [text](url) a solo text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Convertir negritas a HTML
    .replace(/\*(.*?)\*/g, '<em>$1</em>') // Convertir cursivas a HTML
    .replace(/#{1,6}\s+/g, '') // Remover headers # ## ###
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

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: article, isLoading } = useQuery<Article>({
    queryKey: ["/api/articles", id],
    enabled: !!id,
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/articles/${id}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles", id] });
      toast({
        title: "¡Gracias!",
        description: "Tu like ha sido registrado",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo registrar tu like",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-magazine-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="h-8 bg-gray-200 rounded animate-pulse mb-8"></div>
            <div className="h-64 bg-gray-200 rounded-2xl animate-pulse mb-8"></div>
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-magazine-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
              Artículo no encontrado
            </h1>
            <p className="text-magazine-neutral mb-8">
              El artículo que buscas no existe o ha sido eliminado.
            </p>
            <Button 
              onClick={() => window.location.href = "/"}
              className="magazine-gradient text-white"
              data-testid="button-back-home"
            >
              Volver al inicio
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-magazine-gray-50">
      <Header />
      
      <article className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={() => window.history.back()}
            className="mb-8 text-magazine-neutral hover:text-primary"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                {article.category}
              </span>
              <span className="text-sm text-magazine-neutral">
                {new Date(article.createdAt!).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-heading font-bold text-magazine-gray-900 mb-6 leading-tight">
              {article.title}
            </h1>
            
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 magazine-gradient rounded-full flex items-center justify-center">
                  <span className="text-white font-medium">
                    {article.authorId.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-magazine-gray-900">Editor</p>
                  <p className="text-sm text-magazine-neutral">28WH News</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 text-magazine-neutral">
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">{article.views || 0}</span>
                </div>
                <button 
                  onClick={() => likeMutation.mutate()}
                  disabled={likeMutation.isPending}
                  className="flex items-center space-x-2 hover:text-primary transition-colors"
                  data-testid="button-like-article"
                >
                  <Heart className={`w-4 h-4 ${likeMutation.isPending ? 'animate-pulse' : ''}`} />
                  <span className="text-sm">{article.likes || 0}</span>
                </button>
              </div>
            </div>
          </header>

          {/* Featured Image */}
          <div className="mb-8">
            <ArticleImage 
              src={article.imageUrl} 
              alt={article.title}
              className="w-full h-64 lg:h-96 object-cover rounded-2xl shadow-lg"
            />
          </div>

          {/* Article Summary */}
          <div className="bg-primary/5 rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-heading font-semibold text-magazine-gray-900 mb-3">
              Resumen del artículo
            </h2>
            <p className="text-magazine-neutral leading-relaxed text-lg">
              {cleanMarkdownText(article.summary)}
            </p>
          </div>

          {/* Article Content */}
          <div className="prose prose-lg max-w-none">
            <div 
              className="text-magazine-gray-900 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: cleanMarkdownContent(article.content).replace(/\n/g, '<br>') }}
            />
          </div>

          {/* Source Link */}
          {article.sourceUrl && (
            <div className="mt-8 p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl border border-primary/10">
              <p className="text-sm text-magazine-neutral mb-2">
                <strong>Fuente original:</strong>
              </p>
              <a 
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors font-medium text-sm underline decoration-primary/30 hover:decoration-primary/60"
                data-testid="link-source"
              >
                {article.sourceUrl}
              </a>
            </div>
          )}

          {/* Article Actions */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => likeMutation.mutate()}
                  disabled={likeMutation.isPending}
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-white"
                  data-testid="button-like-bottom"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Me gusta ({article.likes || 0})
                </Button>
                <div className="flex items-center space-x-2 text-magazine-neutral">
                  <Eye className="w-4 h-4" />
                  <span>{article.views || 0} visualizaciones</span>
                </div>
              </div>
              
              <Button 
                onClick={() => window.location.href = "/"}
                className="magazine-gradient text-white"
                data-testid="button-more-articles"
              >
                Ver más artículos
              </Button>
            </div>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
