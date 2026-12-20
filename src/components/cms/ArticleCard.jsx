import React from 'react'
import { FaArrowRight } from 'react-icons/fa6'
import { unwrap, getCoverUrl, getReadingTime, formatArticleDate } from './articleUtils'

// One card per article. The whole card is a single button, so it can be
// clicked or tapped anywhere and reached with the keyboard.
// Width comes from the parent: a grid cell on /blog, a fixed-width slot in
// the home page's horizontal scroller.
export default function ArticleCard({ data, onClick }) {
  const a = unwrap(data);
  const coverUrl = getCoverUrl(data);
  const minutes = getReadingTime(data);
  const date = formatArticleDate(data, { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <button
      type="button"
      onClick={() => onClick(a.slug)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-coffee/30 hover:shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-coffee/20"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-amber-50">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-amber-100 to-coffee-light/40" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="mb-3 flex flex-wrap items-center gap-x-2 text-xs font-medium uppercase tracking-wide text-coffee-light">
          {date && <span>{date}</span>}
          {date && minutes && <span aria-hidden="true">·</span>}
          {minutes && <span>{minutes} min read</span>}
        </p>
        <h2 className="mb-3 font-serif text-xl leading-snug text-slate-900 transition-colors duration-200 group-hover:text-coffee">
          {a.title}
        </h2>
        {a.description && (
          <p className="mb-6 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {a.description}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-coffee">
          Read article
          <FaArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  )
}
