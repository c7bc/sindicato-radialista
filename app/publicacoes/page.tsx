import { Suspense } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import Header from '@/components/header';
import Footer from '@/components/footer';
import Breadcrumb from '@/components/breadcrumb';
import PageTitle from '@/components/page-title';
import PublicationsGridV2 from '@/components/publications-grid-v2';
import Sidebar from '@/components/sidebar';
import { readPublicationQuery } from '@/lib/publication-search';

import {
  getSiteData,
  getLatestPosts,
  getCTASections,
  getAnnouncementCards,
} from '@/lib/api';

import {
  getNavItems,
  transformSiteToFooterContent,
  transformCTAToContent,
  transformAnnouncementToContent,
  transformPostToNewsItem,
} from '@/lib/utils';

import type {
  NavItem,
  FooterContent,
  CTAContent,
  AnnouncementContent,
  NewsItem,
} from '@/types/payload';

const defaultNavItems: NavItem[] = [
  { label: 'INÍCIO', href: '/' },
  { label: 'SINDICATO', href: '/sindicato' },
  { label: 'JURÍDICO', href: '/juridico' },
  { label: 'PUBLICAÇÕES', href: '/publicacoes' },
  { label: 'SERVIÇOS', href: '/servicos' },
  { label: 'NEWSLETTER', href: '/newsletter' },
  { label: 'CONTATO', href: '/contato' },
];

const defaultCTAContent: CTAContent = {
  title: 'Junte-se à luta pelos direitos dos radialistas',
  description: 'Faça parte do maior sindicato de radialistas do país.',
  primaryButtonText: 'Quero me sindicalizar',
  primaryButtonHref: '/sindicalize-se',
  secondaryButtonText: 'Saiba mais',
  secondaryButtonHref: '/sindicato',
  imageUrl: '/category.jpg',
  imageAlt: 'Radialista trabalhando',
};

const defaultAnnouncementContent: AnnouncementContent = {
  imageUrl: '/cta.jpg',
  imageAlt: 'A voz dos radialistas',
  title: 'A voz dos radialistas não para!',
  description: 'Receba notícias direto no seu e-mail.',
  primaryButtonText: 'Quero receber',
  primaryButtonHref: '/newsletter',
};

async function getPublicacoes() {
  'use cache';
  cacheLife('days');
  cacheTag('publicacoes-page', 'posts');

  const site = await getSiteData();

  let navItems: NavItem[] = defaultNavItems;
  let footerContent: FooterContent | undefined;
  let ctaContent: CTAContent = defaultCTAContent;
  let announcementContent: AnnouncementContent = defaultAnnouncementContent;
  let allNewsItems: NewsItem[] = [];

  if (site) {
    navItems = getNavItems(site);
    footerContent = transformSiteToFooterContent(site);

    const [posts, ctaSections, announcements] = await Promise.all([
      getLatestPosts(site.id, 100),
      getCTASections(site.id, 'sindicato'),
      getAnnouncementCards(site.id, 'sindicato'),
    ]);
    allNewsItems = posts.map(transformPostToNewsItem);
    if (ctaSections.length > 0) ctaContent = transformCTAToContent(ctaSections[0]);
    if (announcements.length > 0) announcementContent = transformAnnouncementToContent(announcements[0]);
  }

  return { site, navItems, footerContent, ctaContent, announcementContent, allNewsItems };
}

type SearchParams = Promise<{ q?: string | string[] }>;

async function PublicationResults({ searchParams, publications, categories }: {
  searchParams: SearchParams;
  publications: NewsItem[];
  categories: string[];
}) {
  const initialSearch = readPublicationQuery((await searchParams).q);
  return (
    <PublicationsGridV2
      key={initialSearch}
      publications={publications}
      categories={categories}
      initialSearch={initialSearch}
    />
  );
}

export default async function PublicacoesPage({ searchParams }: { searchParams: SearchParams }) {
  const { site, navItems, footerContent, ctaContent, announcementContent, allNewsItems } = await getPublicacoes();

  const socialLinks = footerContent?.socialLinks || {};
  const latestNewsTitles = allNewsItems.slice(0, 8).map(n => ({ title: n.title, href: n.link }));
  const categoriesList = Array.from(new Set(allNewsItems.map(n => n.category))).filter(Boolean);

  return (
    <div className="bg-white">
      <Header navItems={navItems} socialLinks={socialLinks} latestNewsTitles={latestNewsTitles}
        logo={site?.header?.logo}
        logoAlt={site?.header?.logoAlt} />

      <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Publicações' }]} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col lg:flex-row lg:items-start gap-8">
          <div className="lg:w-2/3">
            <PageTitle
              title="Publicações"
              description="Notícias, artigos, revistas e cartilhas publicadas pelo sindicato."
            />

            <Suspense fallback={<p role="status" className="min-h-32 py-4 text-sm text-gray-600">Carregando publicações…</p>}>
              <PublicationResults
                searchParams={searchParams}
                publications={allNewsItems}
                categories={categoriesList}
              />
            </Suspense>
          </div>

          <aside className="lg:w-1/3">
            <Sidebar
              ctaContent={ctaContent}
              announcementContent={announcementContent}
              recentPosts={allNewsItems.slice(0, 5)}
            />
          </aside>
        </div>
      </main>

      <Footer content={footerContent} navItems={navItems} contact={site?.contact} />
    </div>
  );
}
