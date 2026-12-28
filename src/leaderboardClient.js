const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const leaderboardConfigured = Boolean(supabaseUrl && supabaseKey)

let supabasePromise
let anonymousSignInPromise

const getSupabaseClient = async () => {
  if (!leaderboardConfigured) throw new Error('Supabase sozlamalari topilmadi.')

  if (!supabasePromise) {
    supabasePromise = import('@supabase/supabase-js')
      .then(({ createClient }) => createClient(supabaseUrl, supabaseKey))
      .catch((error) => {
        supabasePromise = null
        throw error
      })
  }

  return supabasePromise
}

const getLeaderboardUser = async (supabase) => {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  if (data.session?.user) return data.session.user

  if (!anonymousSignInPromise) {
    anonymousSignInPromise = supabase.auth.signInAnonymously()
      .then(({ data: signInData, error: signInError }) => {
        if (signInError) throw signInError
        if (!signInData.user) throw new Error('Anonim foydalanuvchi yaratilmadi.')
        return signInData.user
      })
      .catch((error) => {
        anonymousSignInPromise = null
        throw error
      })
  }

  return anonymousSignInPromise
}

export const fetchLeaderboard = async () => {
  const supabase = await getSupabaseClient()
  const user = await getLeaderboardUser(supabase)
  const { data, error } = await supabase
    .from('leaderboard')
    .select('player_id, name, score, streak, active_languages, avatar')
    .order('score', { ascending: false })
    .order('streak', { ascending: false })
    .limit(100)

  if (error) throw error
  return { userId: user.id, rows: data }
}

export const saveLeaderboardEntry = async (entry) => {
  const supabase = await getSupabaseClient()
  const user = await getLeaderboardUser(supabase)
  const { error } = await supabase
    .from('leaderboard')
    .upsert({
      player_id: user.id,
      name: entry.name.slice(0, 40),
      score: Math.max(0, Math.floor(entry.score)),
      streak: Math.max(0, Math.floor(entry.streak)),
      active_languages: entry.activeLanguages,
      avatar: entry.avatar || null,
    }, { onConflict: 'player_id' })

  if (error) throw error
}

