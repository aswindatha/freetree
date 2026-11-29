/**
 * Shown while an edge-cached profile is (re)validated. Mirrors the public page
 * layout so the swap is visually smooth.
 */
export default function ProfileLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-5 pt-14">
      <div className="w-full max-w-[480px] animate-pulse">
        <div className="flex flex-col items-center">
          <div className="h-[88px] w-[88px] rounded-full bg-muted" />
          <div className="mt-4 h-6 w-40 rounded-md bg-muted" />
          <div className="mt-2 h-4 w-24 rounded-md bg-muted" />
          <div className="mt-3 h-4 w-64 rounded-md bg-muted" />
        </div>
        <div className="mt-8 space-y-3">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-14 w-full rounded-2xl bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
