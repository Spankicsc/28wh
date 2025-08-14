import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import CommercialBanner from "@/components/ui/commercial-banner";
import Newsletter from "@/components/ui/newsletter";
import ArticleCard from "@/components/ui/article-card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Article } from "@shared/schema";

export default function Landing() {
  // Show landing page without authentication checks for now
  const { data: articles, isLoading: articlesLoading } = useQuery<Article[]>({
    queryKey: ["/api/articles"],
  });

  return (
    <div className="min-h-screen bg-magazine-gray-50">
      <Header />
      <CommercialBanner />
      
      {/* Featured Article Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {articlesLoading ? (
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="h-8 bg-gray-200 rounded animate-pulse mb-4 w-32"></div>
                <div className="h-12 bg-gray-200 rounded animate-pulse mb-6"></div>
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="h-6 bg-gray-200 rounded animate-pulse mb-8"></div>
                <div className="h-12 bg-gray-200 rounded animate-pulse w-48"></div>
              </div>
              <div className="w-full h-96 bg-gray-200 rounded-2xl animate-pulse"></div>
            </div>
          ) : articles && articles.length > 0 ? (
            <div className="max-w-4xl mx-auto">
              {/* Header with category and source */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                    {articles[0].category}
                  </span>
                  <span className="text-magazine-neutral text-sm">
                    {articles[0].mediaName || 'Editor'}
                  </span>
                </div>
                <div className="text-sm text-magazine-neutral">
                  {articles[0].createdAt ? new Date(articles[0].createdAt).toLocaleDateString('es-ES', { 
                    day: 'numeric', 
                    month: 'long',
                    year: 'numeric'
                  }) : 'Hoy'}
                </div>
              </div>

              {/* Main title */}
              <h1 className="text-4xl lg:text-6xl font-heading font-bold text-magazine-gray-900 mb-6 leading-tight text-center">
                {articles[0].title}
              </h1>

              {/* Summary */}
              <p className="text-xl text-magazine-neutral mb-8 leading-relaxed text-center max-w-3xl mx-auto">
                {articles[0].summary}
              </p>

              {/* Featured image */}
              <div className="relative mb-8">
                <img 
                  src={articles[0].imageUrl} 
                  alt={articles[0].title}
                  className="rounded-2xl shadow-2xl w-full h-auto"
                />
                {articles[0].sourceUrl && (
                  <a 
                    href={articles[0].sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-lg hover:bg-white transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-magazine-neutral" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"/>
                      </svg>
                      <span className="text-xs text-magazine-neutral">Fuente original</span>
                    </div>
                  </a>
                )}
              </div>

              {/* Article content */}
              <div className="prose prose-lg max-w-none mb-8">
                <p className="text-lg text-magazine-gray-700 leading-relaxed first-letter:text-7xl first-letter:font-bold first-letter:text-primary first-letter:mr-3 first-letter:float-left first-letter:leading-none first-letter:mt-2">
                  {articles[0].content}
                </p>
              </div>

              {/* Stats and action */}
              <div className="flex items-center justify-between pt-8 border-t border-gray-200">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-magazine-neutral" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                    </svg>
                    <span className="text-sm text-magazine-neutral">{articles[0].views} vistas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                    <span className="text-sm text-magazine-neutral">{articles[0].likes} me gusta</span>
                  </div>
                </div>
                <Button 
                  onClick={() => window.location.href = `/articles/${articles[0].id}`}
                  className="magazine-gradient text-white px-6 py-2 text-sm font-medium hover:shadow-lg transition-all"
                  data-testid="button-read-featured"
                >
                  Ver artículo completo
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-heading font-semibold text-magazine-gray-900 mb-4">
                Cargando noticia principal
              </h3>
              <p className="text-magazine-neutral mb-8">
                Preparando el contenido más reciente para ti.
              </p>
            </div>
          )}
        </div>
      </section>



      {/* Articles Preview Section */}
      <section className="py-16 bg-magazine-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
              Últimas Noticias de <span className="magazine-gradient-text">Salud Femenina</span>
            </h2>
            <p className="text-xl text-magazine-neutral">
              Noticias reales de la industria de la salud con fuentes verificadas
            </p>
          </div>
          
          {articlesLoading ? (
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
          ) : articles && articles.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {articles.slice(0, 6).map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
              <div className="text-center mt-12">
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  className="magazine-gradient text-white px-8 py-3 text-lg font-medium hover:shadow-lg transition-all"
                  data-testid="button-login-articles"
                >
                  Ver todos los artículos
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-heading font-semibold text-magazine-gray-900 mb-4">
                Próximamente nuevos artículos
              </h3>
              <p className="text-magazine-neutral mb-8">
                Estamos preparando contenido increíble para ti.
              </p>
            </div>
          )}
        </div>
      </section>

      <Newsletter />
      
      {/* Features Section - Moved above footer */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
              ¿Por qué elegir 28WH News?
            </h2>
            <p className="text-xl text-magazine-neutral">
              La plataforma de noticias diseñada especialmente para ti
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">Contenido Exclusivo</h3>
              <p className="text-magazine-neutral">
                Accede a artículos premium y contenido curado especialmente para nuestras lectoras.
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">Actualización Diaria</h3>
              <p className="text-magazine-neutral">
                Mantente al día con las últimas tendencias y noticias que realmente importan.
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 magazine-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zm4 18v-6h2.5l-2.54-7.63A2.996 2.996 0 0 0 17.06 7H16.94c-1.32 0-2.47.82-2.94 2.06L11.5 16H14v6h6z"/>
                </svg>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">Comunidad Femenina</h3>
              <p className="text-magazine-neutral">
                Únete a una comunidad de mujeres empoderadas y comparte experiencias únicas.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}
