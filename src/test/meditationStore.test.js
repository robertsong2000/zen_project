import { describe, it, expect, beforeEach } from 'vitest'
import { act } from '@testing-library/react'
import useMeditationStore from '../store/meditationStore'

describe('meditationStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useMeditationStore.setState({
      currentSession: null,
      isActive: false,
      isPaused: false,
      elapsed: 0,
      sessions: [],
      totalMinutes: 0,
      totalSessions: 0,
    })
  })

  describe('startSession', () => {
    it('应该正确开始一个新会话', () => {
      const config = {
        duration: 10,
        guideType: 'breathing',
        backgroundMusic: 'zen',
      }

      act(() => {
        useMeditationStore.getState().startSession(config)
      })

      const state = useMeditationStore.getState()
      expect(state.isActive).toBe(true)
      expect(state.isPaused).toBe(false)
      expect(state.elapsed).toBe(0)
      expect(state.currentSession).toBeDefined()
      expect(state.currentSession.duration).toBe(10)
      expect(state.currentSession.guideType).toBe('breathing')
    })
  })

  describe('pauseSession / resumeSession', () => {
    it('应该正确暂停和恢复会话', () => {
      // 先开始会话
      act(() => {
        useMeditationStore.getState().startSession({ duration: 10 })
      })

      expect(useMeditationStore.getState().isPaused).toBe(false)

      // 暂停
      act(() => {
        useMeditationStore.getState().pauseSession()
      })

      expect(useMeditationStore.getState().isPaused).toBe(true)

      // 恢复
      act(() => {
        useMeditationStore.getState().resumeSession()
      })

      expect(useMeditationStore.getState().isPaused).toBe(false)
    })
  })

  describe('updateElapsed', () => {
    it('应该正确更新已过时间', () => {
      act(() => {
        useMeditationStore.getState().startSession({ duration: 10 })
        useMeditationStore.getState().updateElapsed(60)
      })

      expect(useMeditationStore.getState().elapsed).toBe(60)
    })
  })

  describe('endSession', () => {
    it('应该正确结束会话并记录', () => {
      act(() => {
        useMeditationStore.getState().startSession({ duration: 10 })
        useMeditationStore.getState().updateElapsed(300) // 5分钟
      })

      let finishedSession
      act(() => {
        finishedSession = useMeditationStore.getState().endSession(true)
      })

      const state = useMeditationStore.getState()
      expect(state.isActive).toBe(false)
      expect(state.currentSession).toBeNull()
      expect(state.sessions).toHaveLength(1)
      expect(state.totalSessions).toBe(1)
      expect(state.totalMinutes).toBe(5)
      expect(finishedSession.completed).toBe(true)
    })

    it('未完成的会话应该标记为未完成', () => {
      act(() => {
        useMeditationStore.getState().startSession({ duration: 10 })
        useMeditationStore.getState().updateElapsed(120) // 2分钟
      })

      let finishedSession
      act(() => {
        finishedSession = useMeditationStore.getState().endSession(false)
      })

      expect(finishedSession.completed).toBe(false)
    })
  })

  describe('cancelSession', () => {
    it('应该取消会话而不记录', () => {
      act(() => {
        useMeditationStore.getState().startSession({ duration: 10 })
        useMeditationStore.getState().cancelSession()
      })

      const state = useMeditationStore.getState()
      expect(state.isActive).toBe(false)
      expect(state.currentSession).toBeNull()
      expect(state.sessions).toHaveLength(0)
    })
  })

  describe('getTodayStats', () => {
    it('应该返回今日统计', () => {
      const today = new Date().toDateString()
      
      // 模拟今天的会话
      useMeditationStore.setState({
        sessions: [
          { startTime: Date.now(), actualDuration: 10 },
          { startTime: Date.now(), actualDuration: 15 },
        ],
      })

      const stats = useMeditationStore.getState().getTodayStats()
      expect(stats.count).toBe(2)
      expect(stats.minutes).toBe(25)
    })
  })
})
