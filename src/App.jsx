import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'
import lingvoAiImage from './assets/lingvo-ai.png'
import PuzzleGame from './PuzzleGame'
import { SnowfallEffect } from './SnowEffects'
import {
  fetchLeaderboard,
  leaderboardConfigured,
  saveLeaderboardEntry,
} from './leaderboardClient'

import { courseData, sections, unitLessonNames } from './courseData'

const profileFrames = [
  { id: 1, name: 'Instagram', gradient: 'linear-gradient(135deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)' },
  { id: 2, name: 'Okean', gradient: 'linear-gradient(135deg, #67e8f9, #2563eb, #7c3aed)' },
  { id: 3, name: 'Quyosh botishi', gradient: 'linear-gradient(135deg, #facc15, #f97316, #ec4899)' },
  { id: 4, name: 'Zumrad', gradient: 'linear-gradient(135deg, #a3e635, #10b981, #0f766e)' },
  { id: 5, name: 'Aurora', gradient: 'linear-gradient(135deg, #22d3ee, #8b5cf6, #f472b6)' },
  { id: 6, name: 'Olov', gradient: 'linear-gradient(135deg, #fef08a, #f97316, #dc2626)' },
  { id: 7, name: 'Muz', gradient: 'linear-gradient(135deg, #e0f2fe, #38bdf8, #6366f1)' },
  { id: 8, name: 'Konfet', gradient: 'linear-gradient(135deg, #f0abfc, #ec4899, #8b5cf6)' },
  { id: 9, name: 'Bahor', gradient: 'linear-gradient(135deg, #4ade80, #facc15, #fb7185)' },
  { id: 10, name: 'Kamalak', gradient: 'linear-gradient(135deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #8b5cf6)' },
  { id: 11, name: 'Kosmos', gradient: 'linear-gradient(135deg, #020617, #312e81, #7c3aed, #38bdf8)' },
  { id: 12, name: 'Olovli', gradient: 'linear-gradient(135deg, #7f1d1d, #dc2626, #f97316, #facc15)' },
  { id: 13, name: 'Muzli', gradient: 'linear-gradient(135deg, #ecfeff, #67e8f9, #3b82f6, #6366f1)' },
  { id: 14, name: 'Sakura', gradient: 'linear-gradient(135deg, #fdf2f8, #f9a8d4, #ec4899, #be185d)' },
  { id: 15, name: 'O‘rmon', gradient: 'linear-gradient(135deg, #052e16, #16a34a, #84cc16, #d9f99d)' },
  { id: 16, name: 'Tungi', gradient: 'linear-gradient(135deg, #111827, #374151, #6b7280, #d1d5db)' },
  { id: 17, name: 'Yulduz', gradient: 'linear-gradient(135deg, #172554, #2563eb, #facc15, #ffffff)' },
  { id: 18, name: 'Qum', gradient: 'linear-gradient(135deg, #78350f, #d97706, #fbbf24, #fde68a)' },
  { id: 19, name: 'Neon', gradient: 'linear-gradient(135deg, #0f172a, #06b6d4, #22d3ee, #d946ef)' },
  { id: 20, name: 'Sehrli', gradient: 'linear-gradient(135deg, #581c87, #9333ea, #c026d3, #f0abfc, #fef3c7)' },
]

import { FlatIcon } from './FlatIcon'

const playQuizSound = (isCorrect, enabled = true, audioContextRef) => {
  if (!enabled) return

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return

  if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
    audioContextRef.current = new AudioContextClass()
  }
  const audioContext = audioContextRef.current

  const playTone = () => {
    if (audioContext.state !== 'running') return

    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    const startTime = audioContext.currentTime

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(isCorrect ? 520 : 330, startTime)
    oscillator.frequency.exponentialRampToValueAtTime(isCorrect ? 880 : 165, startTime + 0.18)
    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.addEventListener('ended', () => {
      oscillator.disconnect()
      gain.disconnect()
    }, { once: true })
    oscillator.start(startTime)
    oscillator.stop(startTime + 0.23)
  }

  if (audioContext.state !== 'running') {
    void audioContext.resume()
      .then(playTone)
      .catch((error) => console.error('Test ovozini ishga tushirib bo‘lmadi:', error))
    return
  }

  playTone()
}

const playGiftSound = (audioContextRef) => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return

  if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
    audioContextRef.current = new AudioContextClass()
  }
  const audioContext = audioContextRef.current
  const playNotes = () => {
    if (audioContext.state !== 'running') return
    const notes = [523, 659, 784]
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()
      const startTime = audioContext.currentTime + index * 0.11
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, startTime)
      gain.gain.setValueAtTime(0.0001, startTime)
      gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18)
      oscillator.connect(gain)
      gain.connect(audioContext.destination)
      oscillator.start(startTime)
      oscillator.stop(startTime + 0.19)
      oscillator.addEventListener('ended', () => {
        oscillator.disconnect()
        gain.disconnect()
      }, { once: true })
    })
  }

  if (audioContext.state !== 'running') {
    void audioContext.resume()
      .then(playNotes)
      .catch((error) => console.error('Sovg‘a ovozini ishga tushirib bo‘lmadi.', error))
    return
  }
  playNotes()
}

const getLocalDateKey = (date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, '0'),
  String(date.getDate()).padStart(2, '0'),
].join('-')

const getPreviousDateKey = (dateKey) => {
  const date = new Date(`${dateKey}T12:00:00`)
  date.setDate(date.getDate() - 1)
  return getLocalDateKey(date)
}

const getNameFontIndex = (name) => {
  const fontIndex = [...String(name || 'Oson')].reduce(
    (total, character) => total + character.codePointAt(0),
    0,
  ) % 30
  return fontIndex
}

const getNameFontClass = (name, fontId = null) =>
  `profile-name-font-${fontId ?? getNameFontIndex(name)}`

const getPublicProfileIdPrefix = (name) => {
  const firstCharacter = String(name || '').trim().charAt(0).toUpperCase()
  return /[\p{L}\p{N}]/u.test(firstCharacter) ? firstCharacter : 'O'
}

const createPublicProfileId = (name) => {
  const randomValues = new Uint8Array(5)
  window.crypto.getRandomValues(randomValues)
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const suffix = Array.from(randomValues, (value) => alphabet[value % alphabet.length]).join('')
  return `OST-${getPublicProfileIdPrefix(name)}${suffix}`
}

const getPublicProfileId = (name) => {
  const savedId = localStorage.getItem('osontil_public_profile_id')
  const savedName = localStorage.getItem('osontil_public_profile_name') || ''
  const prefix = getPublicProfileIdPrefix(name)
  if (savedId?.startsWith(`OST-${prefix}`) && savedName === name) return savedId

  const newId = createPublicProfileId(name)
  localStorage.setItem('osontil_public_profile_id', newId)
  localStorage.setItem('osontil_public_profile_name', name)
  return newId
}

const updatePublicProfileIdForFirstNameChange = (nextName) => {
  const savedId = localStorage.getItem('osontil_public_profile_id')
  const savedName = localStorage.getItem('osontil_public_profile_name')

  if (!savedId || savedName === 'Oson_Til') {
    const nextId = createPublicProfileId(nextName)
    localStorage.setItem('osontil_public_profile_id', nextId)
    localStorage.setItem('osontil_public_profile_name', nextName)
    return nextId
  }

  return savedId
}

const optimizeProfileImage = (file) => new Promise((resolve, reject) => {
  const imageUrl = URL.createObjectURL(file)
  const image = new Image()

  image.onload = () => {
    URL.revokeObjectURL(imageUrl)
    try {
      if (!image.naturalWidth || !image.naturalHeight) {
        throw new Error('Tanlangan rasm o‘lchami noto‘g‘ri.')
      }

      const maxSize = 512
      const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

      const context = canvas.getContext('2d')
      if (!context) throw new Error('Rasmni qayta ishlash uchun canvas ochilmadi.')

      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    } catch (error) {
      reject(error)
    }
  }

  image.onerror = () => {
    URL.revokeObjectURL(imageUrl)
    reject(new Error('Tanlangan rasmni ochib bo‘lmadi.'))
  }

  image.src = imageUrl
})

const shuffleItems = (items) => {
  const shuffledItems = [...items]
  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    const item = shuffledItems[index]
    shuffledItems[index] = shuffledItems[randomIndex]
    shuffledItems[randomIndex] = item
  }

  return shuffledItems
}

const quizOptionsCache = new Map()
const QUIZ_QUESTION_COUNT = 8

const shuffleQuizQuestions = (questions, previousFirstQuestion) => {
  const shuffledQuestions = shuffleItems(questions)
  if (shuffledQuestions.length > 1 && shuffledQuestions[0].q === previousFirstQuestion) {
    const firstQuestion = shuffledQuestions[0]
    shuffledQuestions[0] = shuffledQuestions[1]
    shuffledQuestions[1] = firstQuestion
  }

  return shuffledQuestions
}

const selectQuizWords = (words, usedIndices, questionCount) => {
  const indexedWords = words.map((word, index) => ({ word, index }))
  const used = new Set(usedIndices)
  const unusedWords = shuffleItems(indexedWords.filter(({ index }) => !used.has(index)))
  const selectedFresh = unusedWords.slice(0, questionCount)
  const selectedIndices = new Set(selectedFresh.map(({ index }) => index))
  const refillWords = shuffleItems(indexedWords.filter(({ index }) => !selectedIndices.has(index)))
  const selectedWords = [
    ...selectedFresh,
    ...refillWords.slice(0, questionCount - selectedFresh.length),
  ]
  const nextUsedIndices = new Set([...used, ...selectedFresh.map(({ index }) => index)])

  return {
    selectedWords,
    nextUsedIndices: nextUsedIndices.size >= indexedWords.length ? [] : [...nextUsedIndices],
  }
}

const makeWordQuizQuestion = (word, questionType, language) => {
  const questionForms = {
    ar: [
      { q: `«${word.word}» so‘zining o‘zbekcha ma’nosi qaysi?`, opts: [word.meaning], ans: word.meaning },
      { q: `«${word.meaning}» arab tilida qanday yoziladi?`, opts: [word.word], ans: word.word },
      { q: `«${word.read}» o‘qilishiga mos arabcha so‘zni tanlang.`, opts: [word.word], ans: word.word },
    ],
    en: [
      { q: `«${word.word}» inglizcha so‘zining ma’nosi nima?`, opts: [word.meaning], ans: word.meaning },
      { q: `«${word.meaning}» ingliz tilida qanday aytiladi?`, opts: [word.word], ans: word.word },
      { q: `«${word.word}» so‘zining talaffuzini tanlang.`, opts: [word.read], ans: word.read },
    ],
    ru: [
      { q: `«${word.word}» ruscha so‘zining o‘zbekcha ma’nosi qaysi?`, opts: [word.meaning], ans: word.meaning },
      { q: `«${word.meaning}» rus tilida qanday yoziladi?`, opts: [word.word], ans: word.word },
      { q: `«${word.read}» talaffuziga mos ruscha so‘zni tanlang.`, opts: [word.word], ans: word.word },
    ],
    uz: [
      { q: `«${word.word}» so‘zining izohi qaysi?`, opts: [word.meaning], ans: word.meaning },
      { q: `«${word.meaning}» qaysi o‘zbekcha so‘zga mos?`, opts: [word.word], ans: word.word },
      { q: `«${word.word}» so‘zining yozilishini tanlang.`, opts: [word.word], ans: word.word },
    ],
  }

  const languageQuestions = questionForms[language]
  return languageQuestions[questionType % languageQuestions.length]
}

function App() {
  const [selectedLang, setSelectedLang] = useState('ar')
  const quizAudioContextRef = useRef(null)
  const giftRevealTimerRef = useRef(null)
  const [activeTab, setActiveTab] = useState('lessons')
  const [introVisible, setIntroVisible] = useState(true)
  const [wordCategory, setWordCategory] = useState('Barchasi')
  const [dictionaryAudioNotice, setDictionaryAudioNotice] = useState('')
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('osontil_theme')
    return ['white', 'gray', 'dark'].includes(savedTheme) ? savedTheme : 'white'
  })
  const [score, setScore] = useState(() => Number(localStorage.getItem('osontil_score')) || 0)
  const [qIndex, setQIndex] = useState(0)
  const [quizQuestions, setQuizQuestions] = useState([])
  const [feedback, setFeedback] = useState('')
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [notes, setNotes] = useState(() => localStorage.getItem('osontil_notes') || '')
  const [hearts, setHearts] = useState(() => Number(localStorage.getItem('osontil_hearts')) || 5)
  const [streak, setStreak] = useState(() => {
    const savedDate = localStorage.getItem('osontil_streak_last_date')
    const todayKey = getLocalDateKey(new Date())
    const isRecent = savedDate === todayKey
      || savedDate === getPreviousDateKey(todayKey)
    return isRecent ? Number(localStorage.getItem('osontil_streak')) || 0 : 0
  })
  const [streakLastDate, setStreakLastDate] = useState(() =>
    localStorage.getItem('osontil_streak_last_date') || ''
  )
  const [lessonIndex, setLessonIndex] = useState(null)
  const [lessonQuestionIndex, setLessonQuestionIndex] = useState(0)
  const [lessonAnswer, setLessonAnswer] = useState('')
  const [lessonFeedback, setLessonFeedback] = useState('')
  const [lessonHintVisible, setLessonHintVisible] = useState(false)
  const [giftRevealOpen, setGiftRevealOpen] = useState(false)
  const [giftRevealPhase, setGiftRevealPhase] = useState('opening')
  const [giftRevealFrame, setGiftRevealFrame] = useState(null)
  const [giftRevealXp, setGiftRevealXp] = useState(20)
  const [lessonExerciseQueue, setLessonExerciseQueue] = useState([])
  const lessonRetryIndexesRef = useRef([])
  const [answerHints, setAnswerHints] = useState(() =>
    Number(localStorage.getItem('osontil_answer_hints')) || 0
  )
  const [claimedChestRewards, setClaimedChestRewards] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('osontil_claimed_chests')) || {}
    } catch {
      return {}
    }
  })
  const [lessonFinished, setLessonFinished] = useState(false)
  const [activeUnitIndex, setActiveUnitIndex] = useState(null)
  const [quizFinished, setQuizFinished] = useState(false)
  const [quizHearts, setQuizHearts] = useState(5)
  const [quizCorrect, setQuizCorrect] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [dailyActivityOpen, setDailyActivityOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileFramesOpen, setProfileFramesOpen] = useState(false)
  const [viewedLeaderboardPlayer, setViewedLeaderboardPlayer] = useState(null)
  const profileImageInputRef = useRef(null)
  const [profileImage, setProfileImage] = useState(() =>
    localStorage.getItem('osontil_profile_image') || ''
  )
  const [profileFrameId, setProfileFrameId] = useState(() => {
    const savedFrameId = Number(localStorage.getItem('osontil_profile_frame'))
    return profileFrames.some((frame) => frame.id === savedFrameId) ? savedFrameId : 0
  })
  const [profileFontId, setProfileFontId] = useState(() => {
    const savedFontId = Number(localStorage.getItem('osontil_profile_font'))
    return Number.isInteger(savedFontId) && savedFontId >= 0 && savedFontId < 30
      ? savedFontId
      : getNameFontIndex(localStorage.getItem('osontil_profile_name') || 'Oson')
  })
  const [dailyGiftOpenedDate, setDailyGiftOpenedDate] = useState(() =>
    localStorage.getItem('osontil_daily_gift_opened_date') || ''
  )
  const [profileImageError, setProfileImageError] = useState('')
  const [profileName, setProfileName] = useState(() =>
    localStorage.getItem('osontil_profile_name')?.trim() || 'Oson_Til'
  )
  const [publicProfileId, setPublicProfileId] = useState(() =>
    getPublicProfileId(localStorage.getItem('osontil_profile_name')?.trim() || 'Oson_Til')
  )
  const [publicProfileIdVisible, setPublicProfileIdVisible] = useState(false)
  const [profileTagline, setProfileTagline] = useState(() =>
    (localStorage.getItem('osontil_profile_tagline') || "Til o‘rganaman").slice(0, 15)
  )
  const [namePromptOpen, setNamePromptOpen] = useState(() => {
    const savedName = localStorage.getItem('osontil_profile_name')?.trim()
    return (!savedName || savedName === 'Oson_Til')
      && localStorage.getItem('osontil_name_prompt_dismissed') !== 'true'
  })
  const [namePromptDraft, setNamePromptDraft] = useState(() =>
    localStorage.getItem('osontil_profile_name')?.trim() || 'Oson_Til'
  )
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileDraftName, setProfileDraftName] = useState(profileName)
  const [profileDraftTagline, setProfileDraftTagline] = useState(profileTagline)
  const [profileFontDraft, setProfileFontDraft] = useState(profileFontId)
  const [lastLessonDate, setLastLessonDate] = useState(() =>
    localStorage.getItem('osontil_last_lesson_date') || ''
  )
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [assistantInput, setAssistantInput] = useState('')
  const [assistantHelp, setAssistantHelp] = useState(null)
  const [assistantLoading, setAssistantLoading] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installHelpVisible, setInstallHelpVisible] = useState(false)
  const [installBannerDismissedDate, setInstallBannerDismissedDate] = useState(() =>
    localStorage.getItem('osontil_install_banner_dismissed_date') || ''
  )
  const [isAppInstalled, setIsAppInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  )
  const [assistantMessages, setAssistantMessages] = useState([
    {
      role: 'assistant',
      text: 'Salom! Men Lingvo AI yordamchisiman. Sayt, darslar yoki lug‘at bo‘yicha savolingizni yozing.',
    },
  ])
  const [quizSoundEnabled, setQuizSoundEnabled] = useState(() =>
    localStorage.getItem('osontil_quiz_sound') !== 'false'
  )
  const [snowEnabled, setSnowEnabled] = useState(() =>
    localStorage.getItem('osontil_snow_enabled') !== 'false'
  )
  const [lessonLockEnabled, setLessonLockEnabled] = useState(true)
  const [today, setToday] = useState(() => getLocalDateKey(new Date()))
  const [activityDays, setActivityDays] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('osontil_activity_days')) || []
      return saved.includes(today) ? saved : [...saved, today]
    } catch {
      return [today]
    }
  })
  const [dailyXp, setDailyXp] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('osontil_daily_goal')) || {}
    return saved.date === today ? Number(saved.xp) || 0 : 0
  })
  const [completedLessons, setCompletedLessons] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('osontil_completed_lessons')) || {}
    } catch {
      return {}
    }
  })
  const [activeLanguages, setActiveLanguages] = useState(() => {
    try {
      const savedLanguages = JSON.parse(localStorage.getItem('osontil_active_languages')) || []
      return Array.isArray(savedLanguages) ? savedLanguages : []
    } catch {
      return []
    }
  })
  const [leaderboardRows, setLeaderboardRows] = useState([])
  const [leaderboardUserId, setLeaderboardUserId] = useState('')
  const [leaderboardReady, setLeaderboardReady] = useState(false)
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  const [leaderboardError, setLeaderboardError] = useState('')

  useEffect(() => {
    localStorage.setItem('osontil_score', score)
  }, [score])

  useEffect(() => {
    localStorage.setItem('osontil_notes', notes)
  }, [notes])

  useEffect(() => {
    localStorage.setItem('osontil_hearts', hearts)
  }, [hearts])

  useEffect(() => {
    localStorage.setItem('osontil_streak', streak)
  }, [streak])

  useEffect(() => {
    localStorage.setItem('osontil_streak_last_date', streakLastDate)
  }, [streakLastDate])

  useEffect(() => {
    localStorage.setItem('osontil_completed_lessons', JSON.stringify(completedLessons))
  }, [completedLessons])

  useEffect(() => {
    localStorage.setItem('osontil_answer_hints', String(answerHints))
  }, [answerHints])

  useEffect(() => {
    localStorage.setItem('osontil_claimed_chests', JSON.stringify(claimedChestRewards))
  }, [claimedChestRewards])

  useEffect(() => {
    localStorage.setItem('osontil_active_languages', JSON.stringify(activeLanguages))
  }, [activeLanguages])

  const refreshLeaderboard = useCallback(async () => {
    if (!leaderboardConfigured) {
      setLeaderboardError('Supabase sozlamalari topilmadi.')
      return null
    }

    setLeaderboardLoading(true)
    try {
      const result = await fetchLeaderboard()
      setLeaderboardRows(result.rows)
      setLeaderboardUserId(result.userId)
      setLeaderboardError('')
      return result
    } catch (error) {
      console.error('Leaderboard ma’lumotlarini yuklab bo‘lmadi.', error)
      const errorMessage = error.message || ''
      setLeaderboardError(/anonymous sign-ins are disabled/i.test(errorMessage)
        ? 'Leaderboard uchun Supabase’da Authentication → Sign In / Providers → Anonymous Sign-Ins ni yoqing.'
        : errorMessage || 'Leaderboardni yuklab bo‘lmadi. Supabase sozlamalarini tekshiring.')
      return null
    } finally {
      setLeaderboardLoading(false)
    }
  }, [])

  useEffect(() => {
    let isActive = true

    const initializeLeaderboard = async () => {
      const result = await refreshLeaderboard()
      if (!isActive || !result) return

      if (!isActive) return

      const currentPlayer = result.rows.find((row) => row.player_id === result.userId)
      if (currentPlayer) {
        setScore((value) => Math.max(value, currentPlayer.score))
        setActiveLanguages((value) => [
          ...new Set([...value, ...currentPlayer.active_languages]),
        ])
        if (currentPlayer.name) {
          setProfileName((value) => value === 'Oson_Til' ? currentPlayer.name : value)
        }
        if (currentPlayer.avatar) {
          setProfileImage((value) => value || currentPlayer.avatar)
        }
        if (Number.isInteger(currentPlayer.profile_font)) {
          setProfileFontId(currentPlayer.profile_font)
        }
      }
      setLeaderboardReady(true)
    }

    void initializeLeaderboard()
    return () => {
      isActive = false
    }
  }, [refreshLeaderboard])

  useEffect(() => {
    if (activeTab !== 'leaderboard') return undefined

    const refreshInterval = window.setInterval(() => {
      void refreshLeaderboard()
    }, 30_000)

    return () => window.clearInterval(refreshInterval)
  }, [activeTab, refreshLeaderboard])

  useEffect(() => {
    if (
      !leaderboardReady
      || !leaderboardUserId
      || (score === 0 && activeLanguages.length === 0)
    ) return undefined

    let isActive = true
    saveLeaderboardEntry({
      name: profileName || 'Oson_Til',
      score,
      streak,
      activeLanguages,
      avatar: profileImage,
      profileFont: profileFontId,
    })
      .then(() => refreshLeaderboard())
      .catch((error) => {
        console.error('Leaderboard natijasini saqlab bo‘lmadi.', error)
        if (isActive) {
          setLeaderboardError(
            error.message || 'Natijani leaderboardga saqlab bo‘lmadi.'
          )
        }
      })

    return () => {
      isActive = false
    }
  }, [
    activeLanguages,
    leaderboardReady,
    leaderboardUserId,
    profileFontId,
    profileName,
    profileImage,
    refreshLeaderboard,
    score,
    streak,
  ])

  useEffect(() => {
    localStorage.setItem('osontil_daily_goal', JSON.stringify({ date: today, xp: dailyXp }))
  }, [today, dailyXp])

  useEffect(() => {
    localStorage.setItem('osontil_activity_days', JSON.stringify(activityDays))
  }, [activityDays])

  useEffect(() => {
    const dateCheck = window.setInterval(() => {
      const nextDate = getLocalDateKey(new Date())
      if (nextDate === today) return

      setToday(nextDate)
      setDailyXp(0)
      setActivityDays((days) => days.includes(nextDate) ? days : [...days, nextDate])
      if (
        streakLastDate
        && streakLastDate !== nextDate
        && streakLastDate !== getPreviousDateKey(nextDate)
      ) {
        setStreak(0)
      }
    }, 60_000)

    return () => window.clearInterval(dateCheck)
  }, [streakLastDate, today])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('osontil_theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('osontil_lesson_lock', lessonLockEnabled ? 'true' : 'false')
  }, [lessonLockEnabled])

  useEffect(() => {
    localStorage.setItem('osontil_quiz_sound', quizSoundEnabled ? 'true' : 'false')
  }, [quizSoundEnabled])

  useEffect(() => {
    localStorage.setItem('osontil_snow_enabled', snowEnabled ? 'true' : 'false')
  }, [snowEnabled])

  useEffect(() => {
    localStorage.setItem('osontil_profile_name', profileName)
  }, [profileName])

  useEffect(() => {
    localStorage.setItem('osontil_profile_tagline', profileTagline)
  }, [profileTagline])

  useEffect(() => {
    if (profileImage) {
      localStorage.setItem('osontil_profile_image', profileImage)
    } else {
      localStorage.removeItem('osontil_profile_image')
    }
  }, [profileImage])

  useEffect(() => {
    localStorage.setItem('osontil_profile_frame', String(profileFrameId))
  }, [profileFrameId])

  useEffect(() => {
    localStorage.setItem('osontil_profile_font', String(profileFontId))
  }, [profileFontId])

  useEffect(() => {
    localStorage.setItem('osontil_daily_gift_opened_date', dailyGiftOpenedDate)
  }, [dailyGiftOpenedDate])

  useEffect(() => {
    localStorage.setItem('osontil_last_lesson_date', lastLessonDate)
  }, [lastLessonDate])

  useEffect(() => {
    const updateScrollTopVisibility = () => setShowScrollTop(window.scrollY > 240)
    updateScrollTopVisibility()
    window.addEventListener('scroll', updateScrollTopVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollTopVisibility)
  }, [])

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const handleAppInstalled = () => {
      setIsAppInstalled(true)
      setInstallPrompt(null)
      setInstallHelpVisible(false)
    }

    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroVisible(false), 3000)
    return () => window.clearTimeout(timer)
  }, [])

  const current = courseData[selectedLang]
  const selectedProfileFrame = profileFrames.find((frame) => frame.id === profileFrameId)
  const profileNameFontClass = getNameFontClass(profileName, profileFontId)
  const profileDraftNameFontClass = getNameFontClass(profileDraftName, profileFontDraft)
  const viewedPlayerNameFontClass = getNameFontClass(
    viewedLeaderboardPlayer?.name,
    viewedLeaderboardPlayer?.profile_font,
  )
  const quizQuestionCount = quizQuestions.length || QUIZ_QUESTION_COUNT
  const activeQuestion = quizQuestions[qIndex] || current.quizzes[qIndex]
  const installApp = async () => {
    if (!installPrompt) {
      setInstallHelpVisible((visible) => !visible)
      return
    }

    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }
  const dismissInstallBanner = () => {
    const dismissedDate = getLocalDateKey(new Date())
    localStorage.setItem('osontil_install_banner_dismissed_date', dismissedDate)
    setInstallBannerDismissedDate(dismissedDate)
  }
  const getFourQuizOptions = (question, quizIndex = null) => {
    const targetSlots = [0, 1, 3, 2]
    const targetSlot = quizIndex === null ? null : targetSlots[quizIndex % targetSlots.length]
    const cacheKey = `${quizIndex ?? 'lesson'}\u0000${question.q}\u0000${question.ans}`
    const cachedOptions = quizOptionsCache.get(cacheKey)
    if (cachedOptions) return cachedOptions

    const options = [...new Set([...question.opts, question.ans])].slice(0, 4)
    const fields = ['word', 'read', 'meaning']
    const matchingField = fields.find((field) =>
      current.words.some((item) => item[field] === question.ans))
    const optionFieldMatches = fields
      .map((field) => ({
        field,
        matches: options.filter((option) => current.words.some((item) => item[field] === option)).length,
      }))
      .sort((a, b) => b.matches - a.matches)
    const bestField = matchingField || (optionFieldMatches[0]?.matches ? optionFieldMatches[0].field : null)
    const getScript = (value) => {
      if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value)) return 'arabic'
      if (/[\u0400-\u04FF]/.test(value)) return 'cyrillic'
      return 'latin'
    }
    const candidates = bestField
      ? current.words.map((item) => item[bestField])
      : [
        ...current.quizzes.flatMap((item) => [...item.opts, item.ans]),
        ...current.words.flatMap((item) => [item.word, item.read, item.meaning]),
      ].filter((candidate) => getScript(candidate) === getScript(question.ans))

    for (const candidate of candidates) {
      if (!options.includes(candidate)) options.push(candidate)
      if (options.length === 4) break
    }

    let shuffledOptions = shuffleItems(options.slice(0, 4))
    if (targetSlot !== null && shuffledOptions.length === 4) {
      const correctOptions = shuffledOptions.filter((option) => option === question.ans)
      const distractors = shuffleItems(shuffledOptions.filter((option) => option !== question.ans))
      shuffledOptions = [...distractors]
      shuffledOptions.splice(targetSlot, 0, correctOptions[0])
    }
    quizOptionsCache.set(cacheKey, shuffledOptions)
    return shuffledOptions
  }
  const [questionLead, ...questionRest] = activeQuestion.q.split(' ')
  const wordCategories = [
    'Barchasi',
    ...new Set(current.words.map((item) => item.category || 'Umumiy')),
  ]
  const visibleWords = wordCategory === 'Barchasi'
    ? current.words
    : current.words.filter((item) => (item.category || 'Umumiy') === wordCategory)

  // Ovozli o'qish funksiyasi
  const speakWord = (text, langCode) => {
    let spokenText = text
    let speechLang = langCode

    if (speechLang.startsWith('uz')) {
      spokenText = text
        .replace(/o(?:‘|’|ʻ|')/gi, 'у')
        .replace(/g(?:‘|’|ʻ|')/gi, 'г')
        .replace(/sh/gi, 'ш')
        .replace(/ch/gi, 'ч')
        .replace(/x/gi, 'х')
        .replace(/a/gi, 'а')
        .replace(/b/gi, 'б')
        .replace(/d/gi, 'д')
        .replace(/e/gi, 'э')
        .replace(/f/gi, 'ф')
        .replace(/g/gi, 'г')
        .replace(/h/gi, 'х')
        .replace(/i/gi, 'и')
        .replace(/j/gi, 'дж')
        .replace(/k/gi, 'к')
        .replace(/l/gi, 'л')
        .replace(/m/gi, 'м')
        .replace(/n/gi, 'н')
        .replace(/o/gi, 'о')
        .replace(/p/gi, 'п')
        .replace(/q/gi, 'к')
        .replace(/r/gi, 'р')
        .replace(/s/gi, 'с')
        .replace(/t/gi, 'т')
        .replace(/u/gi, 'у')
        .replace(/v/gi, 'в')
        .replace(/y/gi, 'й')
        .replace(/z/gi, 'з')
      speechLang = 'ru-RU'
    }

    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setDictionaryAudioNotice('Bu brauzer ovozli o‘qishni qo‘llamaydi.')
      return
    }

    const synthesis = window.speechSynthesis
    synthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(spokenText)
    const normalizedLang = speechLang.toLowerCase()
    const shortLang = normalizedLang.split('-')[0]
    const voices = synthesis.getVoices()
    const voice = voices.find((item) =>
      item.lang.toLowerCase().replace('_', '-') === normalizedLang
    ) || voices.find((item) =>
      item.lang.toLowerCase().startsWith(shortLang)
    )

    if (!voice && voices.length) {
      const languageNames = { ar: 'Arabcha', en: 'Inglizcha', ru: 'Ruscha', uz: 'O‘zbekcha' }
      setDictionaryAudioNotice(
        `${languageNames[langCode.split('-')[0]] || langCode} ovozi qurilmada topilmadi. Windows sozlamalaridan shu til uchun nutq ovozini o‘rnating.`
      )
      return
    }

    setDictionaryAudioNotice('')
    utterance.lang = speechLang
    utterance.rate = 0.85
    utterance.pitch = 1
    if (voice) utterance.voice = voice
    synthesis.speak(utterance)
  }

  const handleLangChange = (id) => {
    setSelectedLang(id)
    quizOptionsCache.clear()
    setDictionaryAudioNotice('')
    setQuizQuestions([])
    setQIndex(0)
    setFeedback('')
    setSelectedAnswer('')
    setWordCategory('Barchasi')
    setActiveUnitIndex(null)
    setQuizFinished(false)
    setQuizHearts(5)
    setQuizCorrect(0)
  }

  const startQuiz = () => {
    quizOptionsCache.clear()
    const historyKey = `osontil_seen_quiz_words_${selectedLang}`
    let usedIndices = []
    try {
      const savedIndices = JSON.parse(localStorage.getItem(historyKey) || '[]')
      if (Array.isArray(savedIndices)) {
        usedIndices = savedIndices.filter((index) =>
          Number.isInteger(index) && index >= 0 && index < current.words.length
        )
      }
    } catch {
      usedIndices = []
    }

    const { selectedWords, nextUsedIndices } = selectQuizWords(
      current.words,
      usedIndices,
      QUIZ_QUESTION_COUNT,
    )
    localStorage.setItem(historyKey, JSON.stringify(nextUsedIndices))
    const questions = selectedWords.map(({ word }, index) =>
      makeWordQuizQuestion(word, index % 3, selectedLang)
    )
    setQuizQuestions(shuffleQuizQuestions(questions, quizQuestions[0]?.q))
    setQIndex(0)
    setFeedback('')
    setSelectedAnswer('')
    setQuizFinished(false)
    setQuizHearts(5)
    setQuizCorrect(0)
    setActiveTab('quiz')
  }

  const awardXp = (amount) => {
    setScore((value) => value + amount)
    setDailyXp((value) => value + amount)
    setActiveLanguages((languages) =>
      languages.includes(selectedLang) ? languages : [...languages, selectedLang]
    )
    setActivityDays((days) => days.includes(today) ? days : [...days, today])
    if (streakLastDate !== today) {
      setStreak((currentStreak) =>
        streakLastDate === getPreviousDateKey(today) ? currentStreak + 1 : 1
      )
      setStreakLastDate(today)
    }
  }

  const getQuizExplanation = () => {
    const answer = activeQuestion.ans
    const matchingWord = current.words.find((item) =>
      item.word === answer || item.read === answer || item.meaning === answer
    )

    if (!matchingWord) return `«${answer}» — bu savolga to‘g‘ri javob.`
    return `«${matchingWord.word}» — ${matchingWord.meaning}.`
  }

  const checkAnswer = (opt) => {
    if (feedback) return
    const correctAns = activeQuestion.ans
    const isCorrect = opt === correctAns
    setSelectedAnswer(opt)
    playQuizSound(isCorrect, quizSoundEnabled, quizAudioContextRef)

    if (isCorrect) {
      setFeedback("To'g'ri javob! +10 ball")
      awardXp(10)
      setQuizCorrect((value) => value + 1)
    } else {
      setFeedback(`Noto'g'ri. To'g'ri javob: ${correctAns}`)
      setQuizHearts((value) => Math.max(0, value - 1))
    }
  }

  const nextQuestion = () => {
    if (qIndex + 1 >= quizQuestionCount || quizHearts === 0) {
      setQuizFinished(true)
      setFeedback('')
      setSelectedAnswer('')
      return
    }
    setFeedback('')
    setSelectedAnswer('')
    setQIndex((prev) => prev + 1)
  }

  const sectionIndex = Math.min(activeUnitIndex ?? 0, Object.keys(unitLessonNames).length - 1)
  const lessonStartIndex = sectionIndex * unitLessonNames[sectionIndex].length + (lessonIndex ?? 0)
  const lessonWords = lessonIndex !== null
    ? Array.from({ length: 6 }, (_, offset) =>
      current.words[(lessonStartIndex * 6 + offset) % current.words.length]
    )
    : []
  const lessonExercises = lessonWords.map((word, index) =>
    makeWordQuizQuestion(word, index, selectedLang)
  )
  const currentLessonExercise =
    lessonExercises[lessonExerciseQueue[lessonQuestionIndex] ?? 0] || lessonExercises[0]
  const startProfileEditing = () => {
    setProfileDraftName(profileName)
    setProfileDraftTagline(profileTagline)
    setProfileFontDraft(profileFontId)
    setProfileEditing(true)
  }
  const saveProfileEditing = () => {
    const nextName = profileDraftName.trim()
    if (nextName) {
      setProfileName(nextName)
      setPublicProfileId(updatePublicProfileIdForFirstNameChange(nextName))
    }
    setProfileTagline((profileDraftTagline.trim() || "Til o‘rganaman").slice(0, 15))
    setProfileFontId(profileFontDraft)
    setProfileEditing(false)
  }
  const dismissNamePrompt = () => {
    localStorage.setItem('osontil_name_prompt_dismissed', 'true')
    setNamePromptOpen(false)
  }
  const savePromptName = (event) => {
    event.preventDefault()
    const nextName = namePromptDraft.trim()
    if (!nextName) return
    const nextProfileName = nextName.slice(0, 10)
    setProfileName(nextProfileName)
    setPublicProfileId(updatePublicProfileIdForFirstNameChange(nextProfileName))
    dismissNamePrompt()
  }
  const handleProfileImageChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setProfileImageError('')
    if ((file.type && !file.type.startsWith('image/')) || file.size > 20 * 1024 * 1024) {
      setProfileImageError('20 MB dan kichik rasm faylini tanlang.')
      event.target.value = ''
      return
    }

    try {
      const optimizedImage = await optimizeProfileImage(file)
      setProfileImage(optimizedImage)
    } catch (error) {
      console.error('Profil rasmini yuklab bo‘lmadi.', error)
      setProfileImageError('Rasmni yuklab bo‘lmadi. Boshqa rasm tanlab ko‘ring.')
    } finally {
      event.target.value = ''
    }
  }
  const markLessonVisit = () => setLastLessonDate(getLocalDateKey(new Date()))
  const startLesson = (index) => {
    markLessonVisit()
    quizOptionsCache.clear()
    if (hearts === 0) setHearts(5)
    setLessonIndex(index)
    setLessonQuestionIndex(0)
    setLessonExerciseQueue(Array.from({ length: 6 }, (_, exerciseIndex) => exerciseIndex))
    lessonRetryIndexesRef.current = []
    setLessonAnswer('')
    setLessonFeedback('')
    setLessonHintVisible(false)
    setLessonFinished(false)
    setActiveTab('lesson-practice')
  }

  const checkLessonAnswer = (option) => {
    if (lessonFeedback || lessonFinished) return

    const exercise = currentLessonExercise
    const isCorrect = option === exercise.ans
    setLessonAnswer(option)
    playQuizSound(isCorrect, quizSoundEnabled, quizAudioContextRef)

    if (isCorrect) {
      setLessonFeedback('correct')
      awardXp(5)
    } else {
      setLessonFeedback('incorrect')
      const exerciseIndex = lessonExerciseQueue[lessonQuestionIndex]
      if (!lessonRetryIndexesRef.current.includes(exerciseIndex)) {
        lessonRetryIndexesRef.current = [...lessonRetryIndexesRef.current, exerciseIndex]
      }
      setHearts((value) => Math.max(0, value - 1))
    }
  }

  const nextLessonQuestion = () => {
    if (lessonQuestionIndex + 1 < lessonExerciseQueue.length) {
      setLessonQuestionIndex((value) => value + 1)
      setLessonAnswer('')
      setLessonFeedback('')
      setLessonHintVisible(false)
      return
    }

    if (lessonRetryIndexesRef.current.length > 0) {
      setLessonExerciseQueue(lessonRetryIndexesRef.current)
      lessonRetryIndexesRef.current = []
      setLessonQuestionIndex(0)
      setLessonAnswer('')
      setLessonFeedback('')
      setLessonHintVisible(false)
      return
    }

    if (lessonQuestionIndex + 1 >= lessonExerciseQueue.length) {
      setLessonFinished(true)
      setCompletedLessons((value) => ({
        ...value,
        [`${selectedLang}-${activeUnitIndex}-${lessonIndex}`]: true,
      }))
      awardXp(20)
      setLessonFeedback('')
      return
    }

  }

  const useAnswerHint = () => {
    if (lessonHintVisible || lessonFeedback || answerHints <= 0) return
    setAnswerHints((value) => Math.max(0, value - 1))
    setLessonHintVisible(true)
  }

  const exitLesson = () => {
    setActiveTab('lessons')
    setLessonIndex(null)
    setLessonFinished(false)
  }

  const openDailyGift = () => {
    if (dailyGiftOpenedDate === today) return

    const reward = profileFrames.find((frame) => frame.id > profileFrameId) || profileFrames[0]
    setProfileFrameId(reward.id)
    setDailyGiftOpenedDate(today)
  }

  const openChestGift = (chestIndex) => {
    const chestKey = `${selectedLang}-${activeUnitIndex}-${chestIndex}`
    if (claimedChestRewards[chestKey]) return
    const giftXp = 10 + Math.ceil(chestIndex / 5) * 5
    const reward = profileFrames.find((frame) => frame.id > profileFrameId) || profileFrames[0]
    setProfileFrameId(reward.id)
    setClaimedChestRewards((value) => ({ ...value, [chestKey]: true }))
    setGiftRevealFrame(reward)
    setGiftRevealXp(giftXp)
    setGiftRevealPhase('opening')
    setGiftRevealOpen(true)
    playGiftSound(quizAudioContextRef)
    window.clearTimeout(giftRevealTimerRef.current)
    giftRevealTimerRef.current = window.setTimeout(() => setGiftRevealPhase('reward'), 900)
    awardXp(giftXp)
    setAnswerHints((value) => value + 3)
  }

  const closeGiftReveal = () => {
    window.clearTimeout(giftRevealTimerRef.current)
    setGiftRevealOpen(false)
    setGiftRevealPhase('opening')
  }

  const getAssistantReply = (question) => {
    const query = question.toLocaleLowerCase()

    if (/qanday|qanaqa|qanqa|how/.test(query)) {
      const helpTopics = [
        {
          match: /sozlama|settings|mavzu|theme/,
          action: 'settings',
          guide: 'O‘ng yuqoridagi ⚙️ tugmasini bosing. Sozlamalarda mavzu, dars qulfi va test ovozini o‘zgartirasiz.',
        },
        {
          match: /lug'at|lug‘at|lugat|dictionary|tarjima|so'z|soz/,
          action: 'dictionary',
          guide: 'Yuqoridagi “Lug‘at” bo‘limini oching. Kerakli tilni tanlab, so‘z ma’nosi va talaffuzini ko‘ring.',
        },
        {
          match: /test|quiz/,
          action: 'quiz',
          guide: '“Testlar” bo‘limiga o‘ting va to‘g‘ri javobni tanlang. Har bir to‘g‘ri javob ball beradi.',
        },
        {
          match: /qayd|eslatma|yondaftarcha|note/,
          action: 'notes',
          guide: '“Yondaftarcha” bo‘limini ochib, qaydlaringizni yozing. Ular avtomatik saqlanadi.',
        },
        {
          match: /dars|lesson/,
          action: 'lessons',
          guide: '“Darslar” bo‘limini tanlang, so‘ng kerakli bo‘lim kartasini bosing.',
        },
      ]
      const helpTopic = helpTopics.find((topic) => topic.match.test(query))
      setAssistantHelp(helpTopic || {
        action: null,
        guide: 'O‘ngdagi robot yordamchisidan foydalanib, saytdagi darslar, lug‘at, testlar, qaydlar yoki sozlamalar haqida so‘rashingiz mumkin.',
      })
      return 'Qaysi usul qulay? Men kerakli bo‘limni o‘zim ochib beraman yoki qadam-baqadam o‘rgataman.'
    }

    setAssistantHelp(null)

    if (/sozlama|settings|mavzu|theme/.test(query)) {
      setSettingsOpen(true)
      return 'Sozlamalarni ochdim. Bu yerdan sayt mavzusini, darslar qulflanishini va test ovozini o‘zgartirishingiz mumkin.'
    }

    if (/lug'at|lug‘at|lugat|dictionary/.test(query)) {
      setWordCategory('Barchasi')
      setActiveTab('dictionary')
      return `“${current.name}” lug‘atini ochdim. So‘zlarni qidirib, tarjima va talaffuzini ko‘rishingiz mumkin.`
    }

    if (/test|quiz/.test(query)) {
      startQuiz()
      return 'Testlar bo‘limini ochdim. Javob variantini tanlab, bilimingizni tekshiring!'
    }

    if (/qayd|eslatma|yondaftarcha|note/.test(query)) {
      setActiveTab('notes')
      return 'Yondaftarchani ochdim. Qaydlaringiz avtomatik saqlanadi.'
    }

    if (/dars|lesson/.test(query)) {
      setActiveTab('lessons')
      return `“${current.name}” darslari ochildi. Dars bo‘limini tanlab, o‘rganishni boshlang.`
    }

    if (/ball|xp|score/.test(query)) {
      return `Sizda hozir ${score} ball bor. Dars va testlarni bajarib, yana ball to‘plashingiz mumkin.`
    }

    const requestedCourse = Object.entries(courseData).find(([, course]) =>
      query.includes(course.name.toLocaleLowerCase())
    )?.[1] || current
    const matchingWord = requestedCourse.words.find((item) =>
      [item.word, item.read, item.meaning].some((value) =>
        query.includes(value.toLocaleLowerCase())
      )
    )

    if (matchingWord) {
      return `${matchingWord.word} (${matchingWord.read}) — ${matchingWord.meaning}.`
    }

    if (/til|language/.test(query)) {
      const languages = Object.values(courseData).map((course) => course.name).join(', ')
      return `Saytda quyidagi kurslar bor: ${languages}. Chap menyudan tilni tanlashingiz mumkin.`
    }

    return 'Men Oson Til saytidan foydalanishda yordam beraman: darslar, lug‘at, testlar, yondaftarcha va sozlamalar haqida so‘rashingiz mumkin. Masalan, “kitob tarjimasi” yoki “testlarni och”.'
  }

  const chooseAssistantHelp = (choice) => {
    if (!assistantHelp) return

    if (choice === 'open') {
      switch (assistantHelp.action) {
        case 'settings':
          setSettingsOpen(true)
          break
        case 'dictionary':
          setWordCategory('Barchasi')
          setActiveTab('dictionary')
          break
        case 'quiz':
          startQuiz()
          break
        case 'notes':
          setActiveTab('notes')
          break
        case 'lessons':
          setActiveTab('lessons')
          break
        default:
          break
      }
    }

    const reply = choice === 'guide'
      ? assistantHelp.guide
      : assistantHelp.action
        ? 'Kerakli bo‘limni ochdim. Endi davom etishingiz mumkin.'
        : 'Qaysi bo‘limni ochay: darslar, lug‘at, testlar, yondaftarcha yoki sozlamalar?'
    setAssistantMessages((messages) => [...messages, { role: 'assistant', text: reply }])
    setAssistantHelp(null)
  }

  const findDictionaryTranslation = (question) => {
    const query = question.toLocaleLowerCase()
    const courses = [current, ...Object.values(courseData).filter((course) => course !== current)]
    const match = courses
      .flatMap((course) => course.words)
      .find((item) =>
        [item.word, item.read, item.meaning].some((value) =>
          value.length > 1 && query.includes(value.toLocaleLowerCase())
        )
      )

    return match ? `${match.word} (${match.read}) — ${match.meaning}.` : null
  }

  const translateWithMyMemory = async (question) => {
    const query = question.toLocaleLowerCase()
    const isArabic = /[\u0600-\u06FF]/.test(question)
    const isCyrillic = /[\u0400-\u04FF]/.test(question)
    const fromHint = query.match(/(?:from\s+)?(ingliz(?:cha)?|english|rus(?:cha)?|russian|arab(?:cha)?|arabic|o['‘’ʻ]?zbek(?:cha)?|uzbek)(?:\s+tili)?dan/)
    const toHint = query.match(/(?:to\s+|into\s+|)(ingliz(?:cha)?|english|rus(?:cha)?|russian|arab(?:cha)?|arabic|o['‘’ʻ]?zbek(?:cha)?|uzbek)(?:\s+tili)?(?:ga|iga|dan)?/)
    const languageCode = (hint) => (
      /ingliz|english/.test(hint) ? 'en'
        : /rus|russian/.test(hint) ? 'ru'
          : /arab/.test(hint) ? 'ar'
            : 'uz'
    )

    let sourceLanguage = fromHint ? languageCode(fromHint[1]) : null
    let targetLanguage = toHint && /(?:ga|iga|into|to)/.test(query) ? languageCode(toHint[1]) : null

    if (!sourceLanguage) {
      if (isArabic) sourceLanguage = 'ar'
      else if (isCyrillic) sourceLanguage = 'ru'
      else {
        const cleanedQuery = query
          .replace(/[^a-z\u00C0-\u024F\s]/gi, ' ')
          .trim()
        const words = cleanedQuery.split(/\s+/).filter(Boolean)
        const matchesSelectedLanguage = words.some((word) =>
          current.words.some((item) =>
            [item.word, item.read].some((value) =>
              value && value.toLocaleLowerCase() === word
            )
          )
        )
        sourceLanguage = matchesSelectedLanguage ? selectedLang : 'uz'
      }
    }

    if (!targetLanguage) {
      targetLanguage = sourceLanguage === 'uz' ? selectedLang : 'uz'
    }

    if (sourceLanguage === targetLanguage) {
      sourceLanguage = targetLanguage === 'uz' ? (selectedLang === 'uz' ? 'en' : selectedLang) : 'uz'
    }

    const translationText = question
      .replace(/(?:tarjimasini|tarjimasi|tarjima|translate|translation|meaning|ma['‘’ʻ]?nosi|nimani anglatadi|nima degani|nima|degani|qil(?:ib)?|ber|so['‘’ʻ]?zining|so['‘’ʻ]?zi|word|what does|what is|please|iltimos)/gi, ' ')
      .replace(/(?:from|into|to|ingliz(?:cha)?|english|rus(?:cha)?|russian|arab(?:cha)?|arabic|o['‘’ʻ]?zbek(?:cha)?|uzbek)(?:ga|dan)?|tilidan|tiliga|tili/gi, ' ')
      .replace(/[?!.,:;"“”]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

    if (!translationText) {
      throw new Error('Tarjima qilinadigan so‘z yoki jumlani yozing.')
    }

    if (new TextEncoder().encode(translationText).length > 500) {
      throw new Error('MyMemory bitta so‘rovda 500 baytgacha tarjima qiladi.')
    }

    const params = new URLSearchParams({
      q: translationText,
      langpair: `${sourceLanguage}|${targetLanguage}`,
    })
    const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`)
    if (!response.ok) {
      throw new Error('MyMemory xizmatiga ulanib bo‘lmadi. Internetni tekshirib qayta urinib ko‘ring.')
    }

    const result = await response.json()
    if (result.quotaFinished) {
      throw new Error('MyMemory bepul kunlik 5 000 belgilik limit tugadi.')
    }
    if (result.responseStatus !== 200 || !result.responseData?.translatedText) {
      throw new Error('Bu so‘z uchun tarjima topilmadi.')
    }

    const translatedText = result.responseData.translatedText.trim()
    if (translatedText.toLocaleLowerCase() === translationText.toLocaleLowerCase()) {
      throw new Error('MyMemory bu so‘z uchun mos tarjima topmadi.')
    }

    return `${translationText} — ${translatedText}`
  }

  const sendAssistantMessage = async (event) => {
    event.preventDefault()
    const question = assistantInput.trim()
    if (!question) return

    setAssistantInput('')
    setAssistantHelp(null)
    const userMessage = { role: 'user', text: question }

    if (/tarjima|translate|translation|meaning|ma['‘’ʻ]?nosi|nima\s+degani|inglizcha[?‘’ʻ]?si|ruscha[?‘’ʻ]?si|arabcha[?‘’ʻ]?si|o['‘’ʻ]?zbekcha[?‘’ʻ]?si/.test(question.toLocaleLowerCase())
      && !/qanday|qanaqa|qanqa|how/.test(question.toLocaleLowerCase())
    ) {
      setAssistantMessages((messages) => [...messages, userMessage])
      const targetIsExplicit = /ingliz(?:cha)?ga|ingliz\s+tiliga|to\s+english|into\s+english|english\s+to|rus(?:cha)?ga|rus\s+tiliga|to\s+russian|into\s+russian|arab(?:cha)?ga|arab\s+tiliga|to\s+arabic|into\s+arabic/.test(question.toLocaleLowerCase())
      const localTranslation = targetIsExplicit ? null : findDictionaryTranslation(question)
      if (localTranslation) {
        setAssistantMessages((messages) => [
          ...messages,
          { role: 'assistant', text: localTranslation },
        ])
        return
      }

      setAssistantLoading(true)
      try {
        const translation = await translateWithMyMemory(question)
        setAssistantMessages((messages) => [...messages, { role: 'assistant', text: translation }])
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Noma’lum xatolik yuz berdi.'
        setAssistantMessages((messages) => [
          ...messages,
          { role: 'assistant', text: `Tarjima bajarilmadi: ${reason}` },
        ])
      } finally {
        setAssistantLoading(false)
      }
      return
    }

    const reply = getAssistantReply(question)
    setAssistantMessages((messages) => [
      ...messages,
      userMessage,
      { role: 'assistant', text: reply },
    ])
  }

  const weekdayLabels = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh']
  const activityWeek = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${today}T12:00:00`)
    date.setDate(date.getDate() - (6 - index))
    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-')
    return {
      dateKey,
      day: date.getDate(),
      label: weekdayLabels[date.getDay()],
      completed: activityDays.includes(dateKey),
      isToday: dateKey === today,
    }
  })

  return (
    <>
      {snowEnabled && <SnowfallEffect />}
      {!isAppInstalled && installBannerDismissedDate !== today && (
        <aside className="install-app-banner" aria-label="Oson Til ilovasini o‘rnatish">
          <div className="install-app-content">
            <span>Oson Til’ni telefonga ilova qilib o‘rnating</span>
            <button type="button" onClick={installApp}>
              Ilovani yuklab olish
            </button>
            <button
              type="button"
              className="install-app-close"
              onClick={dismissInstallBanner}
              aria-label="Ilovani o‘rnatish bannerini yopish"
            >
              ×
            </button>
          </div>
          {installHelpVisible && (
            <p className="install-app-help" role="status">
              Brauzer menyusidan “Ilovani o‘rnatish” yoki “Bosh ekranga qo‘shish”ni tanlang.
            </p>
          )}
        </aside>
      )}
      {namePromptOpen && !introVisible && (
        <div className="name-prompt-overlay">
          <section className="name-prompt" role="dialog" aria-modal="true" aria-labelledby="name-prompt-title">
            <h2 id="name-prompt-title">Iltimos, nomingizni o‘zgartiring</h2>
            <form onSubmit={savePromptName}>
              <input
                value={namePromptDraft}
                maxLength={10}
                onChange={(event) => setNamePromptDraft(event.target.value.slice(0, 10))}
                aria-label="Yangi ism"
                placeholder="Ismingiz"
                required
              />
              <button type="submit">Saqlash</button>
            </form>
            <button type="button" className="name-prompt-skip" onClick={dismissNamePrompt}>
              Hozir emas
            </button>
          </section>
        </div>
      )}
      {introVisible && (
        <div className="intro-splash" role="status" aria-label="Oson Til">
          <div className="intro-brand">
            <FlatIcon name="brand" />
            <svg className="intro-name" viewBox="0 0 500 120" role="img" aria-label="Oson Til">
              <text
                className="intro-name-outline"
                x="250"
                y="78"
                textAnchor="middle"
                pathLength="100"
              >
                Oson Til
              </text>
              <text
                className="intro-name-fill"
                x="250"
                y="78"
                textAnchor="middle"
              >
                Oson Til
              </text>
              <circle className="intro-pen" cx="42" cy="78" r="4" />
            </svg>
          </div>
        </div>
      )}
      <div
        className="lms-container"
        style={{
          '--lang-accent': current.accent,
          '--lang-accent-dark': current.accentDark,
          '--brand-blue': '#60a5fa',
        }}
      >
        {/* CHAP TOMONDAGI MENYU */}
        <aside className="sidebar">
          <div className="brand-logo">
            <FlatIcon name="brand" />
            <span className="brand-name">Oson Til</span>
          </div>

          <div className="menu-label">Tillar</div>
          <div className="menu-list">
            {Object.keys(courseData).map((key) => (
              <button
                key={key}
                onClick={() => handleLangChange(key)}
                className={`nav-item ${selectedLang === key ? 'active' : ''}`}
              >
                <span>{courseData[key].flag}</span>
                <span>{courseData[key].name}</span>
              </button>
            ))}
          </div>

          <div className="menu-label desktop-only">Bo'limlar</div>
          <div className="menu-list desktop-only">
            {[...sections]
              .filter((sec) => sec.id !== 'notes')
              .sort((first, second) => {
                if (first.id === 'quiz') return 1
                if (second.id === 'quiz') return -1
                return 0
              })
              .map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => {
                    if (sec.id === 'quiz') startQuiz()
                    else {
                      if (sec.id === 'lessons') markLessonVisit()
                      setActiveTab(sec.id)
                    }
                  }}
                  className={`nav-item ${activeTab === sec.id ? 'active' : ''}`}
                >
                  <FlatIcon name={sec.icon} />
                  <span>{sec.title}</span>
                </button>
              ))}
            <button
              type="button"
              className={`nav-item puzzle-menu-item ${activeTab === 'puzzle' ? 'active' : ''}`}
              onClick={() => setActiveTab('puzzle')}
            >
              <FlatIcon name="puzzle" />
              <span>Puzzle</span>
            </button>
          </div>

          <div className="score-badge">
            <FlatIcon name="trophy" />
            Ball: {score}
          </div>

          <div className="sidebar-footer">
            <a href="https://github.com" target="_blank" rel="noreferrer">
              by Zizu
            </a>
          </div>

          <button
            type="button"
            className="settings-button desktop-settings"
            onClick={() => setProfileOpen(true)}
            aria-label="Profilni ochish"
          >
            <i className="fi fi-bs-user-gear settings-user-icon" aria-hidden="true" />
            <span>Profil</span>
          </button>
        </aside>

        {/* ASOSIY ISHCHI MAYDON */}
        <main className={`main-area ${activeTab === 'quiz' ? 'quiz-active' : ''}`}>
          <header className="page-header">
            <h1>
              {current.flag} {current.name}
            </h1>
            <div className="header-actions">
              <div className="theme-switcher" aria-label="Sayt mavzusi">
                {[
                  ['white', 'Oq'],
                  ['gray', 'Kulrang'],
                  ['dark', 'Qora'],
                ].map(([themeId, label]) => (
                  <button
                    key={themeId}
                    type="button"
                    className={`theme-btn ${theme === themeId ? 'active' : ''}`}
                    onClick={() => setTheme(themeId)}
                    aria-pressed={theme === themeId}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="header-score">
                <FlatIcon name="trophy" />
                {score} ball
              </span>
            </div>
          </header>

          {/* Mobil ekranda bo'lim tanlash tugmalari */}
          <div className="mobile-tabs">
            {sections.filter((sec) => sec.id !== 'leaderboard').map((sec) => (
              <button
                key={sec.id}
                onClick={() => {
                  if (sec.id === 'quiz') startQuiz()
                  else {
                    if (sec.id === 'lessons') markLessonVisit()
                    setActiveTab(sec.id)
                  }
                }}
                className={`tab-pill ${activeTab === sec.id ? 'active' : ''}`}
              >
                <FlatIcon name={sec.icon} />
                {sec.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`mobile-leaderboard-nav ${activeTab === 'leaderboard' ? 'active' : ''}`}
            onClick={() => setActiveTab((tab) => tab === 'leaderboard' ? 'lessons' : 'leaderboard')}
            aria-current={activeTab === 'leaderboard' ? 'page' : undefined}
          >
            {snowEnabled && (
              <span
                className="leaderboard-snow-cap"
                aria-hidden="true"
              />
            )}
            <span className="mobile-leaderboard-icon"><FlatIcon name="trophy" /></span>
            <span>Leaderboard</span>
          </button>

          <div className="mobile-profile-actions">
            <button
              type="button"
              className={`mobile-profile-game ${activeTab === 'puzzle' ? 'active' : ''}`}
              onClick={() => setActiveTab('puzzle')}
              aria-label="O‘yin bo‘limini ochish"
            >
              <FlatIcon name="game" />
            </button>
            <button
              type="button"
              className="settings-button mobile-settings"
              onClick={() => setProfileOpen(true)}
              aria-label="Profilni ochish"
            >
              <i className="fi fi-bs-user-gear settings-user-icon" aria-hidden="true" />
            </button>
          </div>

          {profileOpen && (
            <div
              className="profile-overlay"
              role="presentation"
              onMouseDown={() => setProfileOpen(false)}
            >
              <section
                className={`profile-page ${settingsOpen ? 'profile-background-blur' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label="Profil"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <header className="profile-header">
                  <button
                    type="button"
                    className="profile-back"
                    onClick={() => {
                      setProfileOpen(false)
                    }}
                    aria-label="Profilni yopish"
                  >
                    ←
                  </button>
                  <h2>Profil</h2>
                  <button
                    type="button"
                    className="profile-settings"
                    onClick={() => setSettingsOpen(true)}
                    aria-label="Sozlamalarni ochish"
                  >
                    <i
                      className="fa-solid fa-gear"
                      style={{ color: 'rgb(61, 169, 40)' }}
                      aria-hidden="true"
                    />
                  </button>
                </header>

                <div className={`profile-identity ${profileEditing ? 'editing' : ''}`}>
                  <button
                    type="button"
                    className={`profile-avatar ${lastLessonDate === today ? 'active' : 'inactive'} ${selectedProfileFrame ? 'reward-frame' : ''}`}
                    style={selectedProfileFrame ? { '--profile-frame-gradient': selectedProfileFrame.gradient } : undefined}
                    onClick={() => profileImageInputRef.current?.click()}
                    aria-label="Galereyadan profil rasmi tanlash"
                    title="Rasm tanlash"
                  >
                    {profileImage ? (
                      <img className="profile-avatar-face" src={profileImage} alt="" />
                    ) : (
                      <span className={`profile-avatar-name ${profileNameFontClass}`}>
                        {profileName.trim().slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="profile-status" />
                  </button>
                  <input
                    ref={profileImageInputRef}
                    className="profile-image-input"
                    type="file"
                    accept="image/*"
                    onChange={handleProfileImageChange}
                    aria-label="Profil rasmi fayli"
                  />
                  <div className="profile-name-row">
                    {profileEditing ? (
                      <form
                        className="profile-edit-fields"
                        onSubmit={(event) => {
                          event.preventDefault()
                          saveProfileEditing()
                        }}
                      >
                        <div className="profile-font-picker" aria-label="Profil shriftini tanlash">
                          <span>Nom shrifti</span>
                          <div>
                            {Array.from({ length: 30 }, (_, fontId) => (
                              <button
                                key={fontId}
                                type="button"
                                className={`profile-font-option profile-name-font-${fontId} ${profileFontDraft === fontId ? 'selected' : ''}`}
                                onClick={() => setProfileFontDraft(fontId)}
                                aria-label={`${fontId + 1}-shrift`}
                                aria-pressed={profileFontDraft === fontId}
                              >
                                Aa
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          value={profileDraftName}
                          maxLength={10}
                          className={profileImage ? '' : profileDraftNameFontClass}
                          onChange={(event) => setProfileDraftName(event.target.value.slice(0, 10))}
                          aria-label="Profil ismi"
                          placeholder="Profil nomi"
                        />
                        <input
                          value={profileDraftTagline}
                          maxLength={15}
                          onChange={(event) => setProfileDraftTagline(event.target.value.slice(0, 15))}
                          aria-label="Profil tavsifi"
                          placeholder="Profil tavsifi"
                        />
                      </form>
                    ) : (
                      <div className="profile-edit-current">
                        <strong className={profileNameFontClass}>{profileName}</strong>
                        <p>{profileTagline}</p>
                      </div>
                    )}
                    <button
                      type="button"
                      className={`profile-edit ${profileEditing ? 'saving' : ''}`}
                      onClick={profileEditing ? saveProfileEditing : startProfileEditing}
                      aria-label={profileEditing ? 'Profilni saqlash' : 'Profilni tahrirlash'}
                    >
                      {profileEditing ? '✓' : <i className="fi fi-sc-pen-swirl" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
                {profileImageError && (
                  <p className="profile-image-error" role="alert">{profileImageError}</p>
                )}

                <div className="profile-stats">
                  <div><span>⭐</span><strong>{score}</strong><small>XP</small></div>
                  <div><span>🔥</span><strong>{streak}</strong><small>Streak</small></div>
                  <div><span>❤️</span><strong>{hearts}</strong><small>Jon</small></div>
                </div>

                <div className="profile-user-id">
                  <wa-icon
                    name="id-card"
                    style={{ color: 'rgb(79, 205, 53)' }}
                    aria-hidden="true"
                  />
                  <span>
                    <small>User ID</small>
                    <strong title={publicProfileId}>
                      {publicProfileIdVisible ? publicProfileId : '•'.repeat(publicProfileId.length)}
                    </strong>
                  </span>
                  <button
                    type="button"
                    className="profile-user-id-toggle"
                    onClick={() => setPublicProfileIdVisible((visible) => !visible)}
                    aria-label={publicProfileIdVisible ? 'User ID ni yashirish' : 'User ID ni ko‘rsatish'}
                    title={publicProfileIdVisible ? 'Yashirish' : 'Ko‘rsatish'}
                  >
                    <wa-icon
                      name={publicProfileIdVisible ? 'eye-slash' : 'eye'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="profile-menu">
                  <button type="button" onClick={() => {
                    setActiveTab('lessons')
                    setProfileOpen(false)
                  }}>
                    <span><FlatIcon name="statistics" /></span><strong>O‘qish statistikasi</strong><b>›</b>
                  </button>
                  <button type="button" onClick={() => {
                    setActiveTab('lessons')
                    setProfileOpen(false)
                  }}>
                    <span><FlatIcon name="book" /></span><strong>Mening darslarim</strong><b>›</b>
                  </button>
                  <button type="button" onClick={() => setProfileFramesOpen((open) => !open)}>
                    <span><FlatIcon name="trophy" /></span><strong>Yutuqlarim</strong><b>›</b>
                  </button>
                  <button type="button" onClick={() => setDailyActivityOpen(true)}>
                    <span><FlatIcon name="calendar" /></span><strong>Kunlik faollik</strong><b>›</b>
                  </button>
                  <button type="button" onClick={() => setSettingsOpen(true)}>
                    <span><FlatIcon name="globe" /></span><strong>Til darajasi</strong><b>A1</b>
                  </button>
                </div>
                <button
                  type="button"
                  className="profile-logout"
                  onClick={() => {
                    setProfileName('Oson_Til')
                    setProfileTagline("Til o‘rganaman")
                    setProfileImage('')
                    setProfileFrameId(0)
                    setProfileEditing(false)
                    localStorage.removeItem('osontil_public_profile_id')
                    localStorage.removeItem('osontil_public_profile_name')
                    const resetPublicProfileId = createPublicProfileId('Oson_Til')
                    localStorage.setItem('osontil_public_profile_id', resetPublicProfileId)
                    localStorage.setItem('osontil_public_profile_name', 'Oson_Til')
                    setPublicProfileId(resetPublicProfileId)
                    setPublicProfileIdVisible(false)
                    setNamePromptOpen(true)
                    setNamePromptDraft('Oson_Til')
                    localStorage.removeItem('osontil_name_prompt_dismissed')
                    setActiveTab('lessons')
                    setProfileOpen(false)
                  }}
                >
                  <FlatIcon name="logout" />
                  <strong>Hisobdan chiqish</strong>
                </button>
                {profileFramesOpen && (
                  <div className="profile-frame-library">
                    <h3>Profil ramkalari</h3>
                    <p>Kunlik sovg‘alarni ochib yangi ramkalarni yig‘ing.</p>
                    <div className="profile-frame-grid">
                      {profileFrames.map((frame) => (
                        <div
                          key={frame.id}
                          className={`profile-frame-option ${profileFrameId === frame.id ? 'selected' : ''}`}
                          style={{ '--profile-frame-gradient': frame.gradient }}
                        >
                          <span />
                          <strong>{frame.name}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* 1. DARSLAR BO'LIMI */}
          {activeTab === 'lessons' && (
            <>
              <div className="learning-stats">
                <div className="learning-stat">
                  <span className="learning-stat-icon">🔥</span>
                  <span><strong>{streak}</strong> streak</span>
                </div>
                <div className="learning-stat">
                  <span className="learning-stat-icon">❤️</span>
                  <span><strong>{hearts}</strong> jon</span>
                </div>
                <div className="learning-stat">
                  <span className="learning-stat-icon">⭐</span>
                  <span><strong>{score}</strong> XP</span>
                </div>
              </div>
              <section className="daily-goal" aria-label="Kundalik bosqich">
                <div className="daily-goal-heading">
                  <div>
                    <span className="daily-goal-kicker">KUNDALIK BOSQICH</span>
                    <h3>Bugun 30 XP yig‘ing</h3>
                  </div>
                  <span className="daily-goal-count">{Math.min(dailyXp, 30)} / 30 XP</span>
                </div>
                <div className="daily-goal-track">
                  <span style={{ width: `${Math.min((dailyXp / 30) * 100, 100)}%` }} />
                </div>
                <div className="daily-steps" aria-label="Kundalik XP bosqichlari">
                  {[10, 20, 30].map((step) => (
                    <div
                      key={step}
                      className={`daily-step ${dailyXp >= step ? 'completed' : ''}`}
                    >
                      <span>{dailyXp >= step ? '✓' : step}</span>
                      <small>{step === 30 ? 'Maqsad' : `${step} XP`}</small>
                    </div>
                  ))}
                </div>
              </section>
              <section className="course-map" aria-label="Darslar xaritasi">
                <div className="unit-banner">
                  {activeUnitIndex !== null && (
                    <button
                      type="button"
                      className="unit-back"
                      onClick={() => setActiveUnitIndex(null)}
                    >
                      Bo‘limlarga qaytish
                    </button>
                  )}
                  <div>
                    <span>{activeUnitIndex === null ? 'DARS BO‘LIMLARI' : `${activeUnitIndex + 1}-BO‘LIM`}</span>
                    <h2>
                      {activeUnitIndex === null
                        ? 'Bo‘limni tanlang'
                        : `${current.lessons[activeUnitIndex].title.replace(/^\d+-dars:\s*/, '')} darslari`}
                    </h2>
                  </div>
                </div>

                <div className="unit-divider">
                  <span>{current.name}</span>
                </div>

                {activeUnitIndex === null ? (
                  <div className="unit-grid">
                    {current.lessons.map((lesson, index) => (
                      <button
                        key={lesson.id}
                        type="button"
                        className="unit-card"
                        onClick={() => setActiveUnitIndex(index)}
                      >
                        <span className="unit-card-number">{index + 1}</span>
                        <span className="unit-card-icon">★</span>
                        <strong>{lesson.title.replace(/^\d+-dars:\s*/, '')}</strong>
                        <small>{lesson.desc}</small>
                        <span className="unit-card-action">20 darsni ochish →</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="lesson-path twenty-lesson-path">
                    {unitLessonNames[activeUnitIndex].map((lessonName, index) => {
                      const completionKey = `${selectedLang}-${activeUnitIndex}-${index}`
                      const isComplete = completedLessons[completionKey]
                      const previousComplete = index === 0 || completedLessons[`${selectedLang}-${activeUnitIndex}-${index - 1}`]
                      const isUnlocked = !lessonLockEnabled || previousComplete
                      const isChestLesson = [4, 9, 14, 19].includes(index)
                      const chestKey = `${selectedLang}-${activeUnitIndex}-${index}`
                      const isChestComplete = isChestLesson && claimedChestRewards[chestKey]
                      const isCurrent = isUnlocked && !isComplete && !isChestComplete
                      return (
                        <div
                          key={lessonName}
                          className={`path-stop stop-${index % 5} ${isComplete ? 'complete' : ''} ${isCurrent ? 'current' : ''} ${isUnlocked ? '' : 'locked'}`}
                        >
                          {isCurrent && (
                            <div className="start-label">
                              {index === 0 ? 'BOSHLASH' : isChestLesson ? 'SOVG‘ANI OCHISH' : 'DAVOM ETISH'}
                              <span />
                            </div>
                          )}
                          {isChestLesson ? (
                            <button
                              type="button"
                              className="lesson-node lesson-chest-node"
                              onClick={() => openChestGift(index)}
                              disabled={!isUnlocked || isChestComplete}
                              aria-label={`${index + 1}-dars sovg‘asi${isUnlocked ? '' : ' - qulflangan'}`}
                              title={isChestComplete ? 'Sovg‘a ochilgan' : 'Sovg‘ani ochish'}
                            >
                              🎁
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="lesson-node"
                              onClick={() => isUnlocked && startLesson(index)}
                              disabled={!isUnlocked}
                              aria-label={`${index + 1}-dars: ${lessonName}${isUnlocked ? '' : ' - qulflangan'}`}
                            >
                              {isComplete ? '★' : isUnlocked ? '★' : '🔒'}
                            </button>
                          )}
                          <span className="path-stop-title">
                            {isChestLesson ? `${index + 1}-sovg‘a` : `${index + 1}-dars: ${lessonName}`}
                          </span>
                          {index < unitLessonNames[activeUnitIndex].length - 1 && <div className="path-line" />}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'leaderboard' && (
            <section className="leaderboard-page" aria-labelledby="leaderboard-title">
              <div className="leaderboard-header">
                <div>
                  <span className="leaderboard-kicker">UMUMIY REYTING</span>
                  <h2 id="leaderboard-title">Hamma tillar bo‘yicha leaderboard</h2>
                </div>
                <div className="leaderboard-header-actions">
                  <div className="leaderboard-total">
                    <strong>{leaderboardRows.length}</strong>
                    <span>ishtirokchi</span>
                  </div>
                  <button
                    type="button"
                    className="leaderboard-refresh"
                    onClick={refreshLeaderboard}
                    disabled={leaderboardLoading}
                  >
                    {leaderboardLoading ? 'Yuklanmoqda…' : 'Yangilash'}
                  </button>
                </div>
              </div>

              <div className="leaderboard-ranking">
                {leaderboardError && (
                  <p className="leaderboard-error" role="alert">{leaderboardError}</p>
                )}
                {leaderboardLoading && (
                  <p className="leaderboard-message" role="status">Reyting yuklanmoqda…</p>
                )}
                {!leaderboardLoading && !leaderboardError && leaderboardRows.length === 0 && (
                  <p className="leaderboard-message">Hozircha ishtirokchilar yo‘q. Birinchi bo‘lib darsni bajaring!</p>
                )}
                <ol className="leaderboard-list">
                  {leaderboardRows.map((player, index) => {
                    const isCurrentPlayer = player.player_id === leaderboardUserId
                    const playerName = isCurrentPlayer ? profileName : player.name
                    const playerNameFontClass = getNameFontClass(
                      playerName,
                      isCurrentPlayer ? profileFontId : player.profile_font,
                    )
                    const playerLanguages = player.active_languages
                      .map((languageId) => courseData[languageId]?.name)
                      .filter(Boolean)

                    return (
                      <li
                        key={player.player_id}
                        className={`leaderboard-entry ${isCurrentPlayer ? 'current' : ''}`}
                        onClick={() => setViewedLeaderboardPlayer(player)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            setViewedLeaderboardPlayer(player)
                          }
                        }}
                      >
                        <span className={`leaderboard-rank ${index < 3 ? `top-${index + 1}` : ''}`}>
                          {index + 1}
                        </span>
                        {(isCurrentPlayer ? profileImage : player.avatar) ? (
                          <img
                            className="leaderboard-avatar"
                            src={isCurrentPlayer ? profileImage : player.avatar}
                            alt={`${playerName} rasmi`}
                          />
                        ) : (
                          <span className={`leaderboard-avatar leaderboard-avatar-default ${playerNameFontClass}`}>
                            {playerName.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="leaderboard-user">
                          <strong className={playerNameFontClass}>{playerName}</strong>
                          <span>{playerLanguages.length ? playerLanguages.join(' · ') : 'Hali til tanlanmagan'}</span>
                        </span>
                        <span className="leaderboard-score">
                          <strong>{player.score}</strong>
                          <span>XP</span>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>

              <div className="leaderboard-languages">
                <h3>Siz ishlayotgan tillar</h3>
                {activeLanguages.length > 0 ? (
                  <div className="leaderboard-language-grid">
                    {activeLanguages.map((languageId) => (
                      <button
                        type="button"
                        key={languageId}
                        className={`leaderboard-language ${selectedLang === languageId ? 'active' : ''}`}
                        onClick={() => handleLangChange(languageId)}
                      >
                        <span>{courseData[languageId]?.flag}</span>
                        <strong>{courseData[languageId]?.name}</strong>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>Dars yoki testni boshlagach, til bu yerda ko‘rinadi.</p>
                )}
              </div>
            </section>
          )}

          {activeTab === 'lesson-practice' && lessonIndex !== null && (
            <section className="lesson-practice" aria-live="polite">
              <div className="practice-header">
                <button type="button" className="practice-close" onClick={exitLesson}>×</button>
                <div className="practice-progress">
                  <span style={{ width: `${((lessonQuestionIndex + 1) / lessonExerciseQueue.length) * 100}%` }} />
                </div>
                <div className="practice-hearts">❤️ {hearts} jon</div>
              </div>

              {lessonFinished ? (
                <div className="lesson-result">
                  <div className="lesson-result-badge">🏆</div>
                  <h2>Dars tugadi!</h2>
                  <p>Ajoyib ish — o‘qish davom ettirilmoqda.</p>
                  <div className="result-stats">
                    <span><strong>+20</strong> XP</span>
                    <span><strong>{streak}</strong> streak</span>
                  </div>
                  <button type="button" className="next-btn" onClick={exitLesson}>
                    Davom etish
                  </button>
                </div>
              ) : (
                <>
                  <div className="practice-copy">
                    <span className="quiz-kicker">MASHQ {lessonQuestionIndex + 1}/{lessonExerciseQueue.length}</span>
                    <h2>{currentLessonExercise.q}</h2>
                    <button
                      type="button"
                      className="answer-hint-button"
                      onClick={useAnswerHint}
                      disabled={answerHints <= 0 || lessonHintVisible || Boolean(lessonFeedback)}
                    >
                      💡 Javob yordami · {answerHints}
                    </button>
                  </div>
                  {lessonHintVisible && (
                    <p className="answer-hint-message" role="status">
                      To‘g‘ri javob:{' '}
                      <strong>
                        {String.fromCharCode(
                          65 + getFourQuizOptions(currentLessonExercise).indexOf(currentLessonExercise.ans),
                        )}
                      </strong>
                    </p>
                  )}

                  <div className="lesson-options">
                    {getFourQuizOptions(currentLessonExercise).map((option, optionIndex) => {
                      const exercise = currentLessonExercise
                      const optionState = lessonFeedback
                        ? option === exercise.ans
                          ? 'correct'
                          : option === lessonAnswer
                            ? 'incorrect'
                            : 'muted'
                        : lessonHintVisible && option === exercise.ans
                          ? 'hinted'
                          : ''
                      return (
                        <button
                          key={option}
                          type="button"
                          className={`lesson-option ${optionState}`}
                          onClick={() => checkLessonAnswer(option)}
                          disabled={Boolean(lessonFeedback)}
                        >
                          <span className="lesson-option-letter">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          {option}
                        </button>
                      )
                    })}
                  </div>
                  {lessonFeedback && (
                    <div className={`lesson-feedback ${lessonFeedback}`}>
                      <strong>{lessonFeedback === 'correct' ? 'To‘g‘ri!' : 'Xato!'}</strong>
                      {lessonFeedback === 'incorrect' && ` To‘g‘ri javob: ${currentLessonExercise.ans}`}
                      <button type="button" onClick={nextLessonQuestion}>
                        Davom etish →
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {viewedLeaderboardPlayer && (
            <div
              className="leaderboard-profile-overlay"
              role="presentation"
              onMouseDown={() => setViewedLeaderboardPlayer(null)}
            >
              <section
                className="leaderboard-profile-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="leaderboard-profile-title"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="leaderboard-profile-close"
                  onClick={() => setViewedLeaderboardPlayer(null)}
                  aria-label="Profilni yopish"
                >
                  ×
                </button>
                <div className="leaderboard-profile-avatar">
                  {viewedLeaderboardPlayer.avatar ? (
                    <img src={viewedLeaderboardPlayer.avatar} alt="" />
                  ) : (
                    <span>{viewedLeaderboardPlayer.name.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <h2
                  id="leaderboard-profile-title"
                  className={viewedPlayerNameFontClass}
                >
                  {viewedLeaderboardPlayer.name}
                </h2>
                <p>Leaderboard ishtirokchisi</p>
                <div className="leaderboard-profile-bio">
                  <strong>Tarjimai hol</strong>
                  <p>
                    {viewedLeaderboardPlayer.player_id === leaderboardUserId
                      ? profileTagline
                      : `${viewedLeaderboardPlayer.name} ${viewedLeaderboardPlayer.score} XP to‘plagan va ${viewedLeaderboardPlayer.streak}-kun streakga ega.`}
                  </p>
                </div>
                <div className="leaderboard-profile-stats">
                  <div><strong>{viewedLeaderboardPlayer.score}</strong><span>XP</span></div>
                  <div><strong>{viewedLeaderboardPlayer.streak}</strong><span>Streak</span></div>
                </div>
                <div className="leaderboard-profile-languages">
                  <strong>O‘rganayotgan tillar</strong>
                  <p>
                    {viewedLeaderboardPlayer.active_languages
                      .map((languageId) => courseData[languageId]?.name)
                      .filter(Boolean)
                      .join(' · ') || 'Hali til tanlanmagan'}
                  </p>
                </div>
              </section>
            </div>
          )}

          {/* 2. LUG'AT VA OVOZLI O'QISH BO'LIMI */}
          {activeTab === 'dictionary' && (
            <>
              {wordCategories.length > 1 && (
                <div className="word-category-tabs" aria-label="So‘z bo‘limlari">
                  {wordCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`word-category-btn ${wordCategory === category ? 'active' : ''}`}
                      onClick={() => setWordCategory(category)}
                      aria-pressed={wordCategory === category}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
              {dictionaryAudioNotice && (
                <p className="dictionary-audio-notice" role="status">{dictionaryAudioNotice}</p>
              )}
              <div className="words-grid">
                {visibleWords.map((item, idx) => (
                  <div key={idx} className="word-card" dir={current.dir}>
                    <div className="word-main">{item.word}</div>
                    <div className="word-read">{item.read}</div>
                    <div className="word-meaning">{item.meaning}</div>
                    <button
                      className="audio-btn"
                      onClick={() => speakWord(item.word, current.voiceCode)}
                    >
                      <FlatIcon name="audio" />
                      Eshitish
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'notes' && (
            <section className="notes-section" aria-labelledby="notes-title">
              <div className="notes-header">
                <div>
                  <h2 id="notes-title">Mening yondaftarcham</h2>
                  <p>Kerakli so‘zlar, qoidalar va eslatmalaringizni yozib qo‘ying.</p>
                </div>
                <span className="notes-saved">Avtomatik saqlanadi</span>
              </div>
              <textarea
                className="notes-input"
                aria-label="Shaxsiy qaydlar"
                placeholder="Qaydlaringizni shu yerga yozing..."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </section>
          )}

          {dailyActivityOpen && (
            <div
              className="settings-overlay activity-overlay"
              role="presentation"
              onMouseDown={() => setDailyActivityOpen(false)}
            >
              <section
                className="daily-activity-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="activity-title"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <header className="daily-activity-header">
                  <div className="daily-activity-title">
                    <span className="daily-activity-calendar"><FlatIcon name="calendar" /></span>
                    <div>
                      <h2 id="activity-title">Kunlik faollik</h2>
                      <p>Har kuni dars bajarib, streakni davom ettiring!</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="daily-activity-close"
                    onClick={() => setDailyActivityOpen(false)}
                    aria-label="Kunlik faollikni yopish"
                  >
                    ×
                  </button>
                </header>

                <div className="daily-activity-summary">
                  <div>
                    <span className="activity-flame">🔥</span>
                    <strong>{streak}-kun</strong>
                    <small>Ketma-ket kun</small>
                  </div>
                  <div>
                    <button
                      type="button"
                      className={`activity-gift-button ${dailyGiftOpenedDate === today ? 'opened' : ''}`}
                      onClick={openDailyGift}
                      disabled={dailyGiftOpenedDate === today}
                      aria-label={dailyGiftOpenedDate === today ? 'Bugungi sovg‘a ochilgan' : 'Bugungi sovg‘ani ochish'}
                      title={dailyGiftOpenedDate === today ? 'Sovg‘a bugun ochilgan' : 'Sovg‘ani ochish'}
                    >
                      <span className="activity-gift">{dailyGiftOpenedDate === today ? '🎉' : '🎁'}</span>
                    </button>
                    <strong>+{dailyXp} XP</strong>
                    <small>{dailyGiftOpenedDate === today ? 'Ramka olindi' : 'Sovg‘ani oching'}</small>
                  </div>
                </div>

                {dailyGiftOpenedDate === today && selectedProfileFrame && (
                  <div className="activity-gift-reward" role="status">
                    <span
                      className="activity-gift-reward-avatar"
                      style={{ '--profile-frame-gradient': selectedProfileFrame.gradient }}
                    >
                      <img src={profileImage || lingvoAiImage} alt="" />
                    </span>
                    <span>
                      <strong>{selectedProfileFrame.name} ramkasi ochildi!</strong>
                      <small>Profil avataringizga qo‘shildi</small>
                    </span>
                  </div>
                )}

                <div className="daily-activity-week">
                  {activityWeek.map((item) => (
                    <div key={item.dateKey} className={item.isToday ? 'today' : ''}>
                      <span>{item.label}</span>
                      <button
                        type="button"
                        className={item.completed ? 'completed' : ''}
                        aria-label={`${item.day} ${item.completed ? 'faol kun' : 'haligacha faol emas'}`}
                      >
                        {item.completed ? '✓' : ''}
                      </button>
                      <small>{item.day}</small>
                    </div>
                  ))}
                </div>

                <div className="weekly-goal">
                  <div className="weekly-goal-heading">
                    <span>🏆</span>
                    <strong>7 kun ketma-ket — yangi daraja!</strong>
                    <b>{Math.min(activityWeek.filter((item) => item.completed).length, 7)}/7</b>
                  </div>
                  <div className="weekly-goal-track">
                    <span style={{ width: `${Math.min(activityWeek.filter((item) => item.completed).length / 7 * 100, 100)}%` }} />
                  </div>
                </div>

                <div className="activity-frame-library">
                  <h3>Profil ramkalari · 20 ta</h3>
                  <div className="activity-frame-grid">
                    {profileFrames.map((frame) => (
                      <div
                        key={frame.id}
                        className={`activity-frame-option ${profileFrameId === frame.id ? 'selected' : ''}`}
                        style={{ '--profile-frame-gradient': frame.gradient }}
                      >
                        <span />
                        <strong>{frame.name}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}

          {giftRevealOpen && (
            <div
              className="gift-reveal-overlay"
              role="presentation"
              onMouseDown={closeGiftReveal}
            >
              <section
                className={`gift-reveal-modal ${giftRevealPhase}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="gift-reveal-title"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="gift-reveal-close"
                  onClick={closeGiftReveal}
                  aria-label="Sovg‘ani yopish"
                >
                  ×
                </button>
                {giftRevealPhase === 'opening' ? (
                  <div className="gift-reveal-opening">
                    <div className="gift-reveal-chest" aria-hidden="true">
                      <span className="gift-reveal-lid" />
                      <span className="gift-reveal-body">
                        <span className="gift-reveal-lock" />
                      </span>
                    </div>
                    <h2 id="gift-reveal-title">Sovg‘a ochilmoqda...</h2>
                    <p>Qanday mukofot tushishini ko‘ring!</p>
                  </div>
                ) : (
                  <div className="gift-reveal-reward">
                    <span className="gift-reveal-kicker">SOVG‘A OCHILDI!</span>
                    <h2 id="gift-reveal-title">Mukofotlaringiz</h2>
                    <div className="gift-reveal-items">
                      <div className="gift-reveal-item">
                        <span>⭐</span>
                        <strong>+{giftRevealXp} XP</strong>
                        <small>Ball</small>
                      </div>
                      <div className="gift-reveal-item">
                        <span>💡</span>
                        <strong>3 ta</strong>
                        <small>Javob yordami</small>
                      </div>
                      {giftRevealFrame && (
                        <div className="gift-reveal-item gift-reveal-frame">
                          <span
                            className="gift-reveal-frame-avatar"
                            style={{ '--profile-frame-gradient': giftRevealFrame.gradient }}
                          >
                            <img src={profileImage || lingvoAiImage} alt="" />
                          </span>
                          <strong>{giftRevealFrame.name}</strong>
                          <small>Profil ramkasi</small>
                        </div>
                      )}
                    </div>
                    <button type="button" className="gift-reveal-continue" onClick={closeGiftReveal}>
                      Davom etish
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}

          {settingsOpen && (
            <div
              className={`settings-overlay ${profileOpen ? 'profile-settings-overlay' : ''}`}
              role="presentation"
              onMouseDown={() => setSettingsOpen(false)}
            >
              <section
                className="settings-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="settings-title"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <div className="settings-header">
                  <div>
                    <span className="settings-kicker">QURILMA</span>
                    <h2 id="settings-title">Sozlamalar</h2>
                  </div>
                  <button
                    type="button"
                    className="settings-close"
                    onClick={() => setSettingsOpen(false)}
                    aria-label="Sozlamalarni yopish"
                  >
                    ×
                  </button>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Sayt mavzusi</strong>
                    <p>Oq, kulrang yoki qora rejimni tanlang.</p>
                  </div>
                  <div className="settings-theme-list">
                    {[
                      ['white', 'Oq'],
                      ['gray', 'Kulrang'],
                      ['dark', 'Qora'],
                    ].map(([themeId, label]) => (
                      <button
                        key={themeId}
                        type="button"
                        className={`settings-theme ${theme === themeId ? 'active' : ''}`}
                        onClick={() => setTheme(themeId)}
                        aria-pressed={theme === themeId}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Darslarni qulflash</strong>
                    <p>Ketma-ket ochilish yoki barcha darslar ochiq bo‘lishini tanlang.</p>
                  </div>
                  <button
                    type="button"
                    className={`settings-lock-toggle ${lessonLockEnabled ? 'active' : ''}`}
                    onClick={() => setLessonLockEnabled((value) => !value)}
                    role="switch"
                    aria-checked={lessonLockEnabled}
                  >
                    <span />
                    {lessonLockEnabled ? 'Qulflangan' : 'Qulfsiz'}
                  </button>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Test ovozi</strong>
                    <p>To‘g‘ri yoki noto‘g‘ri javob ovozini yoqing yoki o‘chiring.</p>
                  </div>
                  <button
                    type="button"
                    className={`settings-lock-toggle ${quizSoundEnabled ? 'active' : ''}`}
                    onClick={() => setQuizSoundEnabled((value) => !value)}
                    role="switch"
                    aria-checked={quizSoundEnabled}
                  >
                    <span />
                    {quizSoundEnabled ? 'Yoniq' : 'O‘chiq'}
                  </button>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Qor yog‘ishi</strong>
                    <p>Qor yog‘ishi va qorbola yasashni yoqing yoki o‘chiring.</p>
                  </div>
                  <button
                    type="button"
                    className={`settings-lock-toggle ${snowEnabled ? 'active' : ''}`}
                    onClick={() => setSnowEnabled((value) => !value)}
                    role="switch"
                    aria-checked={snowEnabled}
                  >
                    <span />
                    {snowEnabled ? 'Yoniq' : 'O‘chiq'}
                  </button>
                </div>
                <div className="settings-credit">
                  by Zizu · <a href="https://www.flaticon.com/uicons" target="_blank" rel="noreferrer">Pen-swirl icon by Flaticon</a>
                </div>
              </section>
            </div>
          )}

          {/* 3. INTERAKTIV TEST BO'LIMI */}
          {activeTab === 'quiz' && (
            quizFinished ? (
              <section className="quiz-result" aria-live="polite">
                <div className="lesson-result-badge">{quizCorrect >= quizQuestionCount ? '🏆' : '⭐'}</div>
                <h2>Test yakunlandi</h2>
                <p>
                  {quizCorrect} / {quizQuestionCount} javob to‘g‘ri
                </p>
                <div className="result-stats">
                  <span><strong>{quizCorrect * 10}</strong> XP</span>
                  <span><strong>{quizHearts}</strong> jon</span>
                </div>
                <div className="quiz-result-actions">
                  <button type="button" className="next-btn" onClick={startQuiz}>
                    Qayta ishlash
                  </button>
                  <button type="button" className="practice-close" onClick={() => setActiveTab('lessons')}>
                    Darslarga qaytish
                  </button>
                </div>
              </section>
            ) : (
              <section className="quiz-box" aria-labelledby="quiz-question">
                <div className="quiz-heading">
                  <span className="quiz-kicker">TO‘G‘RI JAVOBNI TANLANG</span>
                  <div className="quiz-status">
                    <span className="quiz-progress">{qIndex + 1} / {quizQuestionCount}</span>
                    <span className="quiz-hearts">❤️ {quizHearts} jon</span>
                  </div>
                </div>
                <div className="quiz-progress-track">
                  <span style={{ width: `${((qIndex + 1) / quizQuestionCount) * 100}%` }} />
                </div>
                <h2 className="quiz-question" id="quiz-question">
                  <span className="quiz-question-accent">{questionLead}</span>
                  {questionRest.length > 0 && ` ${questionRest.join(' ')}`}
                </h2>
                <div className="quiz-options">
                  {getFourQuizOptions(activeQuestion, qIndex).map((opt, i) => {
                    const isCorrectOption = opt === activeQuestion.ans
                    const isSelectedOption = opt === selectedAnswer
                    const optionState = feedback
                      ? isCorrectOption
                        ? 'correct'
                        : isSelectedOption
                          ? 'incorrect'
                          : 'muted'
                      : ''

                    return (
                      <button
                        key={i}
                        className={`quiz-opt ${optionState}`}
                        onClick={() => checkAnswer(opt)}
                        disabled={Boolean(feedback)}
                      >
                        <span className="quiz-opt-letter">{String.fromCharCode(65 + i)}</span>
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {feedback && (
                  <>
                    <div
                      className={`quiz-feedback ${selectedAnswer === activeQuestion.ans ? 'correct' : 'incorrect'
                        }`}
                      role="status"
                    >
                      <FlatIcon
                        name={selectedAnswer === activeQuestion.ans ? 'correct' : 'incorrect'}
                      />
                      <span>
                        {feedback}
                        <br />
                        <strong>Tushuntirish:</strong> {getQuizExplanation()}
                      </span>
                    </div>
                    <button className="next-btn" onClick={nextQuestion}>
                      {qIndex + 1 >= quizQuestionCount || quizHearts === 0
                        ? 'Natijani ko‘rish'
                        : 'Keyingi savol →'}
                    </button>
                  </>
                )}
              </section>
            )
          )}

          {activeTab === 'puzzle' && (
            <PuzzleGame key={selectedLang} language={selectedLang} onComplete={awardXp} />
          )}

          {assistantOpen && (
            <section
              id="lingvo-ai-chat"
              className="lingvo-chat"
              role="dialog"
              aria-label="Lingvo AI yordamchisi"
            >
              <header className="lingvo-chat-header">
                <img src={lingvoAiImage} alt="" />
                <div>
                  <strong>Lingvo AI</strong>
                  <span>Sayt yordamchisi</span>
                </div>
                <button
                  type="button"
                  className="lingvo-chat-close"
                  onClick={() => setAssistantOpen(false)}
                  aria-label="Lingvo AI oynasini yopish"
                >
                  ×
                </button>
              </header>
              <div className="lingvo-chat-messages" aria-live="polite">
                {assistantMessages.map((message, index) => (
                  <p key={`${message.role}-${index}`} className={`lingvo-message ${message.role}`}>
                    {message.text}
                  </p>
                ))}
                {assistantHelp && (
                  <div className="lingvo-chat-options">
                    <button type="button" onClick={() => chooseAssistantHelp('open')}>
                      AI o‘zi ochib bersin
                    </button>
                    <button type="button" onClick={() => chooseAssistantHelp('guide')}>
                      Qadam-baqadam o‘rgat
                    </button>
                  </div>
                )}
                {assistantLoading && (
                  <p className="lingvo-message assistant" role="status">
                    Tarjima qidirilmoqda...
                  </p>
                )}
              </div>
              <form className="lingvo-chat-form" onSubmit={sendAssistantMessage}>
                <input
                  type="text"
                  value={assistantInput}
                  onChange={(event) => setAssistantInput(event.target.value)}
                  placeholder="Savolingizni yozing..."
                  aria-label="Lingvo AI uchun savol"
                  disabled={assistantLoading}
                />
                <button type="submit" aria-label="Savolni yuborish" disabled={assistantLoading}>➤</button>
              </form>
            </section>
          )}

          <button
            type="button"
            className="lingvo-launcher"
            onClick={() => setAssistantOpen((open) => !open)}
            aria-expanded={assistantOpen}
            aria-controls="lingvo-ai-chat"
            aria-label="Lingvo AI yordamchisi"
          >
            <span className="lingvo-launcher-label" aria-hidden="true">Lingvo AI</span>
            <img src={lingvoAiImage} alt="" />
          </button>

          {activeTab === 'dictionary' && showScrollTop && (
            <button
              type="button"
              className="dictionary-scroll-top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Sahifa boshiga qaytish"
              title="Yuqoriga"
            >
              ↑
            </button>
          )}
        </main>
        {activeTab !== 'notes' && !profileOpen && (
          <aside className="desktop-notes-rail" aria-label="Yondaftarcha">
            <section className="desktop-notes-card">
              <header>
                <FlatIcon name="notes" />
                <div>
                  <h2>Yondaftarcha</h2>
                  <p>Qaydlaringiz shu yerda saqlanadi</p>
                </div>
              </header>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="So‘z, qoida yoki eslatma yozing..."
                aria-label="Yondaftarcha qaydlari"
              />
              <button type="button" onClick={() => setActiveTab('notes')}>
                To‘liq yondaftarchani ochish →
              </button>
            </section>
          </aside>
        )}
      </div>
    </>
  )
}

export default App
