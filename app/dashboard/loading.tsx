export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-64 animate-pulse rounded-md bg-muted" />
      </div>
      <div className="space-y-2.5">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-[76px] animate-pulse rounded-xl border bg-card"
          />
        ))}
      </div>
    </div>
  );
}
