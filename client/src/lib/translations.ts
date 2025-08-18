export type Language = 'es' | 'pt' | 'en';

export interface Translations {
  // Navegación y cabecera
  home: string;
  articles: string;
  admin: string;
  categories: string;
  author: string;
  search: string;
  login: string;
  logout: string;
  
  // Acciones
  read_more: string;
  view_article: string;
  back: string;
  edit: string;
  delete: string;
  pin: string;
  unpin: string;
  
  // Formulario de artículos
  title: string;
  summary: string;
  content: string;
  category: string;
  image_url: string;
  save: string;
  cancel: string;
  
  // Categorías
  all_categories: string;
  instituciones_regulacion: string;
  industria_empresas: string;
  ciencia_salud_femenina: string;
  politicas_programas: string;
  comunidad_premiaciones: string;
  campanas_marketing: string;
  
  // Suscripción newsletter
  subscribe: string;
  email: string;
  name: string;
  subscribe_newsletter: string;
  subscription_success: string;
  subscription_error: string;
  newsletter_description: string;
  
  // Noticias y navegación
  latest_news: string;
  featured_article: string;
  recent_articles: string;
  
  // Tiempo
  time: {
    just_now: string;
    minutes_ago: string;
    hours_ago: string;
    days_ago: string;
    weeks_ago: string;
    months_ago: string;
  };
}

export const translations: Record<Language, Translations> = {
  es: {
    // Navegación y cabecera
    home: 'Inicio',
    articles: 'Artículos',
    admin: 'Administración',
    categories: 'Categorías',
    author: 'Autor',
    search: 'Buscar',
    login: 'Iniciar sesión',
    logout: 'Cerrar sesión',
    
    // Acciones
    read_more: 'Leer más',
    view_article: 'Ver artículo',
    back: 'Volver',
    edit: 'Editar',
    delete: 'Eliminar',
    pin: 'Fijar',
    unpin: 'Desfijar',
    
    // Formulario de artículos
    title: 'Título',
    summary: 'Resumen',
    content: 'Contenido',
    category: 'Categoría',
    image_url: 'URL de imagen',
    save: 'Guardar',
    cancel: 'Cancelar',
    
    // Categorías
    all_categories: 'Todas',
    instituciones_regulacion: 'Instituciones y Regulación',
    industria_empresas: 'Industria y Empresas',
    ciencia_salud_femenina: 'Ciencia y Salud Femenina',
    politicas_programas: 'Políticas Públicas y Programas',
    comunidad_premiaciones: 'Comunidad y Premiaciones 28WH',
    campanas_marketing: 'Campañas de Marketing Farma',
    
    // Suscripción newsletter
    subscribe: 'Suscribirse',
    email: 'Correo electrónico',
    name: 'Nombre',
    subscribe_newsletter: 'Suscríbete a nuestro newsletter y recibe las últimas tendencias directamente en tu inbox',
    subscription_success: 'Suscripción exitosa',
    subscription_error: 'Error en la suscripción',
    newsletter_description: 'No spam. Puedes cancelar en cualquier momento.',
    
    // Noticias y navegación
    latest_news: 'ÚLTIMAS NOTICIAS',
    featured_article: 'Artículo destacado',
    recent_articles: 'Artículos recientes',
    
    // Tiempo
    time: {
      just_now: 'Ahora mismo',
      minutes_ago: 'min',
      hours_ago: 'h',
      days_ago: 'd',
      weeks_ago: 'sem',
      months_ago: 'mes',
    },
  },
  
  pt: {
    // Navegação e cabeçalho
    home: 'Início',
    articles: 'Artigos',
    admin: 'Administração',
    categories: 'Categorias',
    author: 'Autor',
    search: 'Pesquisar',
    login: 'Entrar',
    logout: 'Sair',
    
    // Ações
    read_more: 'Ler mais',
    view_article: 'Ver artigo',
    back: 'Voltar',
    edit: 'Editar',
    delete: 'Eliminar',
    pin: 'Fixar',
    unpin: 'Desfixar',
    
    // Formulário de artigos
    title: 'Título',
    summary: 'Resumo',
    content: 'Conteúdo',
    category: 'Categoria',
    image_url: 'URL da imagem',
    save: 'Salvar',
    cancel: 'Cancelar',
    
    // Categorias
    all_categories: 'Todas',
    instituciones_regulacion: 'Instituições e Regulação',
    industria_empresas: 'Indústria e Empresas',
    ciencia_salud_femenina: 'Ciência e Saúde Feminina',
    politicas_programas: 'Políticas Públicas e Programas',
    comunidad_premiaciones: 'Comunidade e Prêmios 28WH',
    campanas_marketing: 'Campanhas de Marketing Farma',
    
    // Assinatura newsletter
    subscribe: 'Inscrever-se',
    email: 'E-mail',
    name: 'Nome',
    subscribe_newsletter: 'Inscreva-se em nossa newsletter e receba as últimas tendências diretamente em sua caixa de entrada',
    subscription_success: 'Assinatura bem-sucedida',
    subscription_error: 'Erro na assinatura',
    newsletter_description: 'Sem spam. Você pode cancelar a qualquer momento.',
    
    // Notícias e navegação
    latest_news: 'ÚLTIMAS NOTÍCIAS',
    featured_article: 'Artigo em destaque',
    recent_articles: 'Artigos recentes',
    
    // Tempo
    time: {
      just_now: 'Agora mesmo',
      minutes_ago: 'min',
      hours_ago: 'h',
      days_ago: 'd',
      weeks_ago: 'sem',
      months_ago: 'mês',
    },
  },
  
  en: {
    // Navigation and header
    home: 'Home',
    articles: 'Articles',
    admin: 'Administration',
    categories: 'Categories',
    author: 'Author',
    search: 'Search',
    login: 'Login',
    logout: 'Logout',
    
    // Actions
    read_more: 'Read more',
    view_article: 'View article',
    back: 'Back',
    edit: 'Edit',
    delete: 'Delete',
    pin: 'Pin',
    unpin: 'Unpin',
    
    // Article form
    title: 'Title',
    summary: 'Summary',
    content: 'Content',
    category: 'Category',
    image_url: 'Image URL',
    save: 'Save',
    cancel: 'Cancel',
    
    // Categories
    all_categories: 'All',
    instituciones_regulacion: 'Institutions and Regulation',
    industria_empresas: 'Industry and Companies',
    ciencia_salud_femenina: 'Science and Women\'s Health',
    politicas_programas: 'Public Policies and Programs',
    comunidad_premiaciones: 'Community and 28WH Awards',
    campanas_marketing: 'Pharma Marketing Campaigns',
    
    // Newsletter subscription
    subscribe: 'Subscribe',
    email: 'Email',
    name: 'Name',
    subscribe_newsletter: 'Subscribe to our newsletter and receive the latest trends directly in your inbox',
    subscription_success: 'Subscription successful',
    subscription_error: 'Subscription error',
    newsletter_description: 'No spam. You can cancel at any time.',
    
    // News and navigation
    latest_news: 'LATEST NEWS',
    featured_article: 'Featured article',
    recent_articles: 'Recent articles',
    
    // Time
    time: {
      just_now: 'Just now',
      minutes_ago: 'min ago',
      hours_ago: 'h ago',
      days_ago: 'd ago',
      weeks_ago: 'w ago',
      months_ago: 'mo ago',
    },
  },
};

// Función auxiliar para formatear tiempo relativo
export function formatTimeAgo(date: Date, t: Translations): string {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  const diffInWeeks = Math.floor(diffInDays / 7);
  const diffInMonths = Math.floor(diffInDays / 30);

  if (diffInMinutes < 1) return t.time.just_now;
  if (diffInMinutes < 60) return `${diffInMinutes} ${t.time.minutes_ago}`;
  if (diffInHours < 24) return `${diffInHours} ${t.time.hours_ago}`;
  if (diffInDays < 7) return `${diffInDays} ${t.time.days_ago}`;
  if (diffInWeeks < 4) return `${diffInWeeks} ${t.time.weeks_ago}`;
  return `${diffInMonths} ${t.time.months_ago}`;
}