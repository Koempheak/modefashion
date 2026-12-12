import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertIcon, ChartIcon, CloseIcon, EditIcon, GridIcon, PackageIcon, PlusIcon, TagIcon, TrashIcon } from '../components/Icons';
import SafeImage from '../components/SafeImage';
import { useLanguage } from '../hooks/useLanguage';
import { ORDER_STATUSES, STATUS_STYLES, useOrders } from '../hooks/useOrders';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { formatDate, formatPrice } from '../utils/formatPrice';

const TABS = [
  { id: 'overview', labelKey: 'admin.navOverview', icon: ChartIcon },
  { id: 'products', labelKey: 'admin.navProducts', icon: GridIcon },
  { id: 'categories', labelKey: 'admin.navCategories', icon: TagIcon },
  { id: 'orders', labelKey: 'admin.navOrders', icon: PackageIcon },
];

const EMPTY_PRODUCT = {
  name_en: '',
  name_km: '',
  description_en: '',
  description_km: '',
  price: '',
  sale_price: '',
  category: 'women',
  subcategory: '',
  brand: 'MODE STUDIO',
  images: '',
  sizes: 'S, M, L',
  colors: 'Black, Cream',
  stock: '10',
  rating: '4.5',
  is_new: true,
  is_best_seller: false,
  is_sale: false,
};

export default function AdminDashboard() {
  const { t, pick } = useLanguage();
  const { products, categories, addProduct, updateProduct, deleteProduct, addCategory, deleteCategory, resetCatalog } =
    useProducts();
  const { orders, updateOrderStatus, resetOrders } = useOrders();
  const { push } = useToast();

  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [formError, setFormError] = useState('');
  const [categoryForm, setCategoryForm] = useState({ name_en: '', name_km: '', slug: '', image: '' });

  const stats = useMemo(() => {
    const activeOrders = orders.filter((order) => order.status !== 'cancelled');
    const revenue = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    return {
      productCount: products.length,
      orderCount: orders.length,
      revenue,
      avg: activeOrders.length ? revenue / activeOrders.length : 0,
      inventory: products.reduce((sum, product) => sum + Number(product.stock || 0), 0),
      lowStock: products.filter((product) => Number(product.stock) < 10).slice(0, 5),
    };
  }, [products, orders]);

  const statusCounts = useMemo(
    () =>
      ORDER_STATUSES.map((status) => ({
        status,
        count: orders.filter((order) => order.status === status).length,
      })),
    [orders],
  );

  const salesByDay = useMemo(() => {
    const days = [];
    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - index);
      const key = date.toISOString().slice(0, 10);
      const total = orders
        .filter((order) => order.status !== 'cancelled' && String(order.created_at).slice(0, 10) === key)
        .reduce((sum, order) => sum + Number(order.total || 0), 0);
      days.push({ key, label: `${date.getDate()}/${date.getMonth() + 1}`, total });
    }
    return days;
  }, [orders]);

  const maxDay = Math.max(...salesByDay.map((day) => day.total), 1);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      [product.name_en, product.name_km, product.id, product.brand, product.category].join(' ').toLowerCase().includes(term),
    );
  }, [products, search]);

  const openForm = (product) => {
    setEditing(product?.id ?? 'new');
    setFormError('');
    setForm(
      product
        ? {
            ...product,
            price: String(product.price),
            sale_price: product.sale_price === null ? '' : String(product.sale_price),
            images: product.images.join('\n'),
            sizes: product.sizes.join(', '),
            colors: product.colors.map((color) => color.name_en).join(', '),
            stock: String(product.stock),
            rating: String(product.rating),
          }
        : EMPTY_PRODUCT,
    );
  };

  const closeForm = () => {
    setEditing(null);
    setForm(EMPTY_PRODUCT);
    setFormError('');
  };

  const saveProduct = (event) => {
    event.preventDefault();
    if (!form.name_en.trim() || !String(form.price).trim() || !String(form.stock).trim()) {
      setFormError(t('admin.validationError'));
      return;
    }
    if (editing === 'new') addProduct(form);
    else updateProduct(editing, form);
    push(t('admin.saved'));
    closeForm();
  };

  const removeProduct = (id) => {
    if (window.confirm(t('admin.deleteConfirm'))) {
      deleteProduct(id);
      push(t('admin.deleted'), { tone: 'info' });
    }
  };

  const submitCategory = (event) => {
    event.preventDefault();
    if (!categoryForm.name_en.trim()) return;
    addCategory(categoryForm);
    setCategoryForm({ name_en: '', name_km: '', slug: '', image: '' });
    push(t('admin.saved'));
  };

  const resetAll = () => {
    if (window.confirm(t('admin.resetConfirm'))) {
      resetCatalog();
      resetOrders();
      push(t('admin.resetDone'), { tone: 'info' });
    }
  };

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-bronze">MODE</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl">{t('admin.title')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">{t('admin.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={resetAll} className="btn-light px-4 py-2.5">
            {t('admin.resetDemo')}
          </button>
          <Link to="/" className="btn-outline px-4 py-2.5">
            {t('admin.backToStore')}
          </Link>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 border border-bronze/30 bg-bronze/5 px-4 py-3 text-[11px] leading-relaxed text-ink-soft">
        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
        {t('admin.demoNotice')}
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-ink/10">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 ${
                active ? 'border-ink text-ink' : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(item.labelKey)}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {[
              { label: t('admin.kpiProducts'), value: stats.productCount, icon: GridIcon },
              { label: t('admin.kpiOrders'), value: stats.orderCount, icon: PackageIcon },
              { label: t('admin.kpiRevenue'), value: formatPrice(stats.revenue), icon: ChartIcon },
              { label: t('admin.kpiAvgOrder'), value: formatPrice(stats.avg), icon: TagIcon },
              { label: t('admin.kpiLowStock'), value: stats.lowStock.length, icon: AlertIcon },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="border border-ink/10 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] uppercase tracking-widest2 text-ink-muted">{card.label}</p>
                    <Icon className="h-4 w-4 shrink-0 text-bronze" />
                  </div>
                  <p className="mt-3 font-display text-2xl">{card.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <div className="border border-ink/10 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('admin.salesTitle')}</h2>
                <span className="text-[10px] text-ink-muted">{t('admin.salesSub')}</span>
              </div>

              <div className="mt-6 flex h-40 items-end gap-2 sm:gap-3">
                {salesByDay.map((day) => (
                  <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[9px] text-ink-muted">{day.total > 0 ? formatPrice(day.total) : ''}</span>
                    <div
                      className="w-full bg-ink/85 transition-colors duration-300 hover:bg-bronze"
                      style={{ height: `${Math.max(4, (day.total / maxDay) * 100)}%` }}
                      title={`${day.label}: ${formatPrice(day.total)}`}
                    />
                    <span className="text-[9px] uppercase tracking-widest text-ink-muted">{day.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[10px] text-ink-muted">{t('admin.revenueNote')}</p>
            </div>

            <div className="border border-ink/10 bg-white p-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('admin.ordersByStatus')}</h2>
              <ul className="mt-4 space-y-2.5">
                {statusCounts.map((item) => (
                  <li key={item.status} className="flex items-center justify-between gap-3">
                    <span className={`badge border ${STATUS_STYLES[item.status]}`}>
                      {t(`orders.status${item.status.charAt(0).toUpperCase()}${item.status.slice(1)}`)}
                    </span>
                    <span className="text-[12px] font-semibold">{item.count}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-ink/10 pt-4">
                <p className="text-[10px] uppercase tracking-widest2 text-ink-muted">{t('admin.inventoryValue')}</p>
                <p className="mt-1 font-display text-xl">{stats.inventory} units</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('admin.recentOrders')}</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-[10px] uppercase tracking-widest2 text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                  {t('admin.viewAll')}
                </button>
              </div>
              <ul className="divide-y divide-ink/5 px-5">
                {orders.slice(0, 5).map((order) => (
                  <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium">{order.code}</p>
                      <p className="text-[10px] text-ink-muted">
                        {order.customer?.name} · {formatDate(order.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className={`badge border ${STATUS_STYLES[order.status]}`}>
                        {t(`orders.status${order.status.charAt(0).toUpperCase()}${order.status.slice(1)}`)}
                      </span>
                      <span className="text-[12px] font-semibold">{formatPrice(order.total)}</span>
                    </div>
                  </li>
                ))}
                {orders.length === 0 && <li className="py-4 text-[11px] text-ink-muted">{t('admin.noOrders')}</li>}
              </ul>
            </div>

            <div className="border border-ink/10 bg-white">
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                <div>
                  <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('admin.lowStockTitle')}</h2>
                  <p className="mt-0.5 text-[10px] text-ink-muted">{t('admin.lowStockSub')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('products')}
                  className="text-[10px] uppercase tracking-widest2 text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                  {t('admin.viewAll')}
                </button>
              </div>
              <ul className="divide-y divide-ink/5 px-5">
                {stats.lowStock.map((product) => (
                  <li key={product.id} className="flex items-center gap-3 py-3">
                    <SafeImage
                      src={product.images?.[0]}
                      alt={pick(product, 'name')}
                      wrapperClassName="relative h-12 w-10 shrink-0"
                      className="h-full w-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium">{pick(product, 'name')}</p>
                      <p className="text-[10px] uppercase tracking-widest text-ink-muted">{product.brand}</p>
                    </div>
                    <span className={`shrink-0 text-[11px] font-semibold ${product.stock === 0 ? 'text-sale' : 'text-amber-700'}`}>
                      {product.stock}
                    </span>
                  </li>
                ))}
                {stats.lowStock.length === 0 && <li className="py-4 text-[11px] text-ink-muted">—</li>}
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl">{t('admin.productsTitle')}</h2>
              <p className="mt-1 text-[11px] text-ink-muted">{t('admin.productsSub')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('admin.searchProducts')}
                className="input w-full py-2.5 sm:w-56"
              />
              <button type="button" onClick={() => openForm(null)} className="btn-dark px-4 py-2.5">
                <PlusIcon className="h-4 w-4" />
                {t('admin.addProduct')}
              </button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto border border-ink/10 bg-white">
            <table className="w-full min-w-[720px] text-left">
              <thead className="border-b border-ink/10 bg-cream/60 text-[9px] uppercase tracking-widest2 text-ink-muted">
                <tr>
                  <th className="px-4 py-3">{t('admin.tableProduct')}</th>
                  <th className="px-4 py-3">{t('admin.tableCategory')}</th>
                  <th className="px-4 py-3">{t('admin.tablePrice')}</th>
                  <th className="px-4 py-3">{t('admin.tableStock')}</th>
                  <th className="px-4 py-3">{t('admin.tableStatus')}</th>
                  <th className="px-4 py-3 text-right">{t('admin.tableActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="align-middle hover:bg-cream/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={product.images?.[0]}
                          alt={pick(product, 'name')}
                          wrapperClassName="relative h-14 w-11 shrink-0"
                          className="h-full w-full object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-medium">{pick(product, 'name')}</p>
                          <p className="text-[10px] uppercase tracking-widest text-ink-muted">
                            {product.id} · {product.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] capitalize text-ink-soft">
                      {product.category}
                      {product.subcategory ? ` / ${product.subcategory}` : ''}
                    </td>
                    <td className="px-4 py-3 text-[12px]">
                      <span className={product.is_sale ? 'text-sale' : 'text-ink'}>{formatPrice(product.sale_price ?? product.price)}</span>
                      {product.is_sale && (
                        <span className="ml-1.5 text-[10px] text-ink-muted line-through">{formatPrice(product.price)}</span>
                      )}
                    </td>
                    <td className={`px-4 py-3 text-[12px] font-medium ${product.stock === 0 ? 'text-sale' : product.stock < 10 ? 'text-amber-700' : 'text-ink'}`}>
                      {product.stock}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {product.is_new && <span className="badge bg-white text-ink ring-1 ring-ink/10">NEW</span>}
                        {product.is_best_seller && <span className="badge bg-ink text-cream">{t('common.bestSeller')}</span>}
                        {product.is_sale && <span className="badge bg-sale text-white">{t('common.sale')}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openForm(product)}
                          aria-label={t('admin.editProduct')}
                          className="flex h-8 w-8 items-center justify-center border border-ink/15 text-ink transition-colors duration-200 hover:border-ink"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProduct(product.id)}
                          aria-label={t('common.delete')}
                          className="flex h-8 w-8 items-center justify-center border border-ink/15 text-ink-muted transition-colors duration-200 hover:border-sale hover:text-sale"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredProducts.length === 0 && (
              <p className="px-5 py-6 text-center text-[11px] text-ink-muted">{t('admin.noProducts')}</p>
            )}
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-xl">{t('admin.categoriesTitle')}</h2>
            <p className="mt-1 text-[11px] text-ink-muted">{t('admin.categoriesSub')}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {categories.map((category) => {
                const count = products.filter((product) => product.category === category.slug).length;
                return (
                  <div key={category.id} className="flex items-center gap-3 border border-ink/10 bg-white p-3">
                    <SafeImage
                      src={category.image}
                      alt={pick(category, 'name')}
                      wrapperClassName="relative h-16 w-14 shrink-0"
                      className="h-full w-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium">{pick(category, 'name')}</p>
                      <p className="text-[10px] uppercase tracking-widest text-ink-muted">{category.slug}</p>
                      <p className="mt-0.5 text-[10px] text-ink-muted">
                        {count} {t('admin.categoryProducts')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(t('admin.deleteCategoryConfirm'))) {
                          deleteCategory(category.slug);
                          push(t('admin.deleted'), { tone: 'info' });
                        }
                      }}
                      aria-label={t('common.delete')}
                      className="shrink-0 text-ink-muted transition-colors duration-200 hover:text-sale"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={submitCategory} className="h-fit border border-ink/10 bg-white p-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-widest2">{t('admin.addCategory')}</h3>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="cat-en" className="label">
                  {t('admin.formCategoryNameEn')}
                </label>
                <input
                  id="cat-en"
                  value={categoryForm.name_en}
                  onChange={(event) => setCategoryForm((prev) => ({ ...prev, name_en: event.target.value }))}
                  className="input"
                  required
                />
              </div>
              <div>
                <label htmlFor="cat-km" className="label">
                  {t('admin.formCategoryNameKm')}
                </label>
                <input
                  id="cat-km"
                  value={categoryForm.name_km}
                  onChange={(event) => setCategoryForm((prev) => ({ ...prev, name_km: event.target.value }))}
                  className="input font-khmer"
                />
              </div>
              <div>
                <label htmlFor="cat-slug" className="label">
                  {t('admin.formCategorySlug')}
                </label>
                <input
                  id="cat-slug"
                  value={categoryForm.slug}
                  onChange={(event) => setCategoryForm((prev) => ({ ...prev, slug: event.target.value }))}
                  className="input"
                  placeholder="kids"
                />
              </div>
              <div>
                <label htmlFor="cat-image" className="label">
                  {t('admin.formCategoryImage')}
                </label>
                <input
                  id="cat-image"
                  value={categoryForm.image}
                  onChange={(event) => setCategoryForm((prev) => ({ ...prev, image: event.target.value }))}
                  className="input"
                  placeholder="https://…"
                />
              </div>
            </div>

            <button type="submit" className="btn-dark mt-5 w-full">
              <PlusIcon className="h-4 w-4" />
              {t('admin.addCategory')}
            </button>
          </form>
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-6">
          <h2 className="font-display text-xl">{t('admin.ordersTitle')}</h2>
          <p className="mt-1 text-[11px] text-ink-muted">{t('admin.ordersSub')}</p>

          {orders.length === 0 ? (
            <p className="mt-6 border border-dashed border-ink/20 bg-white/60 px-5 py-10 text-center text-[11px] text-ink-muted">
              {t('admin.noOrders')}
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {orders.map((order) => (
                <article key={order.id} className="border border-ink/10 bg-white p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-[13px] font-semibold tracking-wide">{order.code}</p>
                        <span className={`badge border ${STATUS_STYLES[order.status]}`}>
                          {t(`orders.status${order.status.charAt(0).toUpperCase()}${order.status.slice(1)}`)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {formatDate(order.created_at)} · {order.customer?.name} · {order.customer?.phone}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-soft">
                        {order.customer?.address}, {order.customer?.province}
                      </p>
                      <p className="mt-1.5 text-[10px] uppercase tracking-widest text-ink-muted">
                        {order.items.length} {t('orders.items')} · {t(`orders.payment${order.payment_method.toUpperCase()}`)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold">{formatPrice(order.total)}</span>
                      <label className="flex items-center gap-2 text-[10px] uppercase tracking-widest2 text-ink-muted">
                        {t('admin.updateStatus')}
                        <select
                          value={order.status}
                          onChange={(event) => {
                            updateOrderStatus(order.id, event.target.value);
                            push(t('admin.statusUpdated'));
                          }}
                          className="border border-ink/20 bg-white px-2.5 py-2 text-[11px] normal-case tracking-normal text-ink focus:border-ink focus:outline-none"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {t(`orders.status${status.charAt(0).toUpperCase()}${status.slice(1)}`)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-[120] overflow-y-auto bg-ink/50 p-4 sm:p-8" role="dialog" aria-modal="true">
          <button type="button" onClick={closeForm} aria-label={t('common.close')} className="fixed inset-0" />

          <form onSubmit={saveProduct} className="relative mx-auto my-4 w-full max-w-3xl border border-ink/10 bg-cream shadow-card">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <h2 className="font-display text-xl">{editing === 'new' ? t('admin.formTitleAdd') : t('admin.formTitleEdit')}</h2>
              <button type="button" onClick={closeForm} aria-label={t('common.close')} className="text-ink-muted hover:text-ink">
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto px-5 py-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="p-name-en" className="label">
                    {t('admin.formNameEn')} *
                  </label>
                  <input
                    id="p-name-en"
                    value={form.name_en}
                    onChange={(event) => setForm((prev) => ({ ...prev, name_en: event.target.value }))}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="p-name-km" className="label">
                    {t('admin.formNameKm')}
                  </label>
                  <input
                    id="p-name-km"
                    value={form.name_km}
                    onChange={(event) => setForm((prev) => ({ ...prev, name_km: event.target.value }))}
                    className="input font-khmer"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="p-desc-en" className="label">
                    {t('admin.formDescEn')}
                  </label>
                  <textarea
                    id="p-desc-en"
                    rows={2}
                    value={form.description_en}
                    onChange={(event) => setForm((prev) => ({ ...prev, description_en: event.target.value }))}
                    className="input resize-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="p-desc-km" className="label">
                    {t('admin.formDescKm')}
                  </label>
                  <textarea
                    id="p-desc-km"
                    rows={2}
                    value={form.description_km}
                    onChange={(event) => setForm((prev) => ({ ...prev, description_km: event.target.value }))}
                    className="input resize-none font-khmer"
                  />
                </div>

                <div>
                  <label htmlFor="p-price" className="label">
                    {t('admin.formPrice')} *
                  </label>
                  <input
                    id="p-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="p-sale" className="label">
                    {t('admin.formSalePrice')}
                  </label>
                  <input
                    id="p-sale"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.sale_price ?? ''}
                    onChange={(event) => setForm((prev) => ({ ...prev, sale_price: event.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label htmlFor="p-category" className="label">
                    {t('admin.formCategory')}
                  </label>
                  <select
                    id="p-category"
                    value={form.category}
                    onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                    className="input"
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.slug}>
                        {pick(category, 'name')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="p-sub" className="label">
                    {t('admin.formSubcategory')}
                  </label>
                  <input
                    id="p-sub"
                    value={form.subcategory}
                    onChange={(event) => setForm((prev) => ({ ...prev, subcategory: event.target.value }))}
                    className="input"
                    placeholder="dresses"
                  />
                </div>

                <div>
                  <label htmlFor="p-brand" className="label">
                    {t('admin.formBrand')}
                  </label>
                  <input
                    id="p-brand"
                    value={form.brand}
                    onChange={(event) => setForm((prev) => ({ ...prev, brand: event.target.value }))}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="p-stock" className="label">
                    {t('admin.formStock')} *
                  </label>
                  <input
                    id="p-stock"
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(event) => setForm((prev) => ({ ...prev, stock: event.target.value }))}
                    className="input"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="p-images" className="label">
                    {t('admin.formImages')}
                  </label>
                  <textarea
                    id="p-images"
                    rows={2}
                    value={form.images}
                    onChange={(event) => setForm((prev) => ({ ...prev, images: event.target.value }))}
                    className="input resize-none"
                    placeholder="https://…"
                  />
                  <p className="mt-1 text-[10px] text-ink-muted">{t('admin.formImagesHint')}</p>
                </div>

                <div>
                  <label htmlFor="p-sizes" className="label">
                    {t('admin.formSizes')}
                  </label>
                  <input
                    id="p-sizes"
                    value={form.sizes}
                    onChange={(event) => setForm((prev) => ({ ...prev, sizes: event.target.value }))}
                    className="input"
                  />
                  <p className="mt-1 text-[10px] text-ink-muted">{t('admin.formSizesHint')}</p>
                </div>
                <div>
                  <label htmlFor="p-colors" className="label">
                    {t('admin.formColors')}
                  </label>
                  <input
                    id="p-colors"
                    value={form.colors}
                    onChange={(event) => setForm((prev) => ({ ...prev, colors: event.target.value }))}
                    className="input"
                  />
                  <p className="mt-1 text-[10px] text-ink-muted">{t('admin.formColorsHint')}</p>
                </div>

                <div>
                  <label htmlFor="p-rating" className="label">
                    {t('admin.formRating')}
                  </label>
                  <input
                    id="p-rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(event) => setForm((prev) => ({ ...prev, rating: event.target.value }))}
                    className="input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex flex-wrap gap-5 border-t border-ink/10 pt-3">
                    {[
                      { key: 'is_new', label: t('admin.formNew') },
                      { key: 'is_best_seller', label: t('admin.formBest') },
                      { key: 'is_sale', label: t('admin.formSale') },
                    ].map((flag) => (
                      <label key={flag.key} className="flex cursor-pointer items-center gap-2 text-[11px] text-ink-soft">
                        <input
                          type="checkbox"
                          checked={Boolean(form[flag.key])}
                          onChange={(event) => setForm((prev) => ({ ...prev, [flag.key]: event.target.checked }))}
                          className="h-4 w-4 accent-ink"
                        />
                        {flag.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {formError && (
              <p className="mx-5 mb-4 border border-sale/30 bg-sale/5 px-3 py-2 text-[11px] font-medium text-sale">{formError}</p>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-ink/10 px-5 py-4">
              <button type="button" onClick={closeForm} className="btn-light px-5 py-2.5">
                {t('admin.formCancel')}
              </button>
              <button type="submit" className="btn-dark px-5 py-2.5">
                {t('admin.formSave')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

