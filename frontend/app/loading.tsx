export default function Loading() {
  return (
    <div className="container-boutique py-16">
      <div className="mx-auto max-w-4xl space-y-6 animate-pulse">
        <div className="h-8 w-48 rounded bg-sand/50" />
        <div className="h-56 w-full rounded-xl bg-sand/40" />
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          <div className="h-48 rounded-xl bg-sand/40" />
          <div className="h-48 rounded-xl bg-sand/40" />
          <div className="hidden h-48 rounded-xl bg-sand/40 sm:block" />
        </div>
      </div>
    </div>
  );
}
