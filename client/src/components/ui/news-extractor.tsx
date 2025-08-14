import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Download } from "lucide-react";

interface NewsExtractorResponse {
  message: string;
  articles: any[];
}

export default function NewsExtractor() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const extractNewsMutation = useMutation({
    mutationFn: async (): Promise<NewsExtractorResponse> => {
      const response = await apiRequest('/api/extract-news', 'POST');
      return response as NewsExtractorResponse;
    },
    onSuccess: (data) => {
      toast({
        title: "¡Noticias extraídas exitosamente!",
        description: data.message,
        variant: "default",
      });
      
      // Invalidate articles cache to refresh the list
      queryClient.invalidateQueries({ queryKey: ['/api/articles'] });
    },
    onError: (error) => {
      console.error('Error extrayendo noticias:', error);
      toast({
        title: "Error al extraer noticias",
        description: "No se pudieron extraer las noticias automáticamente. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-primary">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Download className="w-6 h-6 text-primary" />
          </div>
        </div>
        
        <div className="flex-1">
          <h3 className="text-lg font-heading font-semibold text-magazine-gray-900 mb-2">
            Extractor Automático de Noticias
          </h3>
          <p className="text-magazine-neutral text-sm mb-4">
            Extrae automáticamente las últimas noticias sobre empoderamiento femenino y salud de la mujer desde Google News México.
          </p>
          
          <div className="space-y-2 text-xs text-magazine-neutral mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Búsqueda: "empoderamiento México" (últimos 7 días)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span>Búsqueda: "salud femenina México" (últimos 7 días)</span>
            </div>
          </div>
          
          <Button
            onClick={() => extractNewsMutation.mutate()}
            disabled={extractNewsMutation.isPending}
            className="magazine-gradient text-white hover:shadow-lg transition-all"
            data-testid="button-extract-news"
          >
            {extractNewsMutation.isPending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Extrayendo noticias...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Extraer Noticias Automáticamente
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}