import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useNotesStore = create(
  persist(
    (set, get) => ({
      notes: [],
      tags: ['冥想感悟', '禅语体会', '日常反思', '情绪记录'],
      
      // 创建笔记
      createNote: (note) => {
        const newNote = {
          id: Date.now().toString(),
          title: note.title || '无标题',
          content: note.content || '',
          tags: note.tags || [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          relatedQuote: note.relatedQuote || null,
          relatedSession: note.relatedSession || null,
        }
        set((state) => ({
          notes: [newNote, ...state.notes],
        }))
        return newNote
      },
      
      // 更新笔记
      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? { ...note, ...updates, updatedAt: Date.now() }
              : note
          ),
        }))
      },
      
      // 删除笔记
      deleteNote: (id) => {
        set((state) => ({
          notes: state.notes.filter((note) => note.id !== id),
        }))
      },
      
      // 获取笔记详情
      getNoteById: (id) => {
        return get().notes.find((note) => note.id === id)
      },
      
      // 按标签筛选
      getNotesByTag: (tag) => {
        return get().notes.filter((note) => note.tags.includes(tag))
      },
      
      // 搜索笔记
      searchNotes: (keyword) => {
        const lower = keyword.toLowerCase()
        return get().notes.filter(
          (note) =>
            note.title.toLowerCase().includes(lower) ||
            note.content.toLowerCase().includes(lower)
        )
      },
      
      // 添加新标签
      addTag: (tag) => {
        set((state) => ({
          tags: state.tags.includes(tag) ? state.tags : [...state.tags, tag],
        }))
      },
      
      // 删除标签
      removeTag: (tag) => {
        set((state) => ({
          tags: state.tags.filter((t) => t !== tag),
        }))
      },
      
      // 获取笔记数量
      getNotesCount: () => {
        return get().notes.length
      },
    }),
    {
      name: 'zen-notes-storage',
    }
  )
)

export default useNotesStore
