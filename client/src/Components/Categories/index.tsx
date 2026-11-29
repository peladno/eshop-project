import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../../types';

interface CategoriesProps {
  activeCategory: string;
  onSelectCategory?: (category: string) => void;
}

export function Categories({
  activeCategory,
  onSelectCategory,
}: CategoriesProps) {
  const navigate = useNavigate();

  const handleSelect = (category: string) => {
    if (onSelectCategory) {
      onSelectCategory(category);
      return;
    }
    if (!category) {
      navigate('/');
    } else {
      navigate(`/category/${category}`);
    }
  };

  return (
    <nav
      aria-label="Product categories"
      className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      <button
        type="button"
        onClick={() => handleSelect('')}
        aria-pressed={activeCategory === ''}
        className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
          activeCategory === ''
            ? 'border-accent bg-accent text-white'
            : 'border-hairline bg-surface text-muted hover:bg-subtle hover:text-ink'
        }`}
      >
        All items
      </button>

      {CATEGORIES.map((category) => {
        const isActive = activeCategory === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => handleSelect(category)}
            aria-pressed={isActive}
            className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? 'border-accent bg-accent text-white'
                : 'border-hairline bg-surface text-muted hover:bg-subtle hover:text-ink'
            }`}
          >
            {category}
          </button>
        );
      })}
    </nav>
  );
}

export default Categories;
