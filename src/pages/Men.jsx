import CollectionPage from '../components/CollectionPage';
import categories from '../data/categories.json';
import { useLanguage } from '../hooks/useLanguage';

const category = categories.find((item) => item.slug === 'men');

export default function Men() {
  const { pick } = useLanguage();
  return (
    <CollectionPage
      category="men"
      title={pick(category, 'name')}
      subtitle={pick(category, 'tagline')}
      heroImage={category.image}
    />
  );
}
