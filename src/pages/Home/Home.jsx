import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import useQuoteStore from '../../store/quoteStore'
import useProgressStore from '../../store/progressStore'

export default function Home() {
  const getDailyQuote = useQuoteStore((state) => state.getDailyQuote)
  const getStats = useProgressStore((state) => state.getStats)
  
  const dailyQuote = getDailyQuote()
  const stats = getStats()

  const features = [
    {
      title: '冥想练习',
      description: '带有引导音频的冥想计时器，帮助你建立稳定的冥想习惯',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      link: '/meditation',
      color: 'bg-zen-bamboo/10 text-zen-bamboo-dark',
    },
    {
      title: '每日禅语',
      description: '每天一句禅宗智慧，启迪心灵，照亮生活',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      link: '/quote',
      color: 'bg-zen-vermillion/10 text-zen-vermillion-dark',
    },
    {
      title: '禅修学习',
      description: '系统的禅宗知识和冥想指导，从入门到进阶',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      link: '/learn',
      color: 'bg-zen-gold/10 text-zen-gold-dark',
    },
    {
      title: '心得笔记',
      description: '记录冥想感悟和学习心得，见证内心的成长',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      link: '/notes',
      color: 'bg-zen-ink-100 text-zen-ink-600',
    },
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-zen-paper-light to-zen-paper py-20 lg:py-32">
        <div className="absolute inset-0 ink-wash opacity-30"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading text-zen-ink-800 mb-6">
              在忙碌中找到宁静
            </h1>
            <p className="text-lg md:text-xl text-zen-ink-500 max-w-2xl mx-auto mb-10">
              为现代职场人打造的禅修空间，通过冥想和禅宗智慧，
              <br className="hidden sm:block" />
              帮助你缓解压力、调节情绪、找到内心的平静
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/meditation" className="btn-primary text-lg px-8 py-4">
                开始冥想
              </Link>
              <Link to="/quote" className="btn-secondary text-lg px-8 py-4">
                今日禅语
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Daily Quote Preview */}
      {dailyQuote && (
        <section className="py-16 bg-zen-paper-warm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <p className="text-sm text-zen-ink-400 mb-4">今日禅语</p>
              <blockquote className="text-2xl md:text-3xl font-heading text-zen-ink-800 mb-4">
                "{dailyQuote.text}"
              </blockquote>
              <p className="text-zen-ink-500">—— {dailyQuote.author}</p>
              <Link
                to="/quote"
                className="inline-block mt-6 text-zen-vermillion hover:text-zen-vermillion-dark transition-colors"
              >
                查看更多禅语 →
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 bg-zen-paper-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-heading text-zen-ink-800 mb-4">开启你的禅修之旅</h2>
            <p className="text-zen-ink-500">四个核心功能，助你在日常生活中培养正念</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={feature.link}
                  className="card block h-full hover:-translate-y-2 transition-transform duration-300"
                >
                  <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-zen-ink-800 mb-2">{feature.title}</h3>
                  <p className="text-zen-ink-500 text-sm">{feature.description}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats.totalSessions > 0 && (
        <section className="py-16 bg-zen-ink-800 text-zen-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-heading mb-2">你的修行足迹</h2>
              <p className="text-zen-ink-300 text-sm">每一次练习都是一次成长</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <p className="text-4xl font-bold text-zen-gold mb-2">{stats.totalSessions}</p>
                <p className="text-zen-ink-300 text-sm">冥想次数</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-zen-gold mb-2">{stats.totalMinutes}</p>
                <p className="text-zen-ink-300 text-sm">累计分钟</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-zen-gold mb-2">{stats.currentStreak}</p>
                <p className="text-zen-ink-300 text-sm">连续天数</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-zen-gold mb-2">{stats.achievementsCount}</p>
                <p className="text-zen-ink-300 text-sm">获得成就</p>
              </div>
            </div>
            <div className="text-center mt-8">
              <Link
                to="/progress"
                className="text-zen-gold hover:text-zen-gold-light transition-colors"
              >
                查看详细进度 →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-zen-paper">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-heading text-zen-ink-800 mb-4">
              从今天开始，给心灵一个休息的空间
            </h2>
            <p className="text-zen-ink-500 mb-8">
              每天只需5分钟，让内心回归平静
            </p>
            <Link to="/meditation" className="btn-vermillion text-lg px-10 py-4">
              立即开始
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
