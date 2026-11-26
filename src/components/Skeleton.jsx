export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="products-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="glass-card product-card">
          <div className="skeleton" style={{ aspectRatio: 1, borderRadius: 0 }} />
          <div className="body">
            <div className="skeleton" style={{ height: 14, width: '40%' }} />
            <div className="skeleton" style={{ height: 18, width: '80%' }} />
            <div className="skeleton" style={{ height: 46 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="container page" role="status">
      <span className="sr-only">Chargement de la page</span>
      <div className="skeleton" style={{ height: 48, width: '50%', marginBottom: 32 }} />
      <ProductGridSkeleton count={4} />
    </div>
  );
}
