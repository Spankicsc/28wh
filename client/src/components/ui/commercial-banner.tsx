import { Card } from "@/components/ui/card";
import bannerGif from "@assets/ban_1_1755199780417.gif";

export default function CommercialBanner() {
  return (
    <section className="bg-gradient-to-r from-pink-100 to-purple-100 py-8">
      <div className="container mx-auto px-4">
        <Card className="rounded-2xl shadow-lg p-4 text-center border-0">
          <div className="flex items-center justify-center rounded-xl overflow-hidden">
            <img 
              src={bannerGif} 
              alt="Women's Health Awards - Inscribe tus obras antes del 2 de octubre" 
              className="w-full max-w-4xl h-auto rounded-xl"
              data-testid="img-commercial-banner"
            />
          </div>
          <p className="text-sm text-magazine-neutral/80 mt-4">
            Premios de Salud de la Mujer 2025 - Participa y comparte tu historia 
            <a href="/#" className="text-primary hover:underline ml-1">
              Más información
            </a>
          </p>
        </Card>
      </div>
    </section>
  );
}
