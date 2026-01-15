import localforage from 'localforage'

// 配置 localForage
localforage.config({
  name: 'ZenApp',
  storeName: 'zen_data',
})

// 存储键名常量
export const STORAGE_KEYS = {
  USER_SETTINGS: 'zen_user_settings',
  MEDITATION_SESSIONS: 'zen_meditation_sessions',
  NOTES: 'zen_notes',
  PROGRESS: 'zen_progress',
  FAVORITE_QUOTES: 'zen_favorite_quotes',
  READ_QUOTES: 'zen_read_quotes',
  COMPLETED_LESSONS: 'zen_completed_lessons',
}

// 存储服务
export const storage = {
  async get(key) {
    try {
      const value = await localforage.getItem(key)
      return value
    } catch (error) {
      console.error(`Error getting ${key}:`, error)
      return null
    }
  },

  async set(key, value) {
    try {
      await localforage.setItem(key, value)
      return true
    } catch (error) {
      console.error(`Error setting ${key}:`, error)
      return false
    }
  },

  async remove(key) {
    try {
      await localforage.removeItem(key)
      return true
    } catch (error) {
      console.error(`Error removing ${key}:`, error)
      return false
    }
  },

  async clear() {
    try {
      await localforage.clear()
      return true
    } catch (error) {
      console.error('Error clearing storage:', error)
      return false
    }
  },

  async getAllKeys() {
    try {
      return await localforage.keys()
    } catch (error) {
      console.error('Error getting keys:', error)
      return []
    }
  },

  async exportAll() {
    try {
      const keys = await this.getAllKeys()
      const data = {}
      for (const key of keys) {
        data[key] = await this.get(key)
      }
      return {
        version: '1.0',
        exportDate: new Date().toISOString(),
        data,
      }
    } catch (error) {
      console.error('Error exporting data:', error)
      return null
    }
  },

  async importAll(exportedData) {
    try {
      if (!exportedData.data) {
        throw new Error('Invalid export data')
      }
      for (const [key, value] of Object.entries(exportedData.data)) {
        await this.set(key, value)
      }
      return true
    } catch (error) {
      console.error('Error importing data:', error)
      return false
    }
  },
}

export default storage
