import PageHeaderSkeleton from "@/components/common/PageHeaderSkeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#1A1919] font-sans overflow-x-hidden relative">
      <PageHeaderSkeleton />

      {/* Hero Section Skeleton */}
      <section className="py-12 md:py-20 bg-white dark:bg-[#1A1919]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="w-3/4 h-12 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
              <div className="w-full h-16 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
              <div className="w-5/6 h-16 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="w-full max-w-xl aspect-[1.7/1] bg-gray-200 dark:bg-gray-600 animate-pulse rounded-2xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions Section Skeleton */}
      <section className="py-24 bg-white dark:bg-[#1A1919]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="w-96 h-16 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mx-auto mb-20"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-50 dark:bg-[#211F1F] p-10 shadow-sm border border-gray-100 dark:border-white/5 rounded-2xl">
                <div className="space-y-1 mb-8">
                  <div className="w-32 h-6 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
                  <div className="w-24 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
                </div>
                <div className="w-full aspect-[4/3] bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section Skeleton */}
      <section className="py-24 bg-gray-50 dark:bg-[#121212]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 space-y-6">
            <div className="w-80 h-12 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mx-auto"></div>
            <div className="w-96 h-6 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mx-auto"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#1A1919] p-6 rounded-2xl flex items-center gap-6 shadow-sm border border-gray-100 dark:border-white/5">
                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-600 animate-pulse rounded-xl flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="w-24 h-5 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mb-1"></div>
                  <div className="w-32 h-4 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}