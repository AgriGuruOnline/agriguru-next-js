export default function PageHeaderSkeleton() {
  return (
    <section className="bg-gray-50 dark:bg-bg-dark-tertiary border-b border-gray-100 dark:border-white/5 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center relative">
        <div className="flex items-center gap-2 text-gray-800 dark:text-white">
          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 animate-pulse"></div>
          <div className="w-16 h-6 bg-gray-200 dark:bg-gray-600 animate-pulse rounded"></div>
        </div>
        <div className="absolute inset-x-0 text-center pointer-events-none">
          <div className="w-32 h-8 bg-gray-200 dark:bg-gray-600 animate-pulse rounded mx-auto"></div>
        </div>
      </div>
    </section>
  );
}