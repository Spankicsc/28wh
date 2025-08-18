import { useLanguage } from '@/contexts/LanguageContext';

interface CategorySelectorProps {
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

export function CategorySelector({ selectedCategory, onCategoryChange }: CategorySelectorProps) {
  const { language } = useLanguage();

  const categories = [
    language === 'es' ? 'Todas' 
    : language === 'pt' ? 'Todas' 
    : 'All',
    
    'Instituciones y Regulación',
    'Industria y Empresas', 
    'Ciencia y Salud Femenina',
    'Políticas Públicas y Programas',
    'Comunidad y Premiaciones 28WH',
    'Campañas de Marketing Farma'
  ];

  return (
    <div className="bg-white border-b border-gray-100 py-3">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {categories.map((category) => {
            const isAll = category === 'Todas' || category === 'All';
            const isSelected = isAll ? !selectedCategory : selectedCategory === category;
            
            return (
              <button
                key={category}
                onClick={() => onCategoryChange(isAll ? null : category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
                data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}