import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import zenQuotes from '../assets/data/zenQuotes.json'

const useQuoteStore = create(
  persist(
    (set, get) => ({
      allQuotes: zenQuotes,
      favoriteIds: [],
      readIds: [],
      
      // 获取今日禅语
      getDailyQuote: () => {
        const { allQuotes } = get()
        const today = new Date()
        const startDate = new Date('2026-01-01')
        const daysSinceStart = Math.floor((today - startDate) / (1000 * 60 * 60 * 24))
        const index = Math.abs(daysSinceStart) % allQuotes.length
        return allQuotes[index]
      },
      
      // 获取随机禅语
      getRandomQuote: () => {
        const { allQuotes } = get()
        const index = Math.floor(Math.random() * allQuotes.length)
        return allQuotes[index]
      },
      
      // 根据ID获取禅语
      getQuoteById: (id) => {
        const { allQuotes } = get()
        return allQuotes.find((q) => q.id === id)
      },
      
      // 按分类获取禅语
      getQuotesByCategory: (category) => {
        const { allQuotes } = get()
        return allQuotes.filter((q) => q.category === category)
      },
      
      // 搜索禅语
      searchQuotes: (keyword) => {
        const { allQuotes } = get()
        const lower = keyword.toLowerCase()
        return allQuotes.filter(
          (q) =>
            q.text.toLowerCase().includes(lower) ||
            q.author.toLowerCase().includes(lower) ||
            q.translation.toLowerCase().includes(lower) ||
            q.tags.some((t) => t.toLowerCase().includes(lower))
        )
      },
      
      // 切换收藏
      toggleFavorite: (quoteId) => {
        set((state) => {
          const isFavorite = state.favoriteIds.includes(quoteId)
          return {
            favoriteIds: isFavorite
              ? state.favoriteIds.filter((id) => id !== quoteId)
              : [...state.favoriteIds, quoteId],
          }
        })
      },
      
      // 检查是否收藏
      isFavorite: (quoteId) => {
        return get().favoriteIds.includes(quoteId)
      },
      
      // 获取收藏的禅语
      getFavorites: () => {
        const { allQuotes, favoriteIds } = get()
        return allQuotes.filter((q) => favoriteIds.includes(q.id))
      },
      
      // 标记为已读
      markAsRead: (quoteId) => {
        set((state) => ({
          readIds: state.readIds.includes(quoteId)
            ? state.readIds
            : [...state.readIds, quoteId],
        }))
      },
      
      // 获取所有分类
      getCategories: () => {
        const { allQuotes } = get()
        return [...new Set(allQuotes.map((q) => q.category))]
      },
    }),
    {
      name: 'zen-quote-storage',
    }
  )
)

export default useQuoteStore
