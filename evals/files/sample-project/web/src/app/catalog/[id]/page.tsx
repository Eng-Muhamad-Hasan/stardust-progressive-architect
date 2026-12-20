import ProductDetail from '@/components/catalog/ProductDetail';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="page">
      <ProductDetail productId={id} />
    </div>
  );
}
