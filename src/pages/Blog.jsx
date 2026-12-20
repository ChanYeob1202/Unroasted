import React from 'react'
import ArticleCard from '../components/cms/ArticleCard';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useFetchApi } from '../hooks/useFetchApi';

const ARTICLES_URL =
  `${process.env.REACT_APP_STRAPI_URL}/api/articles` +
  `?populate[cover]=true&populate[author]=true&populate[blocks]=true` +
  `&sort[0]=publishedAt:desc&pagination[pageSize]=50`;

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-[16/10] animate-pulse bg-slate-100" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-slate-100" />
        <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}

export default function Blog() {
  const navigate = useNavigate();
  const openArticle = (slug) => navigate(`/blog/${slug}`);

  const { data: articles, loading, error, refetch } = useFetchApi(
    ARTICLES_URL,
    {},
    [],
    (result) => result.data || []
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mx-auto max-w-7xl py-10 md:py-14"
    >
      <header className="mb-12 md:mb-16">
        <h1 className="mb-4 text-4xl font-bold text-coffee md:text-6xl">
          Coffee Thoughts
        </h1>
        <div className="mb-6 h-1 w-24 bg-amber-600"></div>
        <p className="max-w-2xl text-lg leading-relaxed text-slate-600">
          Practical guides on espresso, milk, brewing and working behind the bar,
          from the basics a new barista learns in training to the details that
          make a cup taste right.
        </p>
      </header>

      {error && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <p className="mb-2 font-medium text-slate-900">Articles couldn't be loaded.</p>
          <p className="mb-6 text-sm text-slate-500">
            The content server may be waking up. This can take up to a minute.
          </p>
          <button
            type="button"
            onClick={refetch}
            className="rounded-lg border border-coffee/40 px-5 py-2.5 font-medium text-coffee transition-colors hover:bg-coffee hover:text-white"
          >
            Try again
          </button>
        </div>
      )}

      {!error && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {loading
            ? Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)
            : articles?.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index, 8) * 0.06 }}
                >
                  <ArticleCard data={article} onClick={openArticle} />
                </motion.div>
              ))}
        </div>
      )}

      {!loading && !error && articles?.length === 0 && (
        <p className="py-16 text-center text-slate-500">No articles yet. Check back soon.</p>
      )}
    </motion.div>
  )
}
