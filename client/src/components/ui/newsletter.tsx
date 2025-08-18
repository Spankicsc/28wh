import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const { toast } = useToast();
  const { t, language } = useLanguage();

  const subscribeMutation = useMutation({
    mutationFn: async (data: { email: string; name: string; language: string }) => {
      const response = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Subscription failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t.subscription_success,
        description: language === 'es' 
          ? "Te has suscrito correctamente al newsletter de 28WH News."
          : language === 'pt' 
          ? "Você se inscreveu com sucesso no newsletter da 28WH News."
          : "You have successfully subscribed to the 28WH News newsletter.",
      });
      setEmail("");
      setName("");
    },
    onError: (error: any) => {
      const errorMessage = error.message === "Email already subscribed" 
        ? (language === 'es' ? "Ya estás suscrito con este email" 
           : language === 'pt' ? "Você já está inscrito com este email"
           : "You are already subscribed with this email")
        : t.subscription_error;
      
      toast({
        title: t.error_occurred,
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) return;

    subscribeMutation.mutate({
      email,
      name,
      language,
    });
  };

  return (
    <section className="py-16 bg-gradient-to-r from-primary/5 to-secondary/5">
      <div className="container mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-heading font-bold text-magazine-gray-900 mb-4">
            {language === 'es' ? 'No te pierdas nada' 
             : language === 'pt' ? 'Não perca nada'
             : 'Don\'t miss anything'}
          </h2>
          <p className="text-xl text-magazine-neutral mb-8">
            {t.subscribe_newsletter}
          </p>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md mx-auto">
            <Input
              type="text"
              placeholder={t.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-6 py-3 rounded-full border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent"
              required
              data-testid="input-newsletter-name"
            />
            <Input
              type="email"
              placeholder={t.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-6 py-3 rounded-full border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent"
              required
              data-testid="input-newsletter-email"
            />
            <Button 
              type="submit"
              disabled={subscribeMutation.isPending || !email || !name}
              className="magazine-gradient text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all whitespace-nowrap"
              data-testid="button-newsletter-subscribe"
            >
              {subscribeMutation.isPending 
                ? (language === 'es' ? "Suscribiendo..." 
                   : language === 'pt' ? "Inscrevendo..."
                   : "Subscribing...")
                : t.subscribe}
            </Button>
          </form>
          
          <p className="text-sm text-magazine-neutral mt-4">
            {t.newsletter_description}
          </p>
        </div>
      </div>
    </section>
  );
}
