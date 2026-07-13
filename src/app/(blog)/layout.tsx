import { BlogFooter } from "@/components/blog/blog-footer"
import { BlogHeader } from "@/components/blog/blog-header"

export default function BlogLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <BlogHeader />
      {children}
      <BlogFooter />
    </>
  )
}
