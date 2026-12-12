import CollectionPage from '../components/CollectionPage';
import categories from '../data/categories.json';
import { useLanguage } from '../hooks/useLanguage';

const category = categories.find((item) => item.slug === 'women');

export default function Women() {
  const { pick } = useLanguage();
  return (
    <CollectionPage
      category="women"
      title={pick(category, 'name')}
      subtitle={pick(category, 'tagline')}
      heroImage={category.image}
    />
  );
}
