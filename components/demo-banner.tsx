export function DemoBanner() {
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-xs text-amber-800">
      <strong className="font-semibold">Demo modu:</strong> örnek verilerle çalışıyorsunuz. Gerçek verileri görmek için{' '}
      <code className="rounded bg-amber-100 px-1 py-0.5">RENTAL_API_URL</code> ayarlayın.
    </div>
  );
}
