import { BlogShell } from "@/components/blog/blog-shell"

export default function ImprintPage() {
  return (
    <BlogShell className="bg-white text-black">
      <section className="px-6 py-[clamp(5rem,12vw,10rem)] sm:px-10">
        <div className="mx-auto w-full max-w-3xl">
          <h1 className="blog-display font-blog-display text-[clamp(3.5rem,8vw,7rem)] leading-none">Impressum</h1>
          <div className="mt-16 space-y-6 text-lg leading-relaxed">
            <p>
              Anina Schulz<br />
              Togostraße 81<br />
              13351 Berlin
            </p>
            <p>
              E-Mail: <a className="underline underline-offset-4" href="mailto:aninasview@gmail.com">aninasview@gmail.com</a>
            </p>
            <p>Umsatzsteuerbefreit (Kleinunternehmerregelung)</p>
          </div>
        </div>
      </section>
    </BlogShell>
  )
}
