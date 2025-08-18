import { useLanguage } from '@/contexts/LanguageContext';

interface CategorySelectorProps {
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

export function CategorySelector({ selectedCategory, onCategoryChange }: CategorySelectorProps) {
  const { t } = useLanguage();

  const categoryMappings = [
    { key: 'all_categories', value: null },
    { key: 'instituciones_regulacion', value: 'Instituciones y Regulación' },
    { key: 'industria_empresas', value: 'Industria y Empresas' },
    { key: 'ciencia_salud_femenina', value: 'Ciencia y Salud Femenina' },
    { key: 'politicas_programas', value: 'Políticas Públicas y Programas' },
    { key: 'comunidad_premiaciones', value: 'Comunidad y Premiaciones 28WH' },
    { key: 'campanas_marketing', value: 'Campañas de Marketing Farma' }
  ];

  return (
    <div className="bg-gradient-to-r from-pink-50 to-purple-50 border-b border-pink-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-4">
          <div className="flex items-center space-x-2 overflow-x-auto scrollbar-hide">
            {categoryMappings.map((category) => {
              const isSelected = selectedCategory === category.value;
              const displayName = t[category.key as keyof typeof t] as string;
              
              return (
                <button
                  key={category.key}
                  onClick={() => onCategoryChange(category.value)}
                  className={`
                    flex-shrink-0 px-4 py-2 text-sm font-medium rounded-full transition-all duration-200
                    ${isSelected
                      ? 'bg-pink-500 text-white shadow-lg ring-2 ring-pink-200'
                      : 'bg-white/80 text-gray-700 hover:bg-white hover:text-pink-600 hover:shadow-md border border-gray-200 hover:border-pink-200'
                    }
                  `}
                  data-testid={`button-category-${category.key}`}
                >
                  {displayName}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}