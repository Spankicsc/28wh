import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tag, Search, Sparkles, TrendingUp, Filter } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ArticleTag {
  id: string;
  name: string;
  color: string;
  description?: string;
  count: number;
}

interface TaggedArticle {
  id: string;
  title: string;
  category: string;
  views: number;
  likes: number;
  createdAt: string;
}

export default function TagsManagement() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const queryClient = useQueryClient();

  // Fetch all tags
  const { data: allTags, isLoading: tagsLoading } = useQuery<ArticleTag[]>({
    queryKey: ['/api/tags'],
    refetchInterval: 2 * 60 * 1000, // Refresh every 2 minutes
  });

  // Fetch popular tags
  const { data: popularTags } = useQuery<ArticleTag[]>({
    queryKey: ['/api/tags/popular'],
  });

  // Fetch tags by category
  const { data: categoryTags, refetch: refetchCategoryTags } = useQuery<ArticleTag[]>({
    queryKey: ['/api/tags/category', selectedCategory],
    enabled: !!selectedCategory,
  });

  // Search articles by tags
  const { data: taggedArticles, refetch: searchByTags, isLoading: searchLoading } = useQuery<TaggedArticle[]>({
    queryKey: ['/api/articles/search-by-tags', selectedTags],
    enabled: selectedTags.length > 0,
  });

  // Auto-tag mutation
  const autoTagMutation = useMutation({
    mutationFn: async (articleId: string) => {
      const response = await fetch(`/api/articles/auto-tag/${articleId}`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to auto-tag article');
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Auto-etiquetado completado",
        description: `Se sugirieron ${data.suggestedTags.length} etiquetas para el artículo.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo realizar el auto-etiquetado del artículo.",
        variant: "destructive",
      });
    }
  });

  const categories = [
    'Instituciones y Regulación',
    'Industria y Empresas',
    'Ciencia y Salud Femenina',
    'Políticas Públicas y Programas',
    'Comunidad y Premiaciones 28WH',
    'Campañas de Marketing Farma'
  ];

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (category) {
      refetchCategoryTags();
    }
  };

  const handleTagToggle = (tagId: string) => {
    setSelectedTags(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSearchByTags = () => {
    if (selectedTags.length > 0) {
      searchByTags();
    }
  };

  const filteredTags = allTags?.filter(tag => 
    tag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tag.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (tagsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6" data-testid="tags-management">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Sistema de Etiquetas
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gestiona y explora etiquetas para una mejor organización del contenido
          </p>
        </div>

        <Tabs defaultValue="all-tags" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all-tags" data-testid="tab-all-tags">Todas las Etiquetas</TabsTrigger>
            <TabsTrigger value="popular" data-testid="tab-popular">Populares</TabsTrigger>
            <TabsTrigger value="by-category" data-testid="tab-by-category">Por Categoría</TabsTrigger>
            <TabsTrigger value="search" data-testid="tab-search">Buscar Artículos</TabsTrigger>
          </TabsList>

          <TabsContent value="all-tags" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Todas las Etiquetas
                </CardTitle>
                <CardDescription>
                  Vista completa de todas las etiquetas disponibles en el sistema
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Buscar etiquetas..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-tags"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTags.map((tag) => (
                    <Card key={tag.id} className="border-l-4" style={{ borderLeftColor: tag.color }}>
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between mb-2">
                          <Badge 
                            variant="outline"
                            style={{ 
                              backgroundColor: tag.color + '20', 
                              borderColor: tag.color,
                              color: tag.color
                            }}
                          >
                            {tag.name}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {tag.count} artículos
                          </span>
                        </div>
                        {tag.description && (
                          <p className="text-sm text-muted-foreground">{tag.description}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="popular" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Etiquetas Populares
                </CardTitle>
                <CardDescription>
                  Las etiquetas más utilizadas en artículos publicados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {popularTags?.map((tag, index) => (
                    <div key={tag.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Badge variant="outline">#{index + 1}</Badge>
                        <div>
                          <Badge 
                            style={{ 
                              backgroundColor: tag.color + '20', 
                              borderColor: tag.color,
                              color: tag.color
                            }}
                          >
                            {tag.name}
                          </Badge>
                          {tag.description && (
                            <p className="text-sm text-muted-foreground mt-1">{tag.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">{tag.count}</div>
                        <div className="text-sm text-muted-foreground">artículos</div>
                      </div>
                    </div>
                  )) || (
                    <p className="text-center text-muted-foreground py-8">
                      No hay etiquetas populares disponibles
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="by-category" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Etiquetas por Categoría
                </CardTitle>
                <CardDescription>
                  Explora etiquetas específicas para cada categoría de contenido
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Selecciona una categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedCategory && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categoryTags?.map((tag) => (
                      <Card key={tag.id} className="border-l-4" style={{ borderLeftColor: tag.color }}>
                        <CardContent className="pt-4">
                          <div className="flex items-center justify-between mb-2">
                            <Badge 
                              variant="outline"
                              style={{ 
                                backgroundColor: tag.color + '20', 
                                borderColor: tag.color,
                                color: tag.color
                              }}
                            >
                              {tag.name}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {tag.count} artículos
                            </span>
                          </div>
                          {tag.description && (
                            <p className="text-sm text-muted-foreground">{tag.description}</p>
                          )}
                        </CardContent>
                      </Card>
                    )) || (
                      <p className="col-span-full text-center text-muted-foreground py-8">
                        No hay etiquetas específicas para esta categoría
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="search" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Buscar Artículos por Etiquetas
                </CardTitle>
                <CardDescription>
                  Encuentra artículos usando combinaciones de etiquetas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Selecciona etiquetas para buscar:</h4>
                    <div className="flex flex-wrap gap-2">
                      {allTags?.map((tag) => (
                        <Badge 
                          key={tag.id}
                          variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                          className="cursor-pointer"
                          style={{ 
                            backgroundColor: selectedTags.includes(tag.id) ? tag.color : 'transparent',
                            borderColor: tag.color,
                            color: selectedTags.includes(tag.id) ? 'white' : tag.color
                          }}
                          onClick={() => handleTagToggle(tag.id)}
                          data-testid={`tag-${tag.id}`}
                        >
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {selectedTags.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Button 
                        onClick={handleSearchByTags}
                        disabled={searchLoading}
                        data-testid="button-search-by-tags"
                      >
                        {searchLoading ? "Buscando..." : "Buscar Artículos"}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setSelectedTags([])}
                        data-testid="button-clear-tags"
                      >
                        Limpiar Selección
                      </Button>
                    </div>
                  )}

                  {taggedArticles && taggedArticles.length > 0 && (
                    <div className="space-y-4 mt-6">
                      <h4 className="text-lg font-semibold">
                        Resultados ({taggedArticles.length} artículos encontrados)
                      </h4>
                      {taggedArticles.map((article) => (
                        <Card key={article.id}>
                          <CardContent className="pt-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h5 className="font-medium mb-1">{article.title}</h5>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <span>{article.category}</span>
                                  <span>•</span>
                                  <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                                  <span>•</span>
                                  <span>{article.views} views</span>
                                  <span>•</span>
                                  <span>{article.likes} likes</span>
                                </div>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => autoTagMutation.mutate(article.id)}
                                disabled={autoTagMutation.isPending}
                                data-testid={`button-auto-tag-${article.id}`}
                              >
                                <Sparkles className="h-4 w-4 mr-1" />
                                Auto-etiquetar
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {taggedArticles && taggedArticles.length === 0 && selectedTags.length > 0 && !searchLoading && (
                    <p className="text-center text-muted-foreground py-8">
                      No se encontraron artículos con las etiquetas seleccionadas
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}