import { ArrowRight, Calendar, ChevronRight, ImageIcon, PhoneCall, User } from 'lucide-react'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { postCategoryApis } from '@/apis/category.api'
import postApis, { type PostItem } from '@/apis/post.api'
import { getServerShopInfo } from '@/lib/shop-info.server'
import PATH from '@/constants/path'
import ArticleShare from './_components/article-share'
import ArticleToc, { type TocItem } from './_components/article-toc'

interface ArticleDetailPageProps {
  params: Promise<{
    slug: string
  }>
}

const stripHtml = (html: string | null) =>
  html
    ? html
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : ''

/**
 * Trích xuất các thẻ <h2>, <h3> từ HTML bài viết để tạo Mục lục
 * đồng thời gắn id="toc-..." vào từng thẻ heading để cuộn mượt tới đúng vị trí.
 */
function processHeadingsForToc(html: string): {
  htmlWithIds: string
  tocItems: TocItem[]
} {
  const tocItems: TocItem[] = []
  let index = 0

  const htmlWithIds = html.replace(
    /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (match, tag: string, attrs: string, inner: string) => {
      const text = stripHtml(inner)
      if (!text) return match
      const id = `toc-heading-${index++}`
      const level = tag.toLowerCase() === 'h2' ? 2 : 3
      tocItems.push({ id, text, level })
      const cleanedAttrs = attrs.replace(/\s+id=(["']).*?\1/i, '')
      return `<${tag}${cleanedAttrs} id="${id}">${inner}</${tag}>`
    },
  )

  return { htmlWithIds, tocItems }
}

const pickTranslation = (post: PostItem, locale: string) =>
  post.translations.find((t) => t.languageId === locale) ??
  post.translations.find((t) => t.languageId === 'vi') ??
  post.translations[0]

const formatDate = (iso: string) => {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

async function fetchPostBySlug(slug: string) {
  if (!slug?.trim()) return null

  try {
    const res = await postApis.getBySlug(slug)
    if (!res.payload || !res.payload.isPublished) return null
    return res.payload
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: ArticleDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const [post, locale] = await Promise.all([fetchPostBySlug(slug), getLocale()])

  if (!post) {
    return {
      title: 'Không tìm thấy bài viết | Kệ Kim Phú',
    }
  }

  const tr = pickTranslation(post, locale)
  const title = tr?.title || `Bài viết #${post.id}`
  const excerpt = stripHtml(tr?.content ?? null).slice(0, 160)
  const ogImages = post.thumbnail ? [{ url: post.thumbnail, width: 1200, height: 630, alt: title }] : undefined

  return {
    title: `${title} | Kệ Kim Phú`,
    description: excerpt || title,
    openGraph: {
      type: 'article',
      siteName: 'Kệ Kim Phú',
      url: `/bai-viet/${post.slug || slug}`,
      title: `${title} | Kệ Kim Phú`,
      description: excerpt || title,
      publishedTime: post.createdAt,
      modifiedTime: post.updatedAt,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Kệ Kim Phú`,
      description: excerpt || title,
      images: post.thumbnail ? [post.thumbnail] : undefined,
    },
  }
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { slug } = await params
  const [post, locale, t, SHOP_INFO] = await Promise.all([
    fetchPostBySlug(slug),
    getLocale(),
    getTranslations('ArticleDetailPage'),
    getServerShopInfo(),
  ])

  if (!post) {
    notFound()
  }

  const tr = pickTranslation(post, locale)
  const title = tr?.title || `#${post.id}`
  const rawContentHtml = tr?.content || ''
  const { htmlWithIds: contentHtml, tocItems } = processHeadingsForToc(rawContentHtml)

  const [relatedRes, catsRes] = await Promise.allSettled([
    postApis.list({
      isPublished: true,
      languageId: locale,
      categoryId: post.categoryId ?? undefined,
    }),
    postCategoryApis.list({ isActive: true, languageId: locale }),
  ])

  const relatedPosts = (relatedRes.status === 'fulfilled' ? relatedRes.value.payload.data : [])
    .filter((p) => p.id !== post.id)
    .slice(0, 4)

  const categories = catsRes.status === 'fulfilled' ? catsRes.value.payload.data : []
  const categoryName = post.categoryId
    ? categories.find((c) => c.id === post.categoryId)?.translations[0]?.name || null
    : null

  return (
    <div className="bg-background min-h-screen">
      {/* 1. Breadcrumb */}
      <div className="border-b border-border/80 bg-muted/30 py-3.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground"
          >
            <Link href={PATH.HOME} className="hover:text-primary transition-colors">
              {t('breadcrumb.home')}
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <Link href={PATH.ARTICLES} className="hover:text-primary transition-colors">
              {t('breadcrumb.articles')}
            </Link>
            <ChevronRight className="size-3.5 shrink-0" />
            <span className="font-semibold text-foreground line-clamp-1">{title}</span>
          </nav>
        </div>
      </div>

      {/* 2. Bố cục 3 cột: Mục lục (trái sticky) — Nội dung bài viết (giữa) — Tư vấn & báo giá (phải sticky) */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Cột trái sticky: Mục lục bài viết (Desktop) */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-24">
              <ArticleToc items={tocItems} title={t('tocTitle')} />
            </aside>

            {/* Cột giữa: Nội dung bài viết */}
            <article
              className={
                tocItems.length > 0
                  ? 'lg:col-span-6 space-y-6 min-w-0'
                  : 'lg:col-span-6 lg:col-start-4 space-y-6 min-w-0'
              }
            >
              <header className="space-y-4">
                {categoryName && (
                  <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                    {categoryName}
                  </span>
                )}

                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground leading-tight">
                  {title}
                </h1>

                <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border/60 py-3 text-xs sm:text-sm text-muted-foreground">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                      <User className="size-4 text-primary" />
                      {t('author')}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="size-4 text-orange-500" />
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                  <ArticleShare title={title} slug={slug} />
                </div>
              </header>

              {/* Mục lục hiển thị gọn trên Mobile/Tablet */}
              {tocItems.length > 0 && (
                <div className="lg:hidden">
                  <ArticleToc items={tocItems} title={t('tocTitle')} />
                </div>
              )}

              {post.thumbnail && (
                <div className="relative aspect-16/9 w-full overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-xs">
                  <Image
                    src={post.thumbnail}
                    alt={title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                </div>
              )}

              {/* Nội dung Rich Text HTML */}
              <div
                className="text-sm sm:text-base text-foreground leading-relaxed [&_h2]:scroll-mt-24 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-7 [&_h2]:mb-3 [&_h3]:scroll-mt-24 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-4 [&_img]:rounded-2xl [&_img]:max-w-full [&_img]:h-auto [&_img]:my-5 [&_a]:text-primary [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_table]:my-5 [&_table]:border [&_table]:border-zinc-400 dark:[&_table]:border-zinc-600 [&_th]:border [&_th]:border-zinc-400 dark:[&_th]:border-zinc-600 [&_th]:bg-muted [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-bold [&_td]:border [&_td]:border-zinc-400 dark:[&_td]:border-zinc-600 [&_td]:px-3.5 [&_td]:py-2.5"
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />
            </article>

            {/* Cột phải sticky: Liên hệ nhận tư vấn & báo giá */}
            <aside className="lg:col-span-3 sticky top-24">
              <div className="rounded-2xl border border-primary/20 bg-linear-to-br from-primary/10 via-card to-card p-6 shadow-xs space-y-4">
                <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                  {t('sidebar.badge')}
                </span>
                <h2 className="text-lg font-black text-foreground">{t('sidebar.title')}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{t('authorBio')}</p>
                <div className="space-y-2.5 pt-1">
                  <a
                    href={`tel:${SHOP_INFO.HOTLINE.NUMBER}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                  >
                    <PhoneCall className="size-4" />
                    <span>
                      {t('sidebar.hotline', {
                        hotline: SHOP_INFO.HOTLINE.TEXT,
                      })}
                    </span>
                  </a>
                  <Link
                    href={PATH.CONTACT}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-background px-4 py-3 text-sm font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <span>{t('sidebar.quoteBtn')}</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* 3. Bài viết liên quan (2 cột trên mobile) */}
          {relatedPosts.length > 0 && (
            <div className="mt-16 border-t border-border/80 pt-12">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">{t('related.badge')}</span>
                  <h2 className="mt-1 text-xl sm:text-2xl font-black text-foreground uppercase">
                    {t('related.title')}
                  </h2>
                </div>
                <Link
                  href={PATH.ARTICLES}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-orange-500 transition-colors"
                >
                  <span>{t('related.viewAll')}</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {relatedPosts.map((rel) => {
                  const rTr = pickTranslation(rel, locale)
                  const rTitle = rTr?.title || `#${rel.id}`
                  const rHref = `${PATH.ARTICLES}/${PATH.ARTICLE_DETAIL(rel.slug || String(rel.id))}`
                  return (
                    <article
                      key={rel.id}
                      className="group flex flex-col overflow-hidden rounded-xl sm:rounded-2xl border border-border/80 bg-card shadow-xs transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
                    >
                      <Link href={rHref} className="relative block aspect-16/10 w-full overflow-hidden bg-muted">
                        {rel.thumbnail ? (
                          <Image
                            src={rel.thumbnail}
                            alt={rTitle}
                            fill
                            sizes="(max-width: 1024px) 50vw, 25vw"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <ImageIcon className="size-8 text-muted-foreground/30" />
                          </div>
                        )}
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                        <h3 className="text-xs sm:text-sm font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          <Link href={rHref}>{rTitle}</Link>
                        </h3>
                        <p className="mt-2 text-[11px] sm:text-xs text-muted-foreground">{formatDate(rel.createdAt)}</p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
