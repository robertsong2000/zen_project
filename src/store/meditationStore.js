import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useMeditationStore = create(
  persist(
    (set, get) => ({
      // 当前会话状态
      currentSession: null,
      isActive: false,
      isPaused: false,
      elapsed: 0,
      
      // 会话历史
      sessions: [],
      
      // 统计数据
      totalMinutes: 0,
      totalSessions: 0,
      
      // 开始新会话
      startSession: (config) => {
        const session = {
          id: Date.now().toString(),
          startTime: Date.now(),
          duration: config.duration, // 分钟
          guideType: config.guideType || 'none',
          backgroundMusic: config.backgroundMusic || 'none',
          completed: false,
        }
        set({
          currentSession: session,
          isActive: true,
          isPaused: false,
          elapsed: 0,
        })
      },
      
      // 更新已过时间
      updateElapsed: (seconds) => {
        set({ elapsed: seconds })
      },
      
      // 暂停会话
      pauseSession: () => {
        set({ isPaused: true })
      },
      
      // 恢复会话
      resumeSession: () => {
        set({ isPaused: false })
      },
      
      // 结束会话
      endSession: (completed = true) => {
        const { currentSession, sessions, elapsed } = get()
        if (!currentSession) return
        
        const actualMinutes = Math.floor(elapsed / 60)
        const finishedSession = {
          ...currentSession,
          endTime: Date.now(),
          actualDuration: actualMinutes,
          completed,
        }
        
        set((state) => ({
          currentSession: null,
          isActive: false,
          isPaused: false,
          elapsed: 0,
          sessions: [finishedSession, ...state.sessions],
          totalMinutes: state.totalMinutes + actualMinutes,
          totalSessions: state.totalSessions + 1,
        }))
        
        return finishedSession
      },
      
      // 取消会话
      cancelSession: () => {
        set({
          currentSession: null,
          isActive: false,
          isPaused: false,
          elapsed: 0,
        })
      },
      
      // 获取今日冥想统计
      getTodayStats: () => {
        const { sessions } = get()
        const today = new Date().toDateString()
        const todaySessions = sessions.filter(
          (s) => new Date(s.startTime).toDateString() === today
        )
        return {
          count: todaySessions.length,
          minutes: todaySessions.reduce((sum, s) => sum + (s.actualDuration || 0), 0),
        }
      },
    }),
    {
      name: 'zen-meditation-storage',
    }
  )
)

export default useMeditationStore
