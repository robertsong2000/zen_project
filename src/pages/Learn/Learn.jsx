import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import lessons from '../../assets/data/lessons.json'
import useProgressStore from '../../store/progressStore'

export default function Learn() {
  const { completedLessons, completedChapters } = useProgressStore()

  const getLessonProgress = (lessonId) => {
    const lesson = lessons.find((l) => l.id === lessonId)
    if (!lesson) return 0
    const completed = completedChapters[lessonId]?.length || 0
    const total = lesson.chapters.length
    return Math.round((completed / total) * 100)
  }

  const categories = [...new Set(lessons.map((l) => l.category))]

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="section-title text-center">禅修学习</h1>
        <p className="text-zen-ink-500 text-center mb-12 max-w-2xl mx-auto">
          系统学习禅宗智慧和冥想技巧，从入门到进阶，逐步提升内在修养
        </p>

        {categories.map((category) => (
          <div key={category} className="mb-12">
            <h2 className="text-xl font-semibold text-zen-ink-700 mb-6">{category}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lessons
                .filter((lesson) => lesson.category === category)
                .map((lesson, index) => {
                  const progress = getLessonProgress(lesson.id)
                  const isCompleted = completedLessons.includes(lesson.id)

                  return (
                    <motion.div
                      key={lesson.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        to={`/learn/${lesson.id}`}
                        className="card block h-full hover:-translate-y-1 transition-transform"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            isCompleted
                              ? 'bg-zen-bamboo/10 text-zen-bamboo'
                              : 'bg-zen-ink-100 text-zen-ink-500'
                          }`}>
                            {isCompleted ? (
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                            )}
                          </div>
                          <span className="text-xs text-zen-ink-400">
                            约{lesson.estimatedTime}分钟
                          </span>
                        </div>
                        
                        <h3 className="text-lg font-semibold text-zen-ink-800 mb-2">
                          {lesson.title}
                        </h3>
                        <p className="text-sm text-zen-ink-500 mb-4">
                          {lesson.description}
                        </p>
                        
                        <div className="mt-auto">
                          <div className="flex items-center justify-between text-xs text-zen-ink-400 mb-2">
                            <span>{lesson.chapters.length} 章节</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="h-1.5 bg-zen-ink-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-zen-bamboo rounded-full transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  )
                })}
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
