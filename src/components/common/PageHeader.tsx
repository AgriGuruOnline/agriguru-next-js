import Link from "next/link";
import Container from "./Container";

interface PageHeaderProps {
  title: string;
  backHref?: string;
}

export default function PageHeader({ title, backHref = "/" }: PageHeaderProps) {
  return (
    <section className="bg-white dark:bg-bg-dark-primary py-3 sm:py-6 lg:py-3">
      <Container className="flex items-center relative min-h-[40px] sm:min-h-[50px]">
        <Link href={backHref} className="flex items-center gap-2 text-gray-800 dark:text-white hover:text-agri-blue transition-colors group">
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-gray-800 dark:border-white flex items-center justify-center group-hover:border-agri-blue">
            <i className="fa-solid fa-chevron-left text-[10px] sm:text-xs"></i>
          </div>
          <span className="font-bold text-sm sm:text-base">Back</span>
        </Link>
        <div className="absolute inset-x-0 text-center pointer-events-none">
          <h1 className="text-lg sm:text-3xl md:text-4xl font-black flex justify-center gap-1 sm:gap-2">
            {title.split(' ').map((word, index) => (
              <span
                key={index}
                style={{
                  backgroundImage: 'var(--bg-custom-ag)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                }}
              >
                {word}
              </span>
            ))}
          </h1>
        </div>
      </Container>
    </section>
  );
}