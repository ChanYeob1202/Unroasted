import React, { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { marked } from 'marked'
import { FaArrowLeft } from 'react-icons/fa6'
import { useFetchApi } from '../../hooks/useFetchApi'
import ArticleCard from './ArticleCard'
import {
  unwrap,
  getCoverUrl,
  getAuthorName,
  getReadingTime,
  formatArticleDate,
  stripDuplicateTitle,
  wrapTables,
} from './articleUtils'

marked.setOptions({
  breaks: true,
  gfm: true,
})

const STRAPI_URL = process.env.REACT_APP_STRAPI_URL;

function BackLink() {
  return (
    <Link
      to="/blog"
      className="inline-flex items-center gap-2 text-sm font-medium text-coffee-light transition-colors hover:text-coffee"
    >
      <FaArrowLeft className="h-3 w-3" />
      All articles
    </Link>
  );
}

// Up to three other articles, newest first, shown under the current one.
function KeepReading({ currentSlug }) {
  const navigate = useNavigate();
  const { data: others } = useFetchApi(
    `${STRAPI_URL}/api/articles?populate[cover]=true&populate[blocks]=true` +
      `&filters[slug][$ne]=${encodeURIComponent(currentSlug)}` +
      `&sort[0]=publishedAt:desc&pagination[pageSize]=3`,
    {},
    [currentSlug],
    (result) => result.data || []
  );

  if (!others || others.length === 0) return null;

  return (
    <section className="mt-20 border-t border-slate-200 pt-12">
      <h2 className="mb-8 font-serif text-2xl text-slate-900 md:text-3xl">Keep reading</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((other) => (
          <ArticleCard
            key={other.id}
            data={other}
            onClick={(slug) => {
              navigate(`/blog/${slug}`);
              window.scrollTo({ top: 0 });
            }}
          />
        ))}
      </div>
    </section>
  );
}

export default function ArticleFormat({ id }) { // 'id' is the article slug
    const { data: article, loading, error: fetchError } = useFetchApi(
      id ? `${STRAPI_URL}/api/articles?filters[slug][$eq]=${encodeURIComponent(id)}&populate=*` : null,
      {},
      [id],
      (data) => (data.data && data.data.length > 0 ? data.data[0] : null)
    );

    const error = fetchError || (article === null && !loading ? 'Article not found' : null);
    const a = unwrap(article);

    const bodyHtml = useMemo(() => {
      if (!article) return [];
      return (a.blocks || []).map((block, index) => {
        const markdown = index === 0 ? stripDuplicateTitle(block.body, a.title) : block.body;
        return wrapTables(marked(markdown || ''));
      });
    }, [article, a.blocks, a.title]);

    const coverUrl = getCoverUrl(article);
    const author = getAuthorName(article);
    const minutes = getReadingTime(article);

  return (
    <div className="min-h-screen bg-white">
      {loading && (
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-coffee"></div>
            <p className="mt-4 text-slate-600">Loading article...</p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="mx-auto max-w-md p-6 text-center">
            <p className="mb-2 font-serif text-2xl text-slate-900">Article not available</p>
            <p className="mb-8 text-sm text-slate-500">
              {error === 'Article not found'
                ? "This article doesn't exist or has been unpublished."
                : 'The content server may be waking up. Please try again in a minute.'}
            </p>
            <BackLink />
          </div>
        </div>
      )}

      {article && !loading && (
        <article className="mx-auto max-w-5xl py-8 md:py-12">
          <div className="mx-auto mb-8 max-w-3xl">
            <BackLink />
          </div>

          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mx-auto mb-10 max-w-3xl text-center"
          >
            <h1 className="mb-5 font-serif text-4xl leading-tight text-slate-900 md:text-5xl">
              {a.title}
            </h1>
            {a.description && (
              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-slate-600 md:text-xl">
                {a.description}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-slate-500">
              {author && (
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-coffee to-amber-700 text-xs font-bold text-white">
                    {author[0].toUpperCase()}
                  </span>
                  {author}
                </span>
              )}
              {author && <span aria-hidden="true">·</span>}
              <span>{formatArticleDate(article)}</span>
              {minutes && <span aria-hidden="true">·</span>}
              {minutes && <span>{minutes} min read</span>}
              <span aria-hidden="true">·</span>
              <span>Los Angeles, CA</span>
            </div>
          </motion.header>

          {coverUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="mb-12 overflow-hidden rounded-2xl bg-amber-50 md:mb-16"
            >
              <img
                src={coverUrl}
                alt=""
                className="aspect-[16/9] max-h-[480px] w-full object-cover"
              />
            </motion.div>
          )}

          <div
            className="article-body prose prose-slate mx-auto max-w-3xl md:prose-lg
              prose-headings:font-serif prose-headings:font-normal prose-headings:text-slate-900
              prose-h2:mt-12 prose-h2:mb-4 prose-h2:border-b prose-h2:border-amber-100 prose-h2:pb-3
              prose-h3:mt-8
              prose-p:leading-relaxed prose-p:text-slate-700
              prose-a:text-coffee prose-a:underline-offset-2 hover:prose-a:text-coffee-dark
              prose-strong:font-semibold prose-strong:text-slate-900
              prose-li:text-slate-700 prose-li:marker:text-amber-600
              prose-blockquote:border-l-amber-500 prose-blockquote:bg-amber-50/60 prose-blockquote:py-1 prose-blockquote:not-italic prose-blockquote:text-slate-800
              prose-hr:border-slate-200
              prose-th:bg-amber-50 prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:font-semibold prose-th:text-slate-900
              prose-td:px-3 prose-td:py-2 prose-td:align-top"
          >
            {bodyHtml.map((html, index) => (
              <div key={index} dangerouslySetInnerHTML={{ __html: html }} />
            ))}
          </div>

          <div className="mx-auto mt-12 max-w-3xl">
            <BackLink />
          </div>

          <KeepReading currentSlug={a.slug || id} />
        </article>
      )}
    </div>
  )
}
