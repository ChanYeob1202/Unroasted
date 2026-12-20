import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion';
import { FaRegCommentDots, FaPlus, FaArrowRight, FaEye } from "react-icons/fa6";
import { useFetchFirestore } from '../../hooks/useFetchFirestore';
import { orderBy, limit } from 'firebase/firestore';

// On md+ screens posts read as a table; on phones each post is a stacked card.
const desktopGrid = 'md:grid md:grid-cols-[minmax(0,2.5fr)_minmax(0,1fr)_minmax(0,1fr)_7rem] md:items-center md:gap-x-6';

const formatDate = (timestamp) =>
  timestamp?.toDate
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(timestamp.toDate())
    : "—";

function RowSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 md:px-6">
      <div className="mb-2 h-4 w-2/3 animate-pulse rounded bg-slate-100" />
      <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
    </div>
  );
}

export default function Community() {
    const navigate = useNavigate();

    const { data: postsData, loading, error, refetch } = useFetchFirestore(
        "community_posts",
        null,
        [orderBy("createdAt", "desc"), limit(20)]
    );
    const posts = postsData || [];

  return (
    <section className='min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30 py-10'>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-coffee mb-3">
              Community
            </h1>
            <p className="text-slate-600 text-lg max-w-xl">
              Questions, recipes and stories from people who love coffee. Ask about a
              shot that won't dial in, or share what's in your grinder this week.
            </p>
          </div>
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/create-post")}
            className="group inline-flex items-center justify-center gap-2 self-start whitespace-nowrap px-6 py-3 bg-gradient-to-r from-coffee to-amber-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-coffee/30 transition-all duration-300 md:self-auto"
          >
            <FaPlus className="w-4 h-4" />
            <span>Write a Post</span>
            <FaArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
          </motion.button>
        </motion.div>

        {/* Column headings (desktop only) */}
        {!error && (loading || posts.length > 0) && (
          <div className={`hidden ${desktopGrid} mb-3 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500`}>
            <span>Title</span>
            <span>Author</span>
            <span>Posted</span>
            <span className="text-right">Replies</span>
          </div>
        )}

        <div className="space-y-3">
          {loading && Array.from({ length: 5 }, (_, i) => <RowSkeleton key={i} />)}

          {!loading && error && (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-700 font-medium mb-4">Posts couldn't be loaded.</p>
              <button
                type="button"
                onClick={refetch}
                className="px-5 py-2.5 rounded-lg border border-coffee/40 text-coffee font-medium hover:bg-coffee hover:text-white transition-colors"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-700 text-lg font-medium mb-2">No posts yet.</p>
              <p className="text-slate-500 mb-6">Start the first conversation.</p>
              <button
                type="button"
                onClick={() => navigate("/create-post")}
                className="px-5 py-2.5 rounded-lg bg-coffee text-white font-medium hover:bg-coffee-dark transition-colors"
              >
                Write a post
              </button>
            </div>
          )}

          {!loading && !error && posts.map((post, index) => (
            <motion.button
              type="button"
              key={post.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index, 10) * 0.04 }}
              onClick={() => navigate(`/community/${post.id}`)}
              className={`group block w-full text-left ${desktopGrid} rounded-xl px-5 py-4 md:px-6 bg-white border border-slate-200 hover:border-coffee/30 hover:shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-coffee/20 transition-all duration-200`}
            >
              <span className="block min-w-0">
                <span className="block font-semibold text-slate-900 group-hover:text-coffee transition-colors duration-200 truncate">
                  {post.title}
                </span>
                {post.content && (
                  <span className="mt-1 block text-sm text-slate-500 line-clamp-1 break-words">
                    {post.content}
                  </span>
                )}
              </span>

              {/* Phones: author, date and counts on one line under the title */}
              <span className="mt-3 flex items-center gap-3 text-sm text-slate-500 md:hidden">
                <span className="font-medium text-slate-600 truncate">{post.userName || "Anonymous"}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{formatDate(post.createdAt)}</span>
                <span className="ml-auto flex items-center gap-1.5 whitespace-nowrap">
                  <FaRegCommentDots className="w-4 h-4" />
                  {post.commentCount ?? 0}
                </span>
              </span>

              {/* Desktop columns */}
              <span className="hidden md:block text-slate-600 font-medium truncate">{post.userName || "Anonymous"}</span>
              <span className="hidden md:block text-slate-500 text-sm">{formatDate(post.createdAt)}</span>
              <span className="hidden md:flex items-center justify-end gap-3 text-slate-500 text-sm">
                <span className="flex items-center gap-1.5" title="Views">
                  <FaEye className="w-3.5 h-3.5" />
                  {post.viewCount ?? 0}
                </span>
                <span className="flex items-center gap-1.5" title="Replies">
                  <FaRegCommentDots className="w-4 h-4" />
                  {post.commentCount ?? 0}
                </span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
