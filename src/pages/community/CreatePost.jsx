import React, {useState} from 'react'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase/firebase';
import { useAuth } from '../../hooks/useAuth';
import { motion } from 'framer-motion';
import { FaPaperPlane } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const TITLE_MAX = 100;
const CONTENT_MAX = 2000;

export default function CreatePost() {

  //TODOS: implmenet delete or edit button 
  
    /*
        this page is only for users  
        title
        content
        submit button
        onsubmit => addDoc() to fireStore "posts" collection
    */
   
  const [ title, setTitle ] = useState("");
  const [content, setContent ] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { currentUser } = useAuth();

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !title.trim() || !content.trim()) return;
    setSubmitting(true);

    try {
      const docRef = await addDoc(collection(db, "community_posts"), {
        title: title.trim(),
        content: content.trim(),
        userName: currentUser.displayName,
        userId: currentUser.uid,
        createdAt:serverTimestamp(),
        updatedAt:serverTimestamp(),
        // future features
        likes: [],
        imgUrl: "",
        tags: [],
        userAvatar: "",
        commentCount: 0,
        viewCount: 0, 
      });
      toast.success("Post published");

      // clear form
      setTitle("");
      setContent("");
      navigate(`/community/${docRef.id}`)

    } catch (error){
      console.error("Error: ", error)
      toast.error("Your post couldn't be published. Please try again.")
      setSubmitting(false);
    }  }

    
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-amber-50/30 py-10">
      <div className="max-w-4xl mx-auto">
        {/* page title */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-coffee text-center mb-3">
            Share Your Thoughts
          </h1>
          <p className="text-slate-600 text-center text-lg">
            Write something meaningful to share with the community
          </p>
        </motion.div>

        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          onSubmit = {handleSubmit}
          className="bg-white rounded-2xl shadow-xl border border-slate-100 p-5 sm:p-8 md:p-10"
        >
          {/* Title Input */}
          <div className="mb-8">
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide"
            >
              Post Title
            </label>
            <input 
              id="title"
              type="text"
              name="title"
              maxLength={TITLE_MAX}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full px-5 py-4 text-lg border-2 border-slate-200 rounded-xl focus:outline-none focus:border-coffee focus:ring-4 focus:ring-coffee/10 transition-all duration-200 bg-slate-50/50 hover:bg-white"
            />
            <p className="text-xs text-slate-400 mt-2 ml-1">
              {title.length}/{TITLE_MAX} characters
            </p>
          </div>

          {/* Content Textarea */}
          <div className="mb-8">
            <label
              htmlFor="content"
              className="block text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide"
            >
              Your Story
            </label>
            <textarea 
              id="content"
              maxLength={CONTENT_MAX}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts, experiences, or ideas with the community..."
              rows={14}
              className="w-full px-5 py-4 text-base border-2 border-slate-200 rounded-xl focus:outline-none focus:border-coffee focus:ring-4 focus:ring-coffee/10 transition-all duration-200 resize-y min-h-[300px] bg-slate-50/50 hover:bg-white leading-relaxed"
            />
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-slate-400 ml-1">
                {content.length}/{CONTENT_MAX} characters
              </p>
              <p className="text-xs text-slate-400">
                {content.split(/\s+/).filter(word => word.length > 0).length} words
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 sm:gap-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate("/community")}
              className="px-8 py-3 text-slate-600 border-2 border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 font-medium hover:shadow-md"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              disabled={submitting || !title.trim() || !content.trim()}
              className="group relative justify-center px-10 py-3.5 bg-gradient-to-r from-coffee to-amber-700 text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:translate-y-0 transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-coffee/30 flex items-center gap-2"
            >
              <span>{submitting ? "Publishing..." : "Publish Post"}</span>
              <FaPaperPlane className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
            </motion.button>
          </div>
        </motion.form>
      </div>
    </div>
  )
}
