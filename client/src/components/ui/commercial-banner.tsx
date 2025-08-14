import bannerGif from "@assets/ban_3_1755200684720.gif";

export default function CommercialBanner() {
  return (
    <section className="w-full py-6">
      <div className="w-full">
        <div className="flex items-center justify-center overflow-hidden">
          <img 
            src={bannerGif} 
            alt="Women's Health Awards - Inscribe tus obras antes del 2 de octubre" 
            className="w-full h-auto"
            data-testid="img-commercial-banner"
          />
        </div>
        <div className="text-center mt-3 px-4">
          <p className="text-sm text-magazine-neutral/80">
            Premios de Salud de la Mujer 2025 - Participa y comparte tu historia 
            <a href="/#" className="text-primary hover:underline ml-1">
              Más información
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
