import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useQuoteStore from '../../store/quoteStore'

export default function DailyQuote() {
  const { getDailyQuote, getRandomQuote, toggleFavorite, isFavorite, getFavorites, getCategories, getQuotesByCategory } = useQuoteStore()
  
  const [activeTab, setActiveTab] = useState('today')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [currentQuote, setCurrentQuote] = useState(null)
  
  const dailyQuote = getDailyQuote()
  const favorites = getFavorites()
  const categories = getCategories()
  
  const displayQuote = currentQuote || dailyQuote

  const handleNewQuote = () => {
    setCurrentQuote(getRandomQuote())
  }

  const handleCopyQuote = () => {
    if (displayQuote) {
      navigator.clipboard.writeText(`${displayQuote.text}\n—— ${displayQuote.author}`)
    }
  }

  const filteredQuotes = selectedCategory 
    ? getQuotesByCategory(selectedCategory)
    : []

  return (
    <div className="page-container">
      {/* Tab 切换 */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex bg-zen-ink-100 rounded-lg p-1">
          {[
            { id: 'today', label: '今日禅语' },
            { id: 'favorites', label: '我的收藏' },
            { id: 'browse', label: '浏览全部' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                setCurrentQuote(null)
                setSelectedCategory(null)
              }}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-zen-ink-800 shadow-sm'
                  : 'text-zen-ink-500 hover:text-zen-ink-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* 今日禅语 */}
        {activeTab === 'today' && displayQuote && (
          <motion.div
            key="today"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-3xl mx-auto"
          >
            <div className="card bg-gradient-to-br from-zen-paper to-zen-paper-warm p-8 md:p-12 text-center">
              <div className="mb-8">
                <span className="inline-block px-3 py-1 bg-zen-ink-100 text-zen-ink-500 text-xs rounded-full">
                  {displayQuote.category}
                </span>
              </div>
              
              <blockquote className="text-2xl md:text-3xl lg:text-4xl font-heading text-zen-ink-800 leading-relaxed mb-6">
                "{displayQuote.text}"
              </blockquote>
              
              <p className="text-zen-ink-500 mb-6">—— {displayQuote.author}</p>
              
              {displayQuote.translation && (
                <p className="text-zen-ink-400 text-sm max-w-xl mx-auto mb-8 leading-relaxed">
                  {displayQuote.translation}
                </p>
              )}
              
              <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
                {displayQuote.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-zen-ink-50 text-zen-ink-500 text-xs rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => toggleFavorite(displayQuote.id)}
                  className={`p-3 rounded-full transition-colors ${
                    isFavorite(displayQuote.id)
                      ? 'bg-zen-vermillion text-white'
                      : 'bg-zen-ink-100 text-zen-ink-500 hover:bg-zen-ink-200'
                  }`}
                  title={isFavorite(displayQuote.id) ? '取消收藏' : '收藏'}
                >
                  <svg className="w-5 h-5" fill={isFavorite(displayQuote.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>
                <button
                  onClick={handleCopyQuote}
                  className="p-3 rounded-full bg-zen-ink-100 text-zen-ink-500 hover:bg-zen-ink-200 transition-colors"
                  title="复制"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
                <button
                  onClick={handleNewQuote}
                  className="p-3 rounded-full bg-zen-ink-100 text-zen-ink-500 hover:bg-zen-ink-200 transition-colors"
                  title="换一条"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* 收藏列表 */}
        {activeTab === 'favorites' && (
          <motion.div
            key="favorites"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            {favorites.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-zen-ink-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-zen-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <p className="text-zen-ink-500">还没有收藏的禅语</p>
                <p className="text-zen-ink-400 text-sm mt-2">在今日禅语中点击心形图标收藏</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {favorites.map((quote) => (
                  <div key={quote.id} className="card p-6">
                    <p className="text-lg font-heading text-zen-ink-800 mb-2">"{quote.text}"</p>
                    <p className="text-zen-ink-500 text-sm mb-3">—— {quote.author}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zen-ink-400">{quote.category}</span>
                      <button
                        onClick={() => toggleFavorite(quote.id)}
                        className="text-zen-vermillion hover:text-zen-vermillion-dark transition-colors"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* 浏览全部 */}
        {activeTab === 'browse' && (
          <motion.div
            key="browse"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto"
          >
            {/* 分类筛选 */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full text-sm transition-colors ${
                  !selectedCategory
                    ? 'bg-zen-ink-800 text-zen-paper'
                    : 'bg-zen-ink-100 text-zen-ink-600 hover:bg-zen-ink-200'
                }`}
              >
                全部
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm transition-colors ${
                    selectedCategory === category
                      ? 'bg-zen-ink-800 text-zen-paper'
                      : 'bg-zen-ink-100 text-zen-ink-600 hover:bg-zen-ink-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* 禅语列表 */}
            <div className="grid gap-4">
              {(selectedCategory ? filteredQuotes : useQuoteStore.getState().allQuotes.slice(0, 20)).map((quote) => (
                <div key={quote.id} className="card p-6 hover:shadow-zen-lg transition-shadow">
                  <p className="text-lg font-heading text-zen-ink-800 mb-2">"{quote.text}"</p>
                  <p className="text-zen-ink-500 text-sm mb-3">—— {quote.author}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-1 bg-zen-ink-100 text-zen-ink-500 rounded">{quote.category}</span>
                    </div>
                    <button
                      onClick={() => toggleFavorite(quote.id)}
                      className={`transition-colors ${
                        isFavorite(quote.id)
                          ? 'text-zen-vermillion'
                          : 'text-zen-ink-300 hover:text-zen-vermillion'
                      }`}
                    >
                      <svg className="w-5 h-5" fill={isFavorite(quote.id) ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
