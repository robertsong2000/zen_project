import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import dayjs from 'dayjs'

const ACHIEVEMENTS = [
  { id: 'first_meditation', name: '初次冥想', description: '完成第一次冥想', icon: '🌱' },
  { id: 'streak_3', name: '三日精进', description: '连续冥想3天', icon: '🔥' },
  { id: 'streak_7', name: '七日坚持', description: '连续冥想7天', icon: '⭐' },
  { id: 'streak_30', name: '月度修行', description: '连续冥想30天', icon: '🏆' },
  { id: 'total_60', name: '一小时里程', description: '累计冥想60分钟', icon: '⏰' },
  { id: 'total_300', name: '五小时修行', description: '累计冥想300分钟', icon: '🎯' },
  { id: 'total_600', name: '十小时禅者', description: '累计冥想600分钟', icon: '🧘' },
  { id: 'notes_5', name: '勤于记录', description: '写下5篇笔记', icon: '📝' },
  { id: 'notes_20', name: '笔耕不辍', description: '写下20篇笔记', icon: '📚' },
  { id: 'quotes_10', name: '禅语收藏家', description: '收藏10条禅语', icon: '💎' },
]

const useProgressStore = create(
  persist(
    (set, get) => ({
      // 每日记录 { '2026-01-14': { sessions: 2, minutes: 30 } }
      dailyLog: {},
      
      // 成就
      achievements: [],
      
      // 连续天数
      currentStreak: 0,
      longestStreak: 0,
      lastMeditationDate: null,
      
      // 已完成课程
      completedLessons: [],
      completedChapters: {},
      
      // 记录冥想
      logMeditation: (minutes) => {
        const today = dayjs().format('YYYY-MM-DD')
        
        set((state) => {
          const todayLog = state.dailyLog[today] || { sessions: 0, minutes: 0 }
          const newDailyLog = {
            ...state.dailyLog,
            [today]: {
              sessions: todayLog.sessions + 1,
              minutes: todayLog.minutes + minutes,
            },
          }
          
          // 计算连续天数
          let newStreak = state.currentStreak
          const lastDate = state.lastMeditationDate
          
          if (!lastDate) {
            newStreak = 1
          } else {
            const daysDiff = dayjs(today).diff(dayjs(lastDate), 'day')
            if (daysDiff === 0) {
              // 同一天，保持不变
            } else if (daysDiff === 1) {
              newStreak = state.currentStreak + 1
            } else {
              newStreak = 1
            }
          }
          
          return {
            dailyLog: newDailyLog,
            currentStreak: newStreak,
            longestStreak: Math.max(state.longestStreak, newStreak),
            lastMeditationDate: today,
          }
        })
        
        // 检查成就
        get().checkAchievements()
      },
      
      // 标记课程章节完成
      completeChapter: (lessonId, chapterId) => {
        set((state) => {
          const lessonChapters = state.completedChapters[lessonId] || []
          if (lessonChapters.includes(chapterId)) return state
          
          return {
            completedChapters: {
              ...state.completedChapters,
              [lessonId]: [...lessonChapters, chapterId],
            },
          }
        })
      },
      
      // 标记课程完成
      completeLesson: (lessonId) => {
        set((state) => ({
          completedLessons: state.completedLessons.includes(lessonId)
            ? state.completedLessons
            : [...state.completedLessons, lessonId],
        }))
      },
      
      // 检查并解锁成就
      checkAchievements: () => {
        const state = get()
        const newAchievements = [...state.achievements]
        
        // 计算统计数据
        const totalMinutes = Object.values(state.dailyLog).reduce(
          (sum, day) => sum + day.minutes,
          0
        )
        const totalSessions = Object.values(state.dailyLog).reduce(
          (sum, day) => sum + day.sessions,
          0
        )
        
        // 检查各项成就
        const checks = [
          { id: 'first_meditation', condition: totalSessions >= 1 },
          { id: 'streak_3', condition: state.longestStreak >= 3 },
          { id: 'streak_7', condition: state.longestStreak >= 7 },
          { id: 'streak_30', condition: state.longestStreak >= 30 },
          { id: 'total_60', condition: totalMinutes >= 60 },
          { id: 'total_300', condition: totalMinutes >= 300 },
          { id: 'total_600', condition: totalMinutes >= 600 },
        ]
        
        let hasNew = false
        checks.forEach(({ id, condition }) => {
          if (condition && !newAchievements.find((a) => a.id === id)) {
            const achievement = ACHIEVEMENTS.find((a) => a.id === id)
            if (achievement) {
              newAchievements.push({
                ...achievement,
                unlockedAt: Date.now(),
              })
              hasNew = true
            }
          }
        })
        
        if (hasNew) {
          set({ achievements: newAchievements })
        }
      },
      
      // 获取统计数据
      getStats: () => {
        const { dailyLog, currentStreak, longestStreak, achievements, completedLessons } = get()
        
        const totalMinutes = Object.values(dailyLog).reduce(
          (sum, day) => sum + day.minutes,
          0
        )
        const totalSessions = Object.values(dailyLog).reduce(
          (sum, day) => sum + day.sessions,
          0
        )
        const totalDays = Object.keys(dailyLog).length
        
        return {
          totalMinutes,
          totalSessions,
          totalDays,
          currentStreak,
          longestStreak,
          achievementsCount: achievements.length,
          completedLessonsCount: completedLessons.length,
        }
      },
      
      // 获取最近30天数据（用于图表）
      getLast30DaysData: () => {
        const { dailyLog } = get()
        const data = []
        
        for (let i = 29; i >= 0; i--) {
          const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
          const log = dailyLog[date] || { sessions: 0, minutes: 0 }
          data.push({
            date,
            shortDate: dayjs(date).format('MM/DD'),
            minutes: log.minutes,
            sessions: log.sessions,
          })
        }
        
        return data
      },
      
      // 获取所有成就（包括未解锁的）
      getAllAchievements: () => {
        const { achievements } = get()
        return ACHIEVEMENTS.map((a) => {
          const unlocked = achievements.find((ua) => ua.id === a.id)
          return {
            ...a,
            unlocked: !!unlocked,
            unlockedAt: unlocked?.unlockedAt,
          }
        })
      },
    }),
    {
      name: 'zen-progress-storage',
    }
  )
)

export default useProgressStore
