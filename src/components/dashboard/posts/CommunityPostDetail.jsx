import React, { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { doc, updateDoc, increment } from 'firebase/firestore'
import { db } from '../../../lib/firebase/firebase'
import { FaRegCommentDots, FaHeart, FaEye, FaShareNodes, FaArrowLeft } from 'react-icons/fa6'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useFetchFirestore } from '../../../hooks/useFetchFirestore'

const pageBg = "min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30"

function BackLink() {
  return (
    <Link
      to="/community"
      className="inline-flex items-center gap-2 text-sm font-medium text-coffee-light hover:text-coffee transition-colors"
    >
      <FaArrowLeft className="w-3 h-3" />
      Back to community
    </Link>
  )
}

// "Today", "Yesterday", "3 days ago", then a plain date after a week.
const formatDate = (timestamp) => {
  if (!timestamp?.toDate) return "—"
  const date = timestamp.toDate()
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) return "Today"
  if (diffDays === 1) return "Yesterday"
  if (diffDays < 7) return `${diffDays} days ago`
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export default function CommunityPostDetail() {
  const { postId } = useParams();

  const { data: post, loading } = useFetchFirestore(
    "community_posts",
    postId,
    [],
    [postId]
  );

  // Count one view per post per page visit
  const countedPostId = useRef(null);
  useEffect(() => {
    if (!post || countedPostId.current === postId) return;
    countedPostId.current = postId;
    updateDoc(doc(db, "community_posts", postId), { viewCount: increment(1) })
      .catch((error) => console.error("Error incrementing view count:", error));
  }, [postId, post])

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: post?.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (error) {
      // Closing the share sheet rejects the promise; that isn't an error
      if (error?.name !== "AbortError") toast.error("Couldn't share this post");
    }
  }

  if (loading) {
    return (
      <div className={`${pageBg} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-coffee border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading post...</p>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className={`${pageBg} flex items-center justify-center`}>
        <div className="text-center">
          <p className="text-slate-900 font-serif text-2xl mb-2">Post not found</p>
          <p className="text-slate-500 mb-8">It may have been deleted by its author.</p>
          <BackLink />
        </div>
      </div>
    )
  }

  return (
    <div className={`${pageBg} py-8`}>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <BackLink />
        </div>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 md:p-10"
        >
          {/* Author and date */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 shrink-0 rounded-full bg-gradient-to-br from-coffee to-amber-700 flex items-center justify-center">
              <span className="text-white font-bold">
                {(post.userName || "A")[0].toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900 truncate">{post.userName || "Anonymous"}</p>
              <p className="text-sm text-slate-500">{formatDate(post.createdAt)}</p>
            </div>
          </div>

          <h1 className="font-serif text-3xl md:text-4xl text-slate-900 mb-6 leading-tight break-words">
            {post.title}
          </h1>

          {/* Keeps the author's line breaks; long words or links wrap instead of overflowing */}
          <div className="text-slate-700 text-base md:text-lg leading-relaxed whitespace-pre-line break-words mb-8">
            {post.content}
          </div>

          {/* Engagement */}
          <div className="flex items-center gap-6 pt-5 border-t border-slate-200 text-slate-500">
            <span className="flex items-center gap-2" title="Likes">
              <FaHeart className="w-4 h-4" />
              <span className="font-medium">{post.likeCount ?? post.likes?.length ?? 0}</span>
            </span>
            <span className="flex items-center gap-2" title="Replies">
              <FaRegCommentDots className="w-4 h-4" />
              <span className="font-medium">{post.commentCount ?? 0}</span>
            </span>
            <span className="flex items-center gap-2 text-sm" title="Views">
              <FaEye className="w-4 h-4" />
              <span>{post.viewCount ?? 0}</span>
            </span>
            <button
              type="button"
              onClick={handleShare}
              className="ml-auto flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-coffee transition-colors"
            >
              <FaShareNodes className="w-4 h-4" />
              Share
            </button>
          </div>
        </motion.article>
      </div>
    </div>
  )
}
