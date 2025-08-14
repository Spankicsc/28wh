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
      
      {/* Hero Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-5xl font-heading font-bold text-magazine-gray-900 mb-6 leading-tight">
                Tu revista digital{" "}
                <span className="magazine-gradient-text">femenina</span>
              </h1>
              <p className="text-xl text-magazine-neutral mb-8 leading-relaxed">
                Descubre las últimas tendencias, noticias de actualidad y contenido exclusivo para la mujer moderna.
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                  #MujerEmpoderada
                </span>
                <span className="bg-secondary/10 text-secondary px-4 py-2 rounded-full text-sm font-medium">
                  #Tendencias2024
                </span>
                <span className="bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium">
                  #Lifestyle
                </span>
              </div>
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="magazine-gradient text-white px-8 py-3 text-lg font-medium hover:shadow-lg transition-all"
                data-testid="button-login-hero"
              >
                Únete a 28WH News
              </Button>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                alt="Mujer moderna leyendo noticias digitales" 
                className="rounded-2xl shadow-2xl w-full h-auto"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 magazine-gradient rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-magazine-gray-900">+50 artículos</p>
                    <p className="text-sm text-magazine-neutral">Actualizados diariamente</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
