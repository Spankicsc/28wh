import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    
    // Simulate newsletter subscription
    setTimeout(() => {
      toast({
        title: "¡Suscripción exitosa!",
        description: "Te has suscrito correctamente al newsletter de 28WH News.",
      });
      setEmail("");
      setIsLoading(false);
    }, 1000);
  };

  return (
    <section className="py-16 bg-gradient-to-r from-primary/5 to-secondary/5">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
            No te pierdas nada
          </h2>
          <p className="text-xl text-magazine-neutral mb-8">
            Suscríbete a nuestro newsletter y recibe las últimas tendencias directamente en tu inbox
          </p>
          
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Input
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 max-w-sm px-6 py-3 rounded-full border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent"
              required
              data-testid="input-newsletter-email"
            />
            <Button 
              type="submit"
              disabled={isLoading || !email}
              className="magazine-gradient text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all whitespace-nowrap"
              data-testid="button-newsletter-subscribe"
            >
              {isLoading ? "Suscribiendo..." : "Suscribirse"}
            </Button>
          </form>
          
          <p className="text-sm text-magazine-neutral mt-4">
            No spam. Puedes cancelar en cualquier momento.
          </p>
        </div>
      </div>
    </section>
  );
}
