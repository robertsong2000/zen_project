import { useState } from 'react'
import { motion } from 'framer-motion'
import storage from '../../services/storage'

export default function Settings() {
  const [exportStatus, setExportStatus] = useState('')
  const [importStatus, setImportStatus] = useState('')
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const handleExport = async () => {
    try {
      setExportStatus('正在导出...')
      const data = await storage.exportAll()
      if (data) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `zen-backup-${Date.now()}.json`
        link.click()
        URL.revokeObjectURL(url)
        setExportStatus('导出成功！')
      }
    } catch (error) {
      setExportStatus('导出失败')
    }
    setTimeout(() => setExportStatus(''), 3000)
  }

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setImportStatus('正在导入...')
      const text = await file.text()
      const data = JSON.parse(text)
      const success = await storage.importAll(data)
      if (success) {
        setImportStatus('导入成功！正在刷新...')
        setTimeout(() => window.location.reload(), 1500)
      } else {
        setImportStatus('导入失败')
      }
    } catch (error) {
      setImportStatus('导入失败：文件格式错误')
    }
    setTimeout(() => setImportStatus(''), 3000)
  }

  const handleClearAll = async () => {
    await storage.clear()
    localStorage.clear()
    window.location.reload()
  }

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <h1 className="section-title">设置</h1>

        {/* 关于 */}
        <section className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-zen-ink-800 mb-4">关于</h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-zen-ink-800 flex items-center justify-center">
              <span className="text-zen-paper text-2xl font-heading">禅</span>
            </div>
            <div>
              <h3 className="text-xl font-heading text-zen-ink-800">禅心静室</h3>
              <p className="text-zen-ink-500 text-sm">版本 1.0.0</p>
            </div>
          </div>
          <p className="text-zen-ink-600 text-sm leading-relaxed">
            禅心静室是一款面向现代职场人士的禅宗学习应用，旨在帮助你通过冥想和禅宗智慧缓解压力、调节情绪，找到内心的平静。
          </p>
        </section>

        {/* 数据管理 */}
        <section className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-zen-ink-800 mb-4">数据管理</h2>
          
          <div className="space-y-4">
            {/* 导出数据 */}
            <div className="flex items-center justify-between py-3 border-b border-zen-ink-100">
              <div>
                <h3 className="font-medium text-zen-ink-800">导出数据</h3>
                <p className="text-zen-ink-500 text-sm">将所有数据导出为 JSON 文件备份</p>
              </div>
              <div className="flex items-center gap-3">
                {exportStatus && (
                  <span className="text-sm text-zen-bamboo">{exportStatus}</span>
                )}
                <button onClick={handleExport} className="btn-secondary px-4 py-2 text-sm">
                  导出
                </button>
              </div>
            </div>

            {/* 导入数据 */}
            <div className="flex items-center justify-between py-3 border-b border-zen-ink-100">
              <div>
                <h3 className="font-medium text-zen-ink-800">导入数据</h3>
                <p className="text-zen-ink-500 text-sm">从备份文件恢复数据</p>
              </div>
              <div className="flex items-center gap-3">
                {importStatus && (
                  <span className="text-sm text-zen-bamboo">{importStatus}</span>
                )}
                <label className="btn-secondary px-4 py-2 text-sm cursor-pointer">
                  导入
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* 清除数据 */}
            <div className="flex items-center justify-between py-3">
              <div>
                <h3 className="font-medium text-zen-ink-800">清除所有数据</h3>
                <p className="text-zen-ink-500 text-sm">删除所有本地存储的数据，此操作不可恢复</p>
              </div>
              <button
                onClick={() => setShowClearConfirm(true)}
                className="px-4 py-2 text-sm text-zen-vermillion border border-zen-vermillion rounded-lg hover:bg-zen-vermillion hover:text-white transition-colors"
              >
                清除
              </button>
            </div>
          </div>
        </section>

        {/* 使用提示 */}
        <section className="card p-6 mb-6">
          <h2 className="text-lg font-semibold text-zen-ink-800 mb-4">使用提示</h2>
          <div className="space-y-4 text-sm text-zen-ink-600">
            <div className="flex gap-3">
              <span className="text-zen-bamboo">•</span>
              <p>建议每天固定时间进行冥想练习，养成习惯</p>
            </div>
            <div className="flex gap-3">
              <span className="text-zen-bamboo">•</span>
              <p>初学者可以从每天5分钟开始，逐渐增加时长</p>
            </div>
            <div className="flex gap-3">
              <span className="text-zen-bamboo">•</span>
              <p>冥想后记录感悟，有助于加深体会和追踪进步</p>
            </div>
            <div className="flex gap-3">
              <span className="text-zen-bamboo">•</span>
              <p>阅读每日禅语时，可以花一点时间思考其含义</p>
            </div>
            <div className="flex gap-3">
              <span className="text-zen-bamboo">•</span>
              <p>定期导出数据备份，防止数据丢失</p>
            </div>
          </div>
        </section>

        {/* 隐私说明 */}
        <section className="card p-6">
          <h2 className="text-lg font-semibold text-zen-ink-800 mb-4">隐私说明</h2>
          <p className="text-zen-ink-600 text-sm leading-relaxed">
            禅心静室是一款纯前端应用，所有数据都存储在您的浏览器本地，不会上传到任何服务器。
            您的冥想记录、笔记和个人设置完全由您自己掌控。清除浏览器数据或更换设备时，
            请记得先导出数据备份。
          </p>
        </section>
      </motion.div>

      {/* 清除确认弹窗 */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-6 max-w-sm w-full"
          >
            <h3 className="text-lg font-semibold text-zen-ink-800 mb-2">确定清除所有数据？</h3>
            <p className="text-zen-ink-500 mb-6">
              此操作将删除所有冥想记录、笔记、收藏和学习进度，且无法恢复。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 btn-secondary"
              >
                取消
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 px-6 py-3 bg-zen-vermillion text-white rounded-lg hover:bg-zen-vermillion-dark transition-colors"
              >
                确定清除
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
