import { describe, it, expect, beforeEach } from 'vitest'
import { act } from '@testing-library/react'
import useProgressStore from '../store/progressStore'
import dayjs from 'dayjs'

describe('progressStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useProgressStore.setState({
      dailyLog: {},
      achievements: [],
      currentStreak: 0,
      longestStreak: 0,
      lastMeditationDate: null,
      completedLessons: [],
      completedChapters: {},
    })
  })

  describe('logMeditation', () => {
    it('应该记录冥想并更新统计', () => {
      const today = dayjs().format('YYYY-MM-DD')

      act(() => {
        useProgressStore.getState().logMeditation(10)
      })

      const state = useProgressStore.getState()
      expect(state.dailyLog[today]).toBeDefined()
      expect(state.dailyLog[today].sessions).toBe(1)
      expect(state.dailyLog[today].minutes).toBe(10)
      expect(state.currentStreak).toBe(1)
      expect(state.lastMeditationDate).toBe(today)
    })

    it('同一天多次冥想应该累加', () => {
      act(() => {
        useProgressStore.getState().logMeditation(10)
        useProgressStore.getState().logMeditation(15)
      })

      const today = dayjs().format('YYYY-MM-DD')
      const state = useProgressStore.getState()
      expect(state.dailyLog[today].sessions).toBe(2)
      expect(state.dailyLog[today].minutes).toBe(25)
      expect(state.currentStreak).toBe(1) // 同一天不增加连续天数
    })
  })

  describe('completeChapter', () => {
    it('应该标记章节完成', () => {
      act(() => {
        useProgressStore.getState().completeChapter('lesson-1', 'chapter-1')
      })

      const state = useProgressStore.getState()
      expect(state.completedChapters['lesson-1']).toContain('chapter-1')
    })

    it('不应该重复标记', () => {
      act(() => {
        useProgressStore.getState().completeChapter('lesson-1', 'chapter-1')
        useProgressStore.getState().completeChapter('lesson-1', 'chapter-1')
      })

      const state = useProgressStore.getState()
      expect(state.completedChapters['lesson-1'].length).toBe(1)
    })
  })

  describe('completeLesson', () => {
    it('应该标记课程完成', () => {
      act(() => {
        useProgressStore.getState().completeLesson('lesson-1')
      })

      expect(useProgressStore.getState().completedLessons).toContain('lesson-1')
    })
  })

  describe('getStats', () => {
    it('应该返回正确的统计数据', () => {
      const today = dayjs().format('YYYY-MM-DD')
      const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

      useProgressStore.setState({
        dailyLog: {
          [today]: { sessions: 2, minutes: 30 },
          [yesterday]: { sessions: 1, minutes: 15 },
        },
        currentStreak: 2,
        longestStreak: 5,
        achievements: [{ id: 'first' }],
        completedLessons: ['lesson-1'],
      })

      const stats = useProgressStore.getState().getStats()
      expect(stats.totalMinutes).toBe(45)
      expect(stats.totalSessions).toBe(3)
      expect(stats.totalDays).toBe(2)
      expect(stats.currentStreak).toBe(2)
      expect(stats.longestStreak).toBe(5)
      expect(stats.achievementsCount).toBe(1)
      expect(stats.completedLessonsCount).toBe(1)
    })
  })

  describe('getLast30DaysData', () => {
    it('应该返回30天的数据', () => {
      const data = useProgressStore.getState().getLast30DaysData()
      expect(data).toHaveLength(30)
      expect(data[0]).toHaveProperty('date')
      expect(data[0]).toHaveProperty('minutes')
      expect(data[0]).toHaveProperty('sessions')
    })

    it('应该包含正确的日期格式', () => {
      const data = useProgressStore.getState().getLast30DaysData()
      const lastDay = data[data.length - 1]
      expect(lastDay.date).toBe(dayjs().format('YYYY-MM-DD'))
    })
  })

  describe('getAllAchievements', () => {
    it('应该返回所有成就及解锁状态', () => {
      useProgressStore.setState({
        achievements: [{ id: 'first_meditation', unlockedAt: Date.now() }],
      })

      const achievements = useProgressStore.getState().getAllAchievements()
      expect(achievements.length).toBeGreaterThan(0)
      
      const firstMeditation = achievements.find(a => a.id === 'first_meditation')
      expect(firstMeditation.unlocked).toBe(true)

      const streak7 = achievements.find(a => a.id === 'streak_7')
      expect(streak7.unlocked).toBe(false)
    })
  })

  describe('checkAchievements', () => {
    it('应该在满足条件时解锁成就', () => {
      useProgressStore.setState({
        dailyLog: {
          [dayjs().format('YYYY-MM-DD')]: { sessions: 1, minutes: 10 },
        },
      })

      act(() => {
        useProgressStore.getState().checkAchievements()
      })

      const achievements = useProgressStore.getState().achievements
      const firstMeditation = achievements.find(a => a.id === 'first_meditation')
      expect(firstMeditation).toBeDefined()
    })

    it('应该解锁时长成就', () => {
      useProgressStore.setState({
        dailyLog: {
          'day1': { sessions: 1, minutes: 70 },
        },
      })

      act(() => {
        useProgressStore.getState().checkAchievements()
      })

      const achievements = useProgressStore.getState().achievements
      const total60 = achievements.find(a => a.id === 'total_60')
      expect(total60).toBeDefined()
    })
  })
})
