// Sistema completo de traducción multiidioma

export type Language = 'es' | 'pt' | 'en';

export interface Translations {
  // Navegación y cabecera
  home: string;
  articles: string;
  admin: string;
  login: string;
  logout: string;
  search: string;
  searchPlaceholder: string;
  
  // Categorías
  categories: {
    all: string;
    'Instituciones y Regulación': string;
    'Industria y Empresas': string;
    'Ciencia y Salud Femenina': string;
    'Políticas Públicas y Programas': string;
    'Comunidad y Premiaciones 28WH': string;
    'Campañas de Marketing Farma': string;
  };
  
  // Panel de administración
  admin_panel: string;
  create_article: string;
  edit_article: string;
  delete_article: string;
  publish: string;
  unpublish: string;
  pin_article: string;
  unpin_article: string;
  select_all: string;
  selected_items: string;
  publish_selected: string;
  delete_selected: string;
  analytics: string;
  tags: string;
  monitoring: string;
  
  // Extracción de noticias
  extract_news: string;
  gpt_search: string;
  rss_feeds: string;
  comprehensive_rss: string;
  extracting: string;
  
  // Estados y mensajes
  loading: string;
  no_articles: string;
  error_occurred: string;
  success: string;
  saved: string;
  deleted: string;
  published: string;
  unpublished: string;
  
  // Artículos
  read_more: string;
  views: string;
  likes: string;
  author: string;
  source: string;
  published_at: string;
  category: string;
  tags_label: string;
  
  // Formularios
  title: string;
  summary: string;
  content: string;
  image_url: string;
  save: string;
  cancel: string;
  
  // Suscripción
  subscribe: string;
  email: string;
  name: string;
  subscribe_newsletter: string;
  subscription_success: string;
  subscription_error: string;
  newsletter_description: string;
  
  // Noticias y navegación
  latest_news: string;
  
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
    login: 'Iniciar Sesión',
    logout: 'Cerrar Sesión',
    search: 'Buscar',
    searchPlaceholder: 'Buscar noticias...',
    
    // Categorías
    categories: {
      all: 'Todas las categorías',
      'Instituciones y Regulación': 'Instituciones y Regulación',
      'Industria y Empresas': 'Industria y Empresas',
      'Ciencia y Salud Femenina': 'Ciencia y Salud Femenina',
      'Políticas Públicas y Programas': 'Políticas Públicas y Programas',
      'Comunidad y Premiaciones 28WH': 'Comunidad y Premiaciones 28WH',
      'Campañas de Marketing Farma': 'Campañas de Marketing Farma',
    },
    
    // Panel de administración
    admin_panel: 'Panel de Administración',
    create_article: 'Crear Artículo',
    edit_article: 'Editar Artículo',
    delete_article: 'Eliminar Artículo',
    publish: 'Publicar',
    unpublish: 'Despublicar',
    pin_article: 'Fijar Artículo',
    unpin_article: 'Desfijar Artículo',
    select_all: 'Seleccionar todos',
    selected_items: 'seleccionado(s)',
    publish_selected: 'Publicar seleccionados',
    delete_selected: 'Eliminar seleccionados',
    analytics: 'Analíticas',
    tags: 'Etiquetas',
    monitoring: 'Monitoreo',
    
    // Extracción de noticias
    extract_news: 'Extraer Noticias',
    gpt_search: 'Búsqueda GPT',
    rss_feeds: 'Feeds RSS',
    comprehensive_rss: 'RSS Comprensivo',
    extracting: 'Extrayendo...',
    
    // Estados y mensajes
    loading: 'Cargando...',
    no_articles: 'No hay artículos disponibles',
    error_occurred: 'Ocurrió un error',
    success: 'Éxito',
    saved: 'Guardado',
    deleted: 'Eliminado',
    published: 'Publicado',
    unpublished: 'Despublicado',
    
    // Artículos
    read_more: 'Leer más',
    views: 'visualizaciones',
    likes: 'me gusta',
    author: 'Autor',
    source: 'Fuente',
    published_at: 'Publicado el',
    category: 'Categoría',
    tags_label: 'Etiquetas',
    
    // Formularios
    title: 'Título',
    summary: 'Resumen',
    content: 'Contenido',
    image_url: 'URL de imagen',
    save: 'Guardar',
    cancel: 'Cancelar',
    
    // Suscripción
    subscribe: 'Suscribirse',
    email: 'Correo electrónico',
    name: 'Nombre',
    subscribe_newsletter: 'Suscríbete a nuestro newsletter y recibe las últimas tendencias directamente en tu inbox',
    subscription_success: 'Suscripción exitosa',
    subscription_error: 'Error en la suscripción',
    newsletter_description: 'No spam. Puedes cancelar en cualquier momento.',
    
    // Tiempo
    time: {
      just_now: 'Hace un momento',
      minutes_ago: 'hace {} minutos',
      hours_ago: 'hace {} horas',
      days_ago: 'hace {} días',
      weeks_ago: 'hace {} semanas',
      months_ago: 'hace {} meses',
    },
  },
  
  pt: {
    // Navegación y cabecera
    home: 'Início',
    articles: 'Artigos',
    admin: 'Administração',
    login: 'Entrar',
    logout: 'Sair',
    search: 'Buscar',
    searchPlaceholder: 'Buscar notícias...',
    
    // Categorías
    categories: {
      all: 'Todas as categorias',
      'Instituciones y Regulación': 'Instituições e Regulamentação',
      'Industria y Empresas': 'Indústria e Empresas',
      'Ciencia y Salud Femenina': 'Ciência e Saúde Feminina',
      'Políticas Públicas y Programas': 'Políticas Públicas e Programas',
      'Comunidad y Premiaciones 28WH': 'Comunidade e Premiações 28WH',
      'Campañas de Marketing Farma': 'Campanhas de Marketing Farmacêutico',
    },
    
    // Panel de administración
    admin_panel: 'Painel de Administração',
    create_article: 'Criar Artigo',
    edit_article: 'Editar Artigo',
    delete_article: 'Excluir Artigo',
    publish: 'Publicar',
    unpublish: 'Despublicar',
    pin_article: 'Fixar Artigo',
    unpin_article: 'Desfixar Artigo',
    select_all: 'Selecionar todos',
    selected_items: 'selecionado(s)',
    publish_selected: 'Publicar selecionados',
    delete_selected: 'Excluir selecionados',
    analytics: 'Análises',
    tags: 'Tags',
    monitoring: 'Monitoramento',
    
    // Extracción de noticias
    extract_news: 'Extrair Notícias',
    gpt_search: 'Busca GPT',
    rss_feeds: 'Feeds RSS',
    comprehensive_rss: 'RSS Abrangente',
    extracting: 'Extraindo...',
    
    // Estados y mensajes
    loading: 'Carregando...',
    no_articles: 'Não há artigos disponíveis',
    error_occurred: 'Ocorreu um erro',
    success: 'Sucesso',
    saved: 'Salvo',
    deleted: 'Excluído',
    published: 'Publicado',
    unpublished: 'Despublicado',
    
    // Artículos
    read_more: 'Ler mais',
    views: 'visualizações',
    likes: 'curtidas',
    author: 'Autor',
    source: 'Fonte',
    published_at: 'Publicado em',
    category: 'Categoria',
    tags_label: 'Tags',
    
    // Formularios
    title: 'Título',
    summary: 'Resumo',
    content: 'Conteúdo',
    image_url: 'URL da imagem',
    save: 'Salvar',
    cancel: 'Cancelar',
    
    // Suscripción
    subscribe: 'Inscrever-se',
    email: 'E-mail',
    name: 'Nome',
    subscribe_newsletter: 'Inscreva-se na nossa newsletter e receba as últimas tendências diretamente na sua caixa de entrada',
    subscription_success: 'Inscrição realizada com sucesso',
    subscription_error: 'Erro na inscrição',
    newsletter_description: 'Sem spam. Você pode cancelar a qualquer momento.',
    
    // Tiempo
    time: {
      just_now: 'Agora mesmo',
      minutes_ago: 'há {} minutos',
      hours_ago: 'há {} horas',
      days_ago: 'há {} dias',
      weeks_ago: 'há {} semanas',
      months_ago: 'há {} meses',
    },
  },
  
  en: {
    // Navegación y cabecera
    home: 'Home',
    articles: 'Articles',
    admin: 'Administration',
    login: 'Login',
    logout: 'Logout',
    search: 'Search',
    searchPlaceholder: 'Search news...',
    
    // Categorías
    categories: {
      all: 'All categories',
      'Instituciones y Regulación': 'Institutions and Regulation',
      'Industria y Empresas': 'Industry and Companies',
      'Ciencia y Salud Femenina': 'Science and Women\'s Health',
      'Políticas Públicas y Programas': 'Public Policies and Programs',
      'Comunidad y Premiaciones 28WH': 'Community and 28WH Awards',
      'Campañas de Marketing Farma': 'Pharmaceutical Marketing Campaigns',
    },
    
    // Panel de administración
    admin_panel: 'Administration Panel',
    create_article: 'Create Article',
    edit_article: 'Edit Article',
    delete_article: 'Delete Article',
    publish: 'Publish',
    unpublish: 'Unpublish',
    pin_article: 'Pin Article',
    unpin_article: 'Unpin Article',
    select_all: 'Select all',
    selected_items: 'selected',
    publish_selected: 'Publish selected',
    delete_selected: 'Delete selected',
    analytics: 'Analytics',
    tags: 'Tags',
    monitoring: 'Monitoring',
    
    // Extracción de noticias
    extract_news: 'Extract News',
    gpt_search: 'GPT Search',
    rss_feeds: 'RSS Feeds',
    comprehensive_rss: 'Comprehensive RSS',
    extracting: 'Extracting...',
    
    // Estados y mensajes
    loading: 'Loading...',
    no_articles: 'No articles available',
    error_occurred: 'An error occurred',
    success: 'Success',
    saved: 'Saved',
    deleted: 'Deleted',
    published: 'Published',
    unpublished: 'Unpublished',
    
    // Artículos
    read_more: 'Read more',
    views: 'views',
    likes: 'likes',
    author: 'Author',
    source: 'Source',
    published_at: 'Published on',
    category: 'Category',
    tags_label: 'Tags',
    
    // Formularios
    title: 'Title',
    summary: 'Summary',
    content: 'Content',
    image_url: 'Image URL',
    save: 'Save',
    cancel: 'Cancel',
    
    // Suscripción
    subscribe: 'Subscribe',
    email: 'Email',
    name: 'Name',
    subscribe_newsletter: 'Subscribe to our newsletter and receive the latest trends directly in your inbox',
    subscription_success: 'Subscription successful',
    subscription_error: 'Subscription error',
    newsletter_description: 'No spam. You can cancel at any time.',
    
    // Tiempo
    time: {
      just_now: 'Just now',
      minutes_ago: '{} minutes ago',
      hours_ago: '{} hours ago',
      days_ago: '{} days ago',
      weeks_ago: '{} weeks ago',
      months_ago: '{} months ago',
    },
  },
};

// Hook para usar las traducciones
export function useTranslations(language: Language = 'es'): Translations {
  return translations[language];
}

// Función helper para formatear tiempo
export function formatTimeAgo(date: Date, t: Translations): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (minutes < 1) return t.time.just_now;
  if (minutes < 60) return t.time.minutes_ago.replace('{}', minutes.toString());
  if (hours < 24) return t.time.hours_ago.replace('{}', hours.toString());
  if (days < 7) return t.time.days_ago.replace('{}', days.toString());
  if (weeks < 4) return t.time.weeks_ago.replace('{}', weeks.toString());
  return t.time.months_ago.replace('{}', months.toString());
}

// Función para obtener las categorías traducidas
export function getTranslatedCategories(language: Language = 'es') {
  return translations[language].categories;
}