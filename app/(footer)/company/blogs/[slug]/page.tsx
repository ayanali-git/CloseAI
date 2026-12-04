import { notFound } from 'next/navigation';
import BlogsPage from '../page';
import { categoryFromSlug, posts, toCategorySlug, topics } from '../posts';

export function generateStaticParams() {
  return [
    ...topics.map(topic => ({ slug: toCategorySlug(topic) })),
    ...posts.map(({ slug }) => ({ slug })),
  ];
}

export default function BlogSlugPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (!categoryFromSlug(params.slug) && !posts.some(item => item.slug === params.slug)) {
    notFound();
  }

  return <BlogsPage params={params} searchParams={searchParams} />;
}
