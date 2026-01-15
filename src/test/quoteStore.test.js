import { describe, it, expect, beforeEach } from 'vitest'
import { act } from '@testing-library/react'
import useQuoteStore from '../store/quoteStore'

describe('quoteStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useQuoteStore.setState({
      favoriteIds: [],
      readIds: [],
    })
  })

  describe('getDailyQuote', () => {
    it('应该返回一条禅语', () => {
      const quote = useQuoteStore.getState().getDailyQuote()
      expect(quote).toBeDefined()
      expect(quote).toHaveProperty('id')
      expect(quote).toHaveProperty('text')
      expect(quote).toHaveProperty('author')
    })

    it('同一天应该返回相同的禅语', () => {
      const quote1 = useQuoteStore.getState().getDailyQuote()
      const quote2 = useQuoteStore.getState().getDailyQuote()
      expect(quote1.id).toBe(quote2.id)
    })
  })

  describe('getRandomQuote', () => {
    it('应该返回一条禅语', () => {
      const quote = useQuoteStore.getState().getRandomQuote()
      expect(quote).toBeDefined()
      expect(quote).toHaveProperty('id')
      expect(quote).toHaveProperty('text')
    })
  })

  describe('toggleFavorite', () => {
    it('应该添加收藏', () => {
      const { toggleFavorite, isFavorite } = useQuoteStore.getState()
      
      expect(isFavorite(1)).toBe(false)
      
      act(() => {
        toggleFavorite(1)
      })
      
      expect(useQuoteStore.getState().isFavorite(1)).toBe(true)
    })

    it('应该取消收藏', () => {
      useQuoteStore.setState({ favoriteIds: [1] })
      
      expect(useQuoteStore.getState().isFavorite(1)).toBe(true)
      
      act(() => {
        useQuoteStore.getState().toggleFavorite(1)
      })
      
      expect(useQuoteStore.getState().isFavorite(1)).toBe(false)
    })
  })

  describe('getFavorites', () => {
    it('应该返回收藏的禅语列表', () => {
      useQuoteStore.setState({ favoriteIds: [1, 2, 3] })
      
      const favorites = useQuoteStore.getState().getFavorites()
      
      expect(favorites).toHaveLength(3)
      expect(favorites.map(q => q.id)).toEqual([1, 2, 3])
    })

    it('没有收藏时应该返回空数组', () => {
      const favorites = useQuoteStore.getState().getFavorites()
      expect(favorites).toHaveLength(0)
    })
  })

  describe('searchQuotes', () => {
    it('应该根据文本搜索禅语', () => {
      const results = useQuoteStore.getState().searchQuotes('菩提')
      expect(results.length).toBeGreaterThan(0)
      expect(results[0].text).toContain('菩提')
    })

    it('搜索不存在的内容应该返回空数组', () => {
      const results = useQuoteStore.getState().searchQuotes('xyz123不存在的内容')
      expect(results).toHaveLength(0)
    })
  })

  describe('getCategories', () => {
    it('应该返回所有分类', () => {
      const categories = useQuoteStore.getState().getCategories()
      expect(categories.length).toBeGreaterThan(0)
      expect(Array.isArray(categories)).toBe(true)
    })
  })
})
