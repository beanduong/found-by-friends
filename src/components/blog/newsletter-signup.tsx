export function NewsletterSignup() {
  return (
    <section className="flex min-h-[clamp(34rem,56vw,46rem)] items-center bg-white px-6 py-28 text-black sm:px-10">
      <div className="mx-auto w-full max-w-4xl">
        <h2 className="blog-display mx-auto max-w-[18ch] font-blog-display text-center text-[clamp(3rem,6vw,6.5rem)] leading-[0.95] text-balance">Neue Fundstücke, direkt in dein Postfach</h2>
        <div className="mx-auto mt-16 flex max-w-3xl flex-col border-b border-black pb-3 sm:flex-row sm:items-center sm:gap-6">
          <label className="sr-only" htmlFor="newsletter-email">E-Mail-Adresse</label>
          <input className="min-w-0 flex-1 bg-transparent py-2 text-base text-black outline-none placeholder:text-black/60" id="newsletter-email" name="email" placeholder="Deine E-Mail-Adresse" type="email" />
          <button className="self-start py-2 text-sm font-semibold uppercase tracking-[0.08em] text-black sm:self-auto" type="button">Anmelden</button>
        </div>
      </div>
    </section>
  )
}
