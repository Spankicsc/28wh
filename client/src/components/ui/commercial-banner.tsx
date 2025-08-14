import { Card } from "@/components/ui/card";

export default function CommercialBanner() {
  return (
    <section className="bg-gradient-to-r from-pink-100 to-purple-100 py-8">
      <div className="container mx-auto px-4">
        <Card className="rounded-2xl shadow-lg p-8 text-center border-0">
          <div className="flex items-center justify-center h-32 bg-gradient-to-r from-accent/20 to-secondary/20 rounded-xl mb-4">
            <div className="text-center">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1zM10 6a2 2 0 0 1 4 0v1h-4V6zm6 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v11z"/>
              </svg>
              <p className="text-magazine-neutral font-medium" data-testid="text-banner-title">
                Espacio Publicitario
              </p>
              <p className="text-sm text-magazine-neutral/70" data-testid="text-banner-subtitle">
                Banner comercial 728x90
              </p>
            </div>
          </div>
          <p className="text-sm text-magazine-neutral/80">
            Este espacio está disponible para anunciantes. 
            <a href="/#" className="text-primary hover:underline ml-1">
              Más información
            </a>
          </p>
        </Card>
      </div>
    </section>
  );
}
