import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import CommercialBanner from "@/components/ui/commercial-banner";
import CategoryNav from "@/components/ui/category-nav";
import ArticleCard from "@/components/ui/article-card";
import Newsletter from "@/components/ui/newsletter";
import { Article } from "@shared/schema";

export default function CategoryPage() {
  const [match, params] = useRoute("/categoria/:category");
  const category = params?.category;

  const { data: articles, isLoading } = useQuery<Article[]>({
    queryKey: [`/api/articles/category/${category}`],
    enabled: !!category,
  });

  if (!match || !category) {
    return <div>Categoría no encontrada</div>;
  }

  return (
    <div className="min-h-screen bg-magazine-gray-50">
      <Header />
      <CommercialBanner />
      <CategoryNav />
      
      {/* Page Header */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
              Categoría: <span className="magazine-gradient-text">{category}</span>
            </h1>
            <p className="text-xl text-magazine-neutral">
              {isLoading ? "Cargando..." : `${articles?.length || 0} artículos encontrados`}
            </p>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="pb-16">
        <div className="container mx-auto px-4">
          {isLoading ? (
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
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-magazine-gray-100 flex items-center justify-center">
                  <svg className="w-12 h-12 text-magazine-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-heading font-semibold text-magazine-gray-900 mb-2">
                  No hay artículos en esta categoría
                </h3>
                <p className="text-magazine-neutral">
                  Pronto agregaremos más contenido sobre {category}.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
}