import CollectionPage from '../components/CollectionPage';
import categories from '../data/categories.json';
import { useLanguage } from '../hooks/useLanguage';

const category = categories.find((item) => item.slug === 'accessories');

export default function Accessories() {
  const { pick } = useLanguage();
  return (
    <CollectionPage
      category="accessories"
      title={pick(category, 'name')}
      subtitle={pick(category, 'tagline')}
      heroImage={category.image}
    />
  );
}
