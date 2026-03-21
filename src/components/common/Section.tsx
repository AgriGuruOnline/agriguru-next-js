import React from 'react';

const Section = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <section className={`mb-[1.25rem] sm:mb-[2.25rem]${className || ""}`}>
      <div className="mx-4 lg:container-fixed sm:3xl:ps-0 3xl:pe-0">{children}</div>
    </section>
  );
};

export { Section };