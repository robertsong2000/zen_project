import { describe, it, expect, beforeEach } from 'vitest'
import { act } from '@testing-library/react'
import useNotesStore from '../store/notesStore'

describe('notesStore', () => {
  beforeEach(() => {
    // 重置 store 状态
    useNotesStore.setState({
      notes: [],
      tags: ['冥想感悟', '禅语体会', '日常反思', '情绪记录'],
    })
  })

  describe('createNote', () => {
    it('应该创建一个新笔记', () => {
      let newNote
      act(() => {
        newNote = useNotesStore.getState().createNote({
          title: '测试笔记',
          content: '这是测试内容',
          tags: ['冥想感悟'],
        })
      })

      expect(newNote).toBeDefined()
      expect(newNote.title).toBe('测试笔记')
      expect(newNote.content).toBe('这是测试内容')
      expect(newNote.tags).toEqual(['冥想感悟'])
      expect(newNote.id).toBeDefined()
      expect(newNote.createdAt).toBeDefined()

      const state = useNotesStore.getState()
      expect(state.notes).toHaveLength(1)
    })

    it('应该使用默认值创建笔记', () => {
      let newNote
      act(() => {
        newNote = useNotesStore.getState().createNote({})
      })

      expect(newNote.title).toBe('无标题')
      expect(newNote.content).toBe('')
      expect(newNote.tags).toEqual([])
    })
  })

  describe('updateNote', () => {
    it('应该更新笔记内容', () => {
      let note
      act(() => {
        note = useNotesStore.getState().createNote({
          title: '原标题',
          content: '原内容',
        })
      })

      act(() => {
        useNotesStore.getState().updateNote(note.id, {
          title: '新标题',
          content: '新内容',
        })
      })

      const updatedNote = useNotesStore.getState().getNoteById(note.id)
      expect(updatedNote.title).toBe('新标题')
      expect(updatedNote.content).toBe('新内容')
      expect(updatedNote.updatedAt).toBeGreaterThanOrEqual(updatedNote.createdAt)
    })
  })

  describe('deleteNote', () => {
    it('应该删除笔记', () => {
      let note
      act(() => {
        note = useNotesStore.getState().createNote({ title: '待删除' })
      })

      expect(useNotesStore.getState().notes).toHaveLength(1)

      act(() => {
        useNotesStore.getState().deleteNote(note.id)
      })

      expect(useNotesStore.getState().notes).toHaveLength(0)
    })
  })

  describe('getNoteById', () => {
    it('应该根据ID获取笔记', () => {
      let note
      act(() => {
        note = useNotesStore.getState().createNote({ title: '测试' })
      })

      const foundNote = useNotesStore.getState().getNoteById(note.id)
      expect(foundNote).toEqual(note)
    })

    it('不存在的ID应该返回undefined', () => {
      const foundNote = useNotesStore.getState().getNoteById('不存在的ID')
      expect(foundNote).toBeUndefined()
    })
  })

  describe('getNotesByTag', () => {
    it('应该根据标签筛选笔记', () => {
      act(() => {
        useNotesStore.getState().createNote({ title: '笔记1', tags: ['冥想感悟'] })
        useNotesStore.getState().createNote({ title: '笔记2', tags: ['禅语体会'] })
        useNotesStore.getState().createNote({ title: '笔记3', tags: ['冥想感悟'] })
      })

      const filtered = useNotesStore.getState().getNotesByTag('冥想感悟')
      expect(filtered).toHaveLength(2)
    })
  })

  describe('searchNotes', () => {
    it('应该搜索笔记标题', () => {
      act(() => {
        useNotesStore.getState().createNote({ title: '今日冥想感悟', content: '' })
        useNotesStore.getState().createNote({ title: '读书笔记', content: '' })
      })

      const results = useNotesStore.getState().searchNotes('冥想')
      expect(results).toHaveLength(1)
      expect(results[0].title).toBe('今日冥想感悟')
    })

    it('应该搜索笔记内容', () => {
      act(() => {
        useNotesStore.getState().createNote({ title: '笔记', content: '今天练习了呼吸冥想' })
        useNotesStore.getState().createNote({ title: '笔记2', content: '阅读了一本书' })
      })

      const results = useNotesStore.getState().searchNotes('呼吸')
      expect(results).toHaveLength(1)
    })
  })

  describe('addTag / removeTag', () => {
    it('应该添加新标签', () => {
      act(() => {
        useNotesStore.getState().addTag('新标签')
      })

      expect(useNotesStore.getState().tags).toContain('新标签')
    })

    it('不应该重复添加标签', () => {
      const initialLength = useNotesStore.getState().tags.length

      act(() => {
        useNotesStore.getState().addTag('冥想感悟')
      })

      expect(useNotesStore.getState().tags.length).toBe(initialLength)
    })

    it('应该删除标签', () => {
      act(() => {
        useNotesStore.getState().removeTag('冥想感悟')
      })

      expect(useNotesStore.getState().tags).not.toContain('冥想感悟')
    })
  })

  describe('getNotesCount', () => {
    it('应该返回笔记数量', () => {
      expect(useNotesStore.getState().getNotesCount()).toBe(0)

      act(() => {
        useNotesStore.getState().createNote({ title: '1' })
        useNotesStore.getState().createNote({ title: '2' })
      })

      expect(useNotesStore.getState().getNotesCount()).toBe(2)
    })
  })
})
