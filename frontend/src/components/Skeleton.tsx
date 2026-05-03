import { ReactNode } from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 dark:bg-slate-800 ${className}`} aria-hidden="true" />;
}

export function PropertyCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <Skeleton className="aspect-[4/3] !rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function PropertyCardSkeletonGrid({ count = 8, className = "grid gap-5 sm:grid-cols-2 lg:grid-cols-4" }: { count?: number; className?: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PageSkeleton({ children }: { children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8" aria-busy="true">
      {children ?? (
        <>
          <Skeleton className="mb-3 h-8 w-1/3" />
          <Skeleton className="mb-8 h-4 w-1/2" />
          <PropertyCardSkeletonGrid />
        </>
      )}
    </div>
  );
}
