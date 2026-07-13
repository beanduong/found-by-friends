export function ArticleProse({ children }: { children: React.ReactNode }) {
  return (
    <section className="px-6 py-[clamp(7rem,13vw,14rem)] sm:px-10">
      <div className="blog-prose mx-auto whitespace-pre-line">{children}</div>
    </section>
  )
}
