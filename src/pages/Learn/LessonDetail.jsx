import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import lessons from '../../assets/data/lessons.json'
import useProgressStore from '../../store/progressStore'

export default function LessonDetail() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const { completedChapters, completeChapter, completeLesson } = useProgressStore()
  
  const lesson = lessons.find((l) => l.id === lessonId)
  const [activeChapterIndex, setActiveChapterIndex] = useState(0)
  
  useEffect(() => {
    if (!lesson) {
      navigate('/learn')
    }
  }, [lesson, navigate])

  if (!lesson) return null

  const activeChapter = lesson.chapters[activeChapterIndex]
  const isChapterCompleted = (chapterId) => 
    completedChapters[lessonId]?.includes(chapterId)
  
  const handleCompleteChapter = () => {
    completeChapter(lessonId, activeChapter.id)
    
    // 检查是否所有章节都完成了
    const allCompleted = lesson.chapters.every((ch) =>
      ch.id === activeChapter.id || completedChapters[lessonId]?.includes(ch.id)
    )
    if (allCompleted) {
      completeLesson(lessonId)
    }
  }

  const handleNext = () => {
    if (activeChapterIndex < lesson.chapters.length - 1) {
      setActiveChapterIndex(activeChapterIndex + 1)
      window.scrollTo(0, 0)
    }
  }

  const handlePrev = () => {
    if (activeChapterIndex > 0) {
      setActiveChapterIndex(activeChapterIndex - 1)
      window.scrollTo(0, 0)
    }
  }

  // 简单的 Markdown 渲染
  const renderContent = (content) => {
    return content.split('\n').map((line, i) => {
      if (line.startsWith('## ')) {
        return <h2 key={i} className="text-2xl font-heading text-zen-ink-800 mt-8 mb-4">{line.slice(3)}</h2>
      }
      if (line.startsWith('### ')) {
        return <h3 key={i} className="text-xl font-semibold text-zen-ink-700 mt-6 mb-3">{line.slice(4)}</h3>
      }
      if (line.startsWith('> ')) {
        return (
          <blockquote key={i} className="border-l-4 border-zen-vermillion pl-4 my-4 italic text-zen-ink-600">
            {line.slice(2)}
          </blockquote>
        )
      }
      if (line.startsWith('- ')) {
        return <li key={i} className="ml-4 text-zen-ink-600">{line.slice(2)}</li>
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return <p key={i} className="font-semibold text-zen-ink-700 my-2">{line.slice(2, -2)}</p>
      }
      if (line.trim() === '') {
        return <br key={i} />
      }
      return <p key={i} className="text-zen-ink-600 my-2 leading-relaxed">{line}</p>
    })
  }

  return (
    <div className="min-h-screen bg-zen-paper-light">
      {/* 顶部导航 */}
      <div className="sticky top-16 z-40 bg-zen-paper-light/80 backdrop-blur-md border-b border-zen-ink-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/learn" className="flex items-center text-zen-ink-500 hover:text-zen-ink-700 transition-colors">
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              返回课程列表
            </Link>
            <span className="text-sm text-zen-ink-400">
              {activeChapterIndex + 1} / {lesson.chapters.length}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* 侧边栏 - 章节导航 */}
          <aside className="hidden lg:block">
            <div className="sticky top-36">
              <h3 className="font-semibold text-zen-ink-800 mb-4">{lesson.title}</h3>
              <nav className="space-y-1">
                {lesson.chapters.map((chapter, index) => (
                  <button
                    key={chapter.id}
                    onClick={() => {
                      setActiveChapterIndex(index)
                      window.scrollTo(0, 0)
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-all ${
                      index === activeChapterIndex
                        ? 'bg-zen-ink-800 text-zen-paper'
                        : 'text-zen-ink-600 hover:bg-zen-ink-50'
                    }`}
                  >
                    <div className="flex items-center">
                      {isChapterCompleted(chapter.id) && (
                        <svg className="w-4 h-4 mr-2 text-zen-bamboo flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      <span className={isChapterCompleted(chapter.id) ? '' : 'ml-6'}>{chapter.title}</span>
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* 主内容区 */}
          <main className="lg:col-span-3">
            <motion.article
              key={activeChapter.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-8 lg:p-12"
            >
              <h1 className="text-3xl font-heading text-zen-ink-800 mb-8">
                {activeChapter.title}
              </h1>
              
              <div className="prose prose-zen max-w-none">
                {renderContent(activeChapter.content)}
              </div>

              {/* 完成按钮 */}
              {!isChapterCompleted(activeChapter.id) && (
                <div className="mt-12 pt-8 border-t border-zen-ink-100">
                  <button
                    onClick={handleCompleteChapter}
                    className="btn-primary"
                  >
                    标记为已完成
                  </button>
                </div>
              )}

              {/* 上下章节导航 */}
              <div className="mt-12 pt-8 border-t border-zen-ink-100 flex items-center justify-between">
                <button
                  onClick={handlePrev}
                  disabled={activeChapterIndex === 0}
                  className={`flex items-center ${
                    activeChapterIndex === 0
                      ? 'text-zen-ink-300 cursor-not-allowed'
                      : 'text-zen-ink-600 hover:text-zen-ink-800'
                  }`}
                >
                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  上一章
                </button>
                
                {activeChapterIndex < lesson.chapters.length - 1 ? (
                  <button
                    onClick={handleNext}
                    className="flex items-center text-zen-ink-600 hover:text-zen-ink-800"
                  >
                    下一章
                    <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ) : (
                  <Link
                    to="/learn"
                    className="flex items-center text-zen-bamboo hover:text-zen-bamboo-dark"
                  >
                    完成课程
                    <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </Link>
                )}
              </div>
            </motion.article>

            {/* 移动端章节导航 */}
            <div className="lg:hidden mt-6">
              <select
                value={activeChapterIndex}
                onChange={(e) => {
                  setActiveChapterIndex(Number(e.target.value))
                  window.scrollTo(0, 0)
                }}
                className="zen-input"
              >
                {lesson.chapters.map((chapter, index) => (
                  <option key={chapter.id} value={index}>
                    {isChapterCompleted(chapter.id) ? '✓ ' : ''}{chapter.title}
                  </option>
                ))}
              </select>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
