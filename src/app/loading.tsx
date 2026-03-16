'use client';

export default function Loading() {
  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* Hero Banner Section Skeleton */}
      <section className="relative w-full overflow-hidden bg-gray-50 dark:bg-bg-dark-tertiary">
        <div className="h-[350px] md:h-[450px] lg:h-[550px] relative">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 animate-pulse flex items-center justify-center">
            <div className="max-w-5xl mx-auto px-4 text-center">
              <div className="w-3/4 h-16 bg-white/20 animate-pulse rounded mx-auto mb-8"></div>
              <div className="w-1/2 h-8 bg-white/20 animate-pulse rounded mx-auto"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Market Rates Section Skeleton */}
      <section className="py-20 bg-white dark:bg-bg-dark-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div className="w-64 h-12 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
            <div className="w-24 h-10 bg-gray-200 dark:bg-gray-600 animate-pulse rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-bg-dark-secondary p-6 rounded-[32px] border border-gray-100 dark:border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
                  <div className="w-12 h-6 bg-gray-200 dark:bg-gray-600 animate-pulse rounded-full"></div>
                </div>
                <div className="w-20 h-8 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mb-2"></div>
                <div className="w-24 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section Skeleton */}
      <section className="py-24 bg-gray-50 dark:bg-bg-dark-tertiary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <div className="w-80 h-16 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mx-auto mb-4"></div>
            <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-600 animate-pulse rounded-full mx-auto"></div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-10">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div key={idx} className="bg-white dark:bg-bg-dark-primary rounded-[40px] overflow-hidden shadow-sm border border-gray-100 dark:border-white/5">
                <div className="h-48 md:h-64 bg-gray-200 dark:bg-gray-600 animate-pulse"></div>
                <div className="p-6">
                  <div className="w-3/4 h-6 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mb-2 mx-auto"></div>
                  <div className="w-1/2 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mx-auto"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Intelligence Section Skeleton */}
      <section className="py-24 bg-white dark:bg-bg-dark-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div className="max-w-3xl">
              <div className="w-80 h-16 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mb-6"></div>
              <div className="w-96 h-6 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
            </div>
            <div className="w-48 h-12 bg-gray-200 dark:bg-gray-600 animate-pulse rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {Array.from({ length: 3 }).map((_, idx) => (
              <article key={idx}>
                <div className="aspect-[16/11] bg-gray-200 dark:bg-gray-600 animate-pulse rounded-[48px] mb-8"></div>
                <div className="w-3/4 h-8 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mb-4"></div>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
                  <div className="w-2 h-2 bg-gray-200 dark:bg-gray-600 animate-pulse rounded-full"></div>
                  <div className="w-12 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
