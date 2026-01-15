import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import useProgressStore from '../../store/progressStore'
import useNotesStore from '../../store/notesStore'
import useQuoteStore from '../../store/quoteStore'
import dayjs from 'dayjs'

export default function Progress() {
  const { getStats, getLast30DaysData, getAllAchievements, dailyLog, currentStreak } = useProgressStore()
  const notesCount = useNotesStore((state) => state.notes.length)
  const favoritesCount = useQuoteStore((state) => state.favoriteIds.length)
  
  const stats = getStats()
  const chartData = getLast30DaysData()
  const achievements = getAllAchievements()

  // 生成日历数据（最近30天）
  const calendarData = []
  for (let i = 29; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day')
    const dateStr = date.format('YYYY-MM-DD')
    const log = dailyLog[dateStr]
    calendarData.push({
      date: dateStr,
      day: date.format('DD'),
      weekday: date.day(),
      minutes: log?.minutes || 0,
      sessions: log?.sessions || 0,
    })
  }

  const getIntensityClass = (minutes) => {
    if (minutes === 0) return 'bg-zen-ink-100'
    if (minutes < 10) return 'bg-zen-bamboo/30'
    if (minutes < 20) return 'bg-zen-bamboo/50'
    if (minutes < 30) return 'bg-zen-bamboo/70'
    return 'bg-zen-bamboo'
  }

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="section-title text-center">修行进度</h1>
        <p className="text-zen-ink-500 text-center mb-12">
          记录你的每一步成长
        </p>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className="card p-6 text-center">
            <p className="text-4xl font-bold text-zen-bamboo mb-2">{stats.totalSessions}</p>
            <p className="text-zen-ink-500 text-sm">冥想次数</p>
          </div>
          <div className="card p-6 text-center">
            <p className="text-4xl font-bold text-zen-bamboo mb-2">{stats.totalMinutes}</p>
            <p className="text-zen-ink-500 text-sm">累计分钟</p>
          </div>
          <div className="card p-6 text-center">
            <p className="text-4xl font-bold text-zen-vermillion mb-2">{currentStreak}</p>
            <p className="text-zen-ink-500 text-sm">连续天数</p>
          </div>
          <div className="card p-6 text-center">
            <p className="text-4xl font-bold text-zen-gold mb-2">{stats.longestStreak}</p>
            <p className="text-zen-ink-500 text-sm">最长连续</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* 冥想趋势图 */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-zen-ink-800 mb-6">近30天冥想时长</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7a9d7a" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7a9d7a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fontSize: 10, fill: '#808080' }}
                    tickLine={false}
                    axisLine={false}
                    interval={4}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#808080' }}
                    tickLine={false}
                    axisLine={false}
                    width={30}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e8e8e8',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`${value} 分钟`, '冥想时长']}
                  />
                  <Area
                    type="monotone"
                    dataKey="minutes"
                    stroke="#7a9d7a"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorMinutes)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 打卡日历 */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-zen-ink-800 mb-6">打卡日历</h2>
            <div className="grid grid-cols-7 gap-2">
              {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
                <div key={day} className="text-center text-xs text-zen-ink-400 mb-2">
                  {day}
                </div>
              ))}
              {/* 填充空白格子 */}
              {Array(calendarData[0]?.weekday || 0).fill(null).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {calendarData.map((day) => (
                <div
                  key={day.date}
                  className={`aspect-square rounded-lg flex items-center justify-center text-xs transition-colors cursor-default ${getIntensityClass(day.minutes)} ${
                    day.minutes > 0 ? 'text-white' : 'text-zen-ink-400'
                  }`}
                  title={`${day.date}: ${day.minutes}分钟`}
                >
                  {day.day}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 mt-4 text-xs text-zen-ink-400">
              <span>少</span>
              <div className="w-3 h-3 rounded bg-zen-ink-100" />
              <div className="w-3 h-3 rounded bg-zen-bamboo/30" />
              <div className="w-3 h-3 rounded bg-zen-bamboo/50" />
              <div className="w-3 h-3 rounded bg-zen-bamboo/70" />
              <div className="w-3 h-3 rounded bg-zen-bamboo" />
              <span>多</span>
            </div>
          </div>
        </div>

        {/* 其他统计 */}
        <div className="grid grid-cols-3 gap-4 mb-12">
          <div className="card p-6 text-center">
            <p className="text-2xl font-bold text-zen-ink-700 mb-1">{notesCount}</p>
            <p className="text-zen-ink-500 text-sm">笔记数量</p>
          </div>
          <div className="card p-6 text-center">
            <p className="text-2xl font-bold text-zen-ink-700 mb-1">{favoritesCount}</p>
            <p className="text-zen-ink-500 text-sm">收藏禅语</p>
          </div>
          <div className="card p-6 text-center">
            <p className="text-2xl font-bold text-zen-ink-700 mb-1">{stats.completedLessonsCount}</p>
            <p className="text-zen-ink-500 text-sm">完成课程</p>
          </div>
        </div>

        {/* 成就墙 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-zen-ink-800 mb-6">成就徽章</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-4 rounded-xl text-center transition-all ${
                  achievement.unlocked
                    ? 'bg-zen-gold/10'
                    : 'bg-zen-ink-50 opacity-50'
                }`}
              >
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <h3 className={`font-medium text-sm mb-1 ${
                  achievement.unlocked ? 'text-zen-ink-800' : 'text-zen-ink-400'
                }`}>
                  {achievement.name}
                </h3>
                <p className="text-xs text-zen-ink-400">{achievement.description}</p>
                {achievement.unlocked && achievement.unlockedAt && (
                  <p className="text-xs text-zen-gold mt-2">
                    {dayjs(achievement.unlockedAt).format('YYYY/MM/DD')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
