export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="space-y-3">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-8 w-64" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="skeleton h-40 md:col-span-2" />
        <div className="skeleton h-40" />
      </div>
      <div className="skeleton h-24" />
      <div className="skeleton h-24" />
    </div>
  );
}
