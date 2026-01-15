import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Howl } from 'howler'
import useMeditationStore from '../../store/meditationStore'
import useProgressStore from '../../store/progressStore'

const PRESETS = [
  { label: '5分钟', minutes: 5 },
  { label: '10分钟', minutes: 10 },
  { label: '15分钟', minutes: 15 },
  { label: '20分钟', minutes: 20 },
  { label: '30分钟', minutes: 30 },
]

const GUIDE_TYPES = [
  { id: 'none', label: '无引导', description: '静默冥想' },
  { id: 'breathing', label: '呼吸觉察', description: '专注于呼吸的起伏' },
  { id: 'bodyscan', label: '身体扫描', description: '觉察全身各部位' },
  { id: 'mindfulness', label: '正念冥想', description: '觉察当下的一切' },
]

const AMBIENT_OPTIONS = [
  { id: 'none', label: '静默', file: null },
  { id: 'zen', label: '禅意音乐', file: '/audio/ambient/zen-music.mp3' },
  { id: 'rain', label: '雨声', file: '/audio/ambient/rain.mp3' },
  { id: 'forest', label: '森林', file: '/audio/ambient/forest.mp3' },
]

export default function Meditation() {
  const { currentSession, isActive, isPaused, elapsed, startSession, pauseSession, resumeSession, endSession, cancelSession, updateElapsed } = useMeditationStore()
  const logMeditation = useProgressStore((state) => state.logMeditation)
  
  const [selectedMinutes, setSelectedMinutes] = useState(10)
  const [selectedGuide, setSelectedGuide] = useState('breathing')
  const [selectedAmbient, setSelectedAmbient] = useState('none')
  const [showComplete, setShowComplete] = useState(false)
  const [completedSession, setCompletedSession] = useState(null)
  const [volume, setVolume] = useState(0.5)
  
  // 音频引用
  const ambientSoundRef = useRef(null)
  const bellSoundRef = useRef(null)

  // 播放钟声
  const playBell = useCallback((type = 'start') => {
    const bellFile = type === 'start' ? '/audio/effects/bell-start.mp3' : '/audio/effects/bell-end.mp3'
    try {
      bellSoundRef.current = new Howl({
        src: [bellFile],
        volume: volume,
        onloaderror: () => console.log('钟声文件未找到，跳过播放'),
      })
      bellSoundRef.current.play()
    } catch (e) {
      console.log('钟声播放失败')
    }
  }, [volume])

  // 播放/停止背景音乐
  const toggleAmbientSound = useCallback((play, ambientId = selectedAmbient) => {
    // 停止当前播放
    if (ambientSoundRef.current) {
      ambientSoundRef.current.stop()
      ambientSoundRef.current.unload()
      ambientSoundRef.current = null
    }

    if (!play) return

    const ambient = AMBIENT_OPTIONS.find(a => a.id === ambientId)
    if (!ambient?.file) return

    try {
      ambientSoundRef.current = new Howl({
        src: [ambient.file],
        loop: true,
        volume: volume,
        onloaderror: () => console.log('背景音乐文件未找到'),
      })
      ambientSoundRef.current.play()
    } catch (e) {
      console.log('背景音乐播放失败')
    }
  }, [selectedAmbient, volume])

  // 更新音量
  useEffect(() => {
    if (ambientSoundRef.current) {
      ambientSoundRef.current.volume(volume)
    }
  }, [volume])

  // 清理音频
  useEffect(() => {
    return () => {
      if (ambientSoundRef.current) {
        ambientSoundRef.current.stop()
        ambientSoundRef.current.unload()
      }
      if (bellSoundRef.current) {
        bellSoundRef.current.unload()
      }
    }
  }, [])

  // 计时器逻辑
  useEffect(() => {
    let interval
    if (isActive && !isPaused && currentSession) {
      interval = setInterval(() => {
        const newElapsed = elapsed + 1
        updateElapsed(newElapsed)
        
        // 检查是否完成
        if (newElapsed >= currentSession.duration * 60) {
          handleComplete()
        }
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isActive, isPaused, elapsed, currentSession])

  // 暂停/恢复时处理音频
  useEffect(() => {
    if (isActive && ambientSoundRef.current) {
      if (isPaused) {
        ambientSoundRef.current.pause()
      } else {
        ambientSoundRef.current.play()
      }
    }
  }, [isPaused, isActive])

  const handleStart = () => {
    startSession({
      duration: selectedMinutes,
      guideType: selectedGuide,
      backgroundMusic: selectedAmbient,
    })
    // 播放开始钟声
    playBell('start')
    // 播放背景音乐
    setTimeout(() => {
      toggleAmbientSound(true, selectedAmbient)
    }, 2000) // 钟声后2秒开始播放背景音乐
  }

  const handleComplete = useCallback(() => {
    // 停止背景音乐
    toggleAmbientSound(false)
    // 播放结束钟声
    playBell('end')
    
    const session = endSession(true)
    if (session) {
      logMeditation(session.actualDuration)
      setCompletedSession(session)
      setShowComplete(true)
    }
  }, [endSession, logMeditation, toggleAmbientSound, playBell])

  const handleStop = () => {
    toggleAmbientSound(false)
    
    if (elapsed >= 60) {
      playBell('end')
      const session = endSession(false)
      if (session && session.actualDuration > 0) {
        logMeditation(session.actualDuration)
        setCompletedSession(session)
        setShowComplete(true)
      }
    } else {
      cancelSession()
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const totalSeconds = currentSession ? currentSession.duration * 60 : 0
  const progress = totalSeconds > 0 ? (elapsed / totalSeconds) * 100 : 0
  const remaining = totalSeconds - elapsed

  // 完成界面
  if (showComplete && completedSession) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zen-ink-800 to-zen-ink-900 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center text-zen-paper max-w-md"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-zen-bamboo/20 flex items-center justify-center">
            <svg className="w-10 h-10 text-zen-bamboo" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-heading mb-4">冥想完成</h2>
          <p className="text-zen-ink-300 mb-8">
            本次冥想 {completedSession.actualDuration} 分钟
          </p>
          <div className="space-y-4">
            <button
              onClick={() => {
                setShowComplete(false)
                setCompletedSession(null)
              }}
              className="w-full btn-primary"
            >
              继续冥想
            </button>
            <button
              onClick={() => {
                setShowComplete(false)
                setCompletedSession(null)
                window.location.href = '/notes'
              }}
              className="w-full btn-secondary bg-transparent border-zen-ink-600 text-zen-paper hover:bg-zen-ink-700"
            >
              记录感悟
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // 冥想进行中界面
  if (isActive && currentSession) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zen-ink-800 to-zen-ink-900 flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          {/* 圆形进度条 */}
          <div className="relative w-64 h-64 mx-auto mb-8">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-zen-ink-700"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                className="text-zen-bamboo transition-all duration-1000"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                animate={{ scale: isPaused ? 1 : [1, 1.02, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="text-zen-paper"
              >
                <p className="text-5xl font-mono font-light">{formatTime(remaining)}</p>
                <p className="text-zen-ink-400 text-sm mt-2">
                  {isPaused ? '已暂停' : '剩余时间'}
                </p>
              </motion.div>
            </div>
          </div>

          {/* 呼吸提示 */}
          {!isPaused && selectedGuide === 'breathing' && (
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="text-zen-ink-400 mb-8"
            >
              {Math.floor(elapsed / 4) % 2 === 0 ? '吸气...' : '呼气...'}
            </motion.p>
          )}

          {/* 音量控制 */}
          {selectedAmbient !== 'none' && (
            <div className="flex items-center justify-center gap-3 mb-8">
              <svg className="w-5 h-5 text-zen-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-24 h-1 bg-zen-ink-600 rounded-full appearance-none cursor-pointer"
              />
            </div>
          )}

          {/* 控制按钮 */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handleStop}
              className="w-14 h-14 rounded-full bg-zen-ink-700 text-zen-ink-300 hover:bg-zen-ink-600 transition-colors flex items-center justify-center"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" />
              </svg>
            </button>
            <button
              onClick={isPaused ? resumeSession : pauseSession}
              className="w-20 h-20 rounded-full bg-zen-bamboo text-white hover:bg-zen-bamboo-dark transition-colors flex items-center justify-center"
            >
              {isPaused ? (
                <svg className="w-10 h-10 ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              )}
            </button>
            <div className="w-14 h-14"></div>
          </div>
        </motion.div>
      </div>
    )
  }

  // 设置界面
  return (
    <div className="page-container">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="section-title text-center">冥想练习</h1>
          <p className="text-zen-ink-500 text-center mb-12">
            选择时长和类型，开始你的冥想之旅
          </p>

          {/* 时长选择 */}
          <div className="mb-10">
            <h3 className="text-lg font-medium text-zen-ink-700 mb-4">选择时长</h3>
            <div className="grid grid-cols-5 gap-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset.minutes}
                  onClick={() => setSelectedMinutes(preset.minutes)}
                  className={`py-4 rounded-xl text-center transition-all ${
                    selectedMinutes === preset.minutes
                      ? 'bg-zen-ink-800 text-zen-paper shadow-zen'
                      : 'bg-white text-zen-ink-600 hover:bg-zen-ink-50 border border-zen-ink-200'
                  }`}
                >
                  <span className="block text-2xl font-light">{preset.minutes}</span>
                  <span className="text-xs opacity-70">分钟</span>
                </button>
              ))}
            </div>
          </div>

          {/* 引导类型 */}
          <div className="mb-10">
            <h3 className="text-lg font-medium text-zen-ink-700 mb-4">冥想类型</h3>
            <div className="grid grid-cols-2 gap-3">
              {GUIDE_TYPES.map((guide) => (
                <button
                  key={guide.id}
                  onClick={() => setSelectedGuide(guide.id)}
                  className={`p-4 rounded-xl text-left transition-all ${
                    selectedGuide === guide.id
                      ? 'bg-zen-ink-800 text-zen-paper shadow-zen'
                      : 'bg-white text-zen-ink-600 hover:bg-zen-ink-50 border border-zen-ink-200'
                  }`}
                >
                  <span className="block font-medium">{guide.label}</span>
                  <span className={`text-sm ${selectedGuide === guide.id ? 'text-zen-ink-300' : 'text-zen-ink-400'}`}>
                    {guide.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 背景音乐 */}
          <div className="mb-12">
            <h3 className="text-lg font-medium text-zen-ink-700 mb-4">背景音乐</h3>
            <div className="grid grid-cols-4 gap-3">
              {AMBIENT_OPTIONS.map((ambient) => (
                <button
                  key={ambient.id}
                  onClick={() => setSelectedAmbient(ambient.id)}
                  className={`py-3 px-4 rounded-xl text-center transition-all ${
                    selectedAmbient === ambient.id
                      ? 'bg-zen-ink-800 text-zen-paper shadow-zen'
                      : 'bg-white text-zen-ink-600 hover:bg-zen-ink-50 border border-zen-ink-200'
                  }`}
                >
                  <span className="text-sm">{ambient.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 开始按钮 */}
          <button
            onClick={handleStart}
            className="w-full btn-vermillion text-lg py-5"
          >
            开始冥想
          </button>

          {/* 提示 */}
          <p className="text-center text-zen-ink-400 text-sm mt-6">
            找一个安静的地方，调整呼吸，让心静下来
          </p>
        </motion.div>
      </div>
    </div>
  )
}
