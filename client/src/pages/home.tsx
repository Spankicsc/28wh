import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import CommercialBanner from "@/components/ui/commercial-banner";
import ArticleCard from "@/components/ui/article-card";
import Newsletter from "@/components/ui/newsletter";
import NewsExtractor from "@/components/ui/news-extractor";
import { Article } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: articles, isLoading: articlesLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
    enabled: isAuthenticated,
  });

  if (isLoading || articlesLoading) {
    return (
      <div className="min-h-screen bg-magazine-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="w-full h-48 bg-gray-200 animate-pulse"></div>
                <div className="p-6">
                  <div className="h-4 bg-gray-200 rounded animate-pulse mb-3"></div>
                  <div className="h-6 bg-gray-200 rounded animate-pulse mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const featuredArticle = articles?.[0];
  const regularArticles = articles?.slice(1) || [];

  return (
    <div className="min-h-screen bg-magazine-gray-50">
      <Header />
      <CommercialBanner />
      
      {/* Hero Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
              Últimas <span className="magazine-gradient-text">Noticias</span>
            </h1>
            <p className="text-xl text-magazine-neutral">
              Mantente al día con las tendencias más importantes
            </p>
          </div>

          {/* Featured Article */}
          {featuredArticle && (
            <div className="mb-16">
              <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-3xl p-8">
                <div className="grid lg:grid-cols-2 gap-8 items-center">
                  <div>
                    <img 
                      src={featuredArticle.imageUrl} 
                      alt={featuredArticle.title}
                      className="rounded-2xl shadow-lg w-full h-auto"
                    />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-4">
                      <span className="bg-primary text-white px-3 py-1 rounded-full text-xs font-medium uppercase">
                        Destacado
                      </span>
                      <span className="text-sm text-magazine-neutral">
                        {new Date(featuredArticle.createdAt!).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                    <h2 className="text-3xl font-heading font-bold text-magazine-gray-900 mb-4 leading-tight">
                      {featuredArticle.title}
                    </h2>
                    <p className="text-magazine-neutral mb-6 leading-relaxed">
                      {featuredArticle.summary}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {featuredArticle.authorId.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-magazine-gray-900">Editor</p>
                          <p className="text-sm text-magazine-neutral">{featuredArticle.category}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => window.location.href = `/article/${featuredArticle.id}`}
                        className="magazine-gradient text-white px-6 py-2 rounded-full font-medium hover:shadow-lg transition-all"
                        data-testid="button-read-featured"
                      >
                        Leer más
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* News Extractor */}
          <div className="mb-16">
            <NewsExtractor />
          </div>

          {/* Articles Grid */}
          {regularArticles.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {regularArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}

          {articles?.length === 0 && (
            <div className="text-center py-16">
              <div className="w-24 h-24 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-heading font-bold text-magazine-gray-900 mb-2">
                No hay artículos disponibles
              </h3>
              <p className="text-magazine-neutral">
                Pronto tendremos contenido increíble para ti.
              </p>
            </div>
          )}
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
}
