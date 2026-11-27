import { cacheLife, cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/header';
import Footer from '@/components/footer';
import Sidebar from '@/components/sidebar';
import ShareButtons from '@/components/publication-detail/share-buttons';

import {
  getSiteData,
  getPostBySlug,
  getLatestPosts,
  getCTASections,
  getAnnouncementCards,
} from '@/lib/api';

import {
  getNavItems,
  transformSiteToFooterContent,
  transformPostToNewsItem,
  transformCTAToContent,
  transformAnnouncementToContent,
  getImageUrl,
  formatDate,
  getCategoryName,
} from '@/lib/utils';

import { lexicalToHtml } from '@/lib/lexical-to-html';

import type {
  NavItem,
  FooterContent,
  CTAContent,
  AnnouncementContent,
  NewsItem,
  PayloadPost,
  PayloadCategory,
} from '@/types/payload';

const defaultCTAContent: CTAContent = {
  title: "Junte-se à luta pelos direitos dos radialistas",
  description: "Faça parte do maior sindicato de radialistas do país.",
  primaryButtonText: "Quero me sindicalizar",
  primaryButtonHref: "/sindicalize-se",
  secondaryButtonText: "Saiba mais",
  secondaryButtonHref: "/sindicato",
  imageUrl: "/category.jpg",
  imageAlt: "Radialista trabalhando em estúdio",
};

const defaultAnnouncementContent: AnnouncementContent = {
  imageUrl: "/cta.jpg",
  imageAlt: "Radialista sorrindo",
  title: "A voz dos radialistas não para!",
  description: "Receba notícias e atualizações direto no seu e-mail.",
  primaryButtonText: "Quero receber as novidades",
  primaryButtonHref: "/newsletter",
};

const defaultNavItems: NavItem[] = [
  { label: "INÍCIO", href: "/" },
  { label: "SINDICATO", href: "/sindicato" },
  { label: "JURÍDICO", href: "/juridico" },
  { label: "PUBLICAÇÕES", href: "/publicacoes" },
  { label: "SERVIÇOS", href: "/servicos" },
  { label: "NEWSLETTER", href: "/newsletter" },
  { label: "CONTATO", href: "/contato" },
];

export async function generateStaticParams() {
  try {
    const site = await getSiteData();
    if (!site) return [{ slug: 'placeholder' }];
    const posts = await getLatestPosts(site.id, 100);
    if (posts.length === 0) return [{ slug: 'placeholder' }];
    return posts.map((post) => ({ slug: post.slug }));
  } catch {
    return [{ slug: 'placeholder' }];
  }
}

export default async function PublicationPage({ params }: { params: Promise<{ slug: string }> }) {
  'use cache';
  cacheLife('days');
  cacheTag('publication-page');

  const { slug } = await params;

  const site = await getSiteData();
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  let navItems: NavItem[] = defaultNavItems;
  let footerContent: FooterContent | undefined;
  let relatedPosts: PayloadPost[] = [];
  let ctaContent: CTAContent = defaultCTAContent;
  let announcementContent: AnnouncementContent = defaultAnnouncementContent;
  let recentNewsItems: NewsItem[] = [];

  if (site) {
    navItems = getNavItems(site);
    footerContent = transformSiteToFooterContent(site);

    const allPosts = await getLatestPosts(site.id, 20);
    relatedPosts = allPosts.filter(p => p.slug !== slug).slice(0, 3);
    recentNewsItems = allPosts.filter(p => p.slug !== slug).slice(0, 5).map(transformPostToNewsItem);

    const ctaSections = await getCTASections(site.id, 'sindicato');
    if (ctaSections.length > 0) ctaContent = transformCTAToContent(ctaSections[0]);

    const announcements = await getAnnouncementCards(site.id, 'sindicato');
    if (announcements.length > 0) announcementContent = transformAnnouncementToContent(announcements[0]);
  }

  const imageUrl = getImageUrl(post.heroImage, 'large');
  const date = formatDate(post.publishedAt || post.createdAt);
  const category = getCategoryName(post);
  const contentHtml = lexicalToHtml(post.content);

  const tags: string[] = [];
  if (post.categories && post.categories.length > 0) {
    post.categories.forEach(cat => {
      if (typeof cat !== 'string' && typeof cat !== 'number') {
        tags.push((cat as PayloadCategory).title);
      }
    });
  }
  if (tags.length === 0) tags.push(category);

  const socialLinks = footerContent?.socialLinks || {};
  const latestNewsTitles = recentNewsItems.slice(0, 8).map(n => ({ title: n.title, href: n.link }));

  return (
    <div className="bg-white">
      <Header
        navItems={navItems}
        socialLinks={socialLinks}
        latestNewsTitles={latestNewsTitles}
        logo={site?.header?.logo}
        logoAlt={site?.header?.logoAlt}
      />

      {/* Breadcrumb */}
      <div className="bg-[#f2f2f2] border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-6 py-3">
          <nav className="text-sm text-gray-500">
            <Link href="/" className="hover:text-brand-600 transition">Home</Link>
            <span className="mx-2">»</span>
            <Link href="/publicacoes" className="hover:text-brand-600 transition">Publicações</Link>
            <span className="mx-2">»</span>
            <span className="text-gray-700">{post.title.length > 60 ? post.title.slice(0, 60) + '…' : post.title}</span>
          </nav>
        </div>
      </div>

      {/* Main: col-8 article + col-4 sidebar */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col lg:flex-row lg:items-start gap-8">

          {/* Article - 2/3 */}
          <article className="lg:w-2/3">
            {/* Hero image */}
            <div className="overflow-hidden">
              <img
                src={imageUrl}
                alt={post.heroImage?.alt || post.title}
                className="w-full aspect-[702/336] object-cover"
              />
            </div>

            {/* Post header */}
            <header className="mt-6">
              <h1 className="text-2xl font-bold text-gray-900 leading-tight md:text-3xl">
                {post.title}
              </h1>
            </header>

            {/* Post meta */}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <time>{date}</time>
              <span className="text-gray-300">|</span>
              {tags.map(tag => (
                <span key={tag} className="bg-brand-600 text-white text-xs font-semibold px-2 py-0.5 uppercase">
                  {tag}
                </span>
              ))}
            </div>

            {/* Post content */}
            <div
              className="mt-8 prose prose-gray max-w-none prose-headings:text-gray-900 prose-headings:font-bold prose-p:text-gray-600 prose-p:leading-relaxed prose-a:text-brand-600 prose-img:rounded-lg prose-img:shadow-md prose-figure:my-6 [&_iframe]:w-full [&_iframe]:rounded-lg"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            <div className="mt-10 border-t border-gray-200 pt-6">
              <ShareButtons url={`/publicacoes/${encodeURIComponent(slug)}`} title={post.title} />
            </div>

            {/* Related posts */}
            {relatedPosts.length > 0 && (
              <section className="mt-10 border-t border-gray-200 pt-8">
                <div className="border-b-2 border-brand-600 mb-6">
                  <h2 className="text-lg font-bold uppercase text-gray-900 pb-2">Publicações Relacionadas</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {relatedPosts.map(p => (
                    <a key={p.slug} href={`/publicacoes/${p.slug}`} className="group block">
                      <img
                        src={getImageUrl(p.heroImage, 'medium')}
                        alt={p.heroImage?.alt || p.title}
                        className="w-full aspect-[214/140] object-cover transition group-hover:opacity-80"
                      />
                      <div className="mt-2">
                        <time className="text-xs text-gray-400">{formatDate(p.publishedAt || p.createdAt)}</time>
                        <h3 className="mt-0.5 text-sm font-semibold text-gray-900 leading-snug group-hover:text-brand-600 transition line-clamp-2">
                          {p.title}
                        </h3>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Sidebar - 1/3 */}
          <aside className="lg:w-1/3">
            <Sidebar
              ctaContent={ctaContent}
              announcementContent={announcementContent}
              recentPosts={recentNewsItems}
            />
          </aside>
        </div>
      </div>

      <Footer content={footerContent} navItems={navItems} contact={site?.contact} />
    </div>
  );
}
