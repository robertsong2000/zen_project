import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useNotesStore from '../../store/notesStore'

export default function Notes() {
  const { notes, tags, createNote, updateNote, deleteNote, searchNotes, addTag } = useNotesStore()
  
  const [selectedNote, setSelectedNote] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState(null)
  const [editForm, setEditForm] = useState({ title: '', content: '', tags: [] })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  // 筛选笔记
  const filteredNotes = searchQuery
    ? searchNotes(searchQuery)
    : selectedTag
    ? notes.filter((n) => n.tags.includes(selectedTag))
    : notes

  // 自动保存（防抖）
  useEffect(() => {
    if (!isEditing || !selectedNote) return
    
    const timer = setTimeout(() => {
      updateNote(selectedNote.id, {
        title: editForm.title,
        content: editForm.content,
        tags: editForm.tags,
      })
    }, 1000)

    return () => clearTimeout(timer)
  }, [editForm, isEditing, selectedNote, updateNote])

  const handleNewNote = () => {
    const newNote = createNote({
      title: '无标题笔记',
      content: '',
      tags: [],
    })
    setSelectedNote(newNote)
    setEditForm({ title: newNote.title, content: newNote.content, tags: newNote.tags })
    setIsEditing(true)
  }

  const handleSelectNote = (note) => {
    setSelectedNote(note)
    setEditForm({ title: note.title, content: note.content, tags: note.tags })
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (selectedNote) {
      deleteNote(selectedNote.id)
      setSelectedNote(null)
      setIsEditing(false)
      setShowDeleteConfirm(false)
    }
  }

  const toggleTag = (tag) => {
    setEditForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }))
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="page-container">
      <div className="lg:grid lg:grid-cols-3 lg:gap-8">
        {/* 左侧列表 */}
        <div className="lg:col-span-1 mb-8 lg:mb-0">
          {/* 搜索和新建 */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="搜索笔记..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="zen-input pl-10"
              />
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zen-ink-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button onClick={handleNewNote} className="btn-primary px-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* 标签筛选 */}
          <div className="flex flex-wrap gap-2 mb-6">
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                !selectedTag
                  ? 'bg-zen-ink-800 text-zen-paper'
                  : 'bg-zen-ink-100 text-zen-ink-600 hover:bg-zen-ink-200'
              }`}
            >
              全部
            </button>
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1 rounded-full text-xs transition-colors ${
                  selectedTag === tag
                    ? 'bg-zen-ink-800 text-zen-paper'
                    : 'bg-zen-ink-100 text-zen-ink-600 hover:bg-zen-ink-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* 笔记列表 */}
          <div className="space-y-3 max-h-[60vh] lg:max-h-[70vh] overflow-y-auto">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-zen-ink-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-zen-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <p className="text-zen-ink-500">还没有笔记</p>
                <button onClick={handleNewNote} className="text-zen-vermillion text-sm mt-2">
                  创建第一篇
                </button>
              </div>
            ) : (
              filteredNotes.map((note) => (
                <motion.button
                  key={note.id}
                  onClick={() => handleSelectNote(note)}
                  whileHover={{ scale: 1.01 }}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    selectedNote?.id === note.id
                      ? 'bg-zen-ink-800 text-zen-paper'
                      : 'bg-white hover:bg-zen-ink-50 border border-zen-ink-100'
                  }`}
                >
                  <h3 className={`font-medium mb-1 truncate ${
                    selectedNote?.id === note.id ? 'text-zen-paper' : 'text-zen-ink-800'
                  }`}>
                    {note.title || '无标题'}
                  </h3>
                  <p className={`text-sm mb-2 line-clamp-2 ${
                    selectedNote?.id === note.id ? 'text-zen-ink-300' : 'text-zen-ink-500'
                  }`}>
                    {note.content || '暂无内容'}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${
                      selectedNote?.id === note.id ? 'text-zen-ink-400' : 'text-zen-ink-400'
                    }`}>
                      {formatDate(note.updatedAt)}
                    </span>
                    {note.tags.length > 0 && (
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        selectedNote?.id === note.id
                          ? 'bg-zen-ink-700'
                          : 'bg-zen-ink-100'
                      }`}>
                        {note.tags[0]}
                      </span>
                    )}
                  </div>
                </motion.button>
              ))
            )}
          </div>
        </div>

        {/* 右侧编辑区 */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedNote ? (
              <motion.div
                key={selectedNote.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="card p-6 lg:p-8"
              >
                {/* 工具栏 */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    {!isEditing ? (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="px-4 py-2 text-sm bg-zen-ink-100 text-zen-ink-600 rounded-lg hover:bg-zen-ink-200 transition-colors"
                      >
                        编辑
                      </button>
                    ) : (
                      <span className="text-xs text-zen-ink-400">自动保存中...</span>
                    )}
                  </div>
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-2 text-zen-ink-400 hover:text-zen-vermillion transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* 编辑表单 */}
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                      placeholder="笔记标题"
                      className="w-full text-2xl font-heading text-zen-ink-800 bg-transparent border-none outline-none mb-4"
                    />
                    <textarea
                      value={editForm.content}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                      placeholder="写下你的想法..."
                      className="w-full h-64 lg:h-80 text-zen-ink-600 bg-transparent border-none outline-none resize-none leading-relaxed"
                    />
                    <div className="mt-6 pt-6 border-t border-zen-ink-100">
                      <p className="text-sm text-zen-ink-500 mb-3">标签</p>
                      <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => toggleTag(tag)}
                            className={`px-3 py-1 rounded-full text-sm transition-colors ${
                              editForm.tags.includes(tag)
                                ? 'bg-zen-ink-800 text-zen-paper'
                                : 'bg-zen-ink-100 text-zen-ink-600 hover:bg-zen-ink-200'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="text-2xl font-heading text-zen-ink-800 mb-4">
                      {selectedNote.title || '无标题'}
                    </h1>
                    <div className="text-zen-ink-600 whitespace-pre-wrap leading-relaxed min-h-[200px]">
                      {selectedNote.content || '暂无内容'}
                    </div>
                    {selectedNote.tags.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-zen-ink-100 flex flex-wrap gap-2">
                        {selectedNote.tags.map((tag) => (
                          <span key={tag} className="px-3 py-1 bg-zen-ink-100 text-zen-ink-600 rounded-full text-sm">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card p-12 text-center"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-zen-ink-100 flex items-center justify-center">
                  <svg className="w-10 h-10 text-zen-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <p className="text-zen-ink-500 mb-4">选择一篇笔记或创建新笔记</p>
                <button onClick={handleNewNote} className="btn-primary">
                  创建新笔记
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 删除确认弹窗 */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-zen-ink-800 mb-2">确定删除？</h3>
              <p className="text-zen-ink-500 mb-6">删除后无法恢复</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-6 py-3 bg-zen-vermillion text-white rounded-lg hover:bg-zen-vermillion-dark transition-colors"
                >
                  删除
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
