import React from 'react';

const Section = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <section className={`mb-8 sm:mb-12 ${className || ""}`}>
      <div className="mx-4 lg:container lg:mx-auto sm:px-4 lg:px-8">{children}</div>
    </section>
  );
};

export { Section };