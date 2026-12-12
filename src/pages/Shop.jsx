import { useLanguage } from '../hooks/useLanguage';
import CollectionPage from '../components/CollectionPage';

export default function Shop() {
  const { t } = useLanguage();
  return <CollectionPage title={t('shop.title')} subtitle={t('shop.subtitle')} />;
}
