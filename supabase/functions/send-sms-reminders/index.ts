import { createClient } from 'npm:@supabase/supabase-js@2'

const testReminderDays = [1, 2, 3, 7, 10]
const testReminderMessages: Record<number, string> = {
  1: 'Oson Til sizni kutmoqda!',
  2: 'Bugungi testingizni bajarishni unutmang!',
  3: 'Darslaringizni davom ettirish vaqti keldi!',
  7: 'Faolligingizni qayta boshlang!',
  10: 'Oson Til bilan yangi maqsad sari qadam qo‘ying!',
}
const timezone = 'Asia/Tashkent'

const requiredEnv = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

const sendSms = async (to: string, body: string) => {
  const accountSid = requiredEnv('TWILIO_ACCOUNT_SID')
  const authToken = requiredEnv('TWILIO_AUTH_TOKEN')
  const senderId = requiredEnv('TWILIO_SENDER_ID')
  const authorization = btoa(`${accountSid}:${authToken}`)
  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authorization}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ To: to, From: senderId, Body: body }),
    },
  )

  if (!response.ok) {
    throw new Error(`Twilio rejected the SMS request (HTTP ${response.status}).`)
  }
}

const localDateAndHour = (date: Date) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const value = (type: string) => parts.find((part) => part.type === type)?.value || ''
  return {
    date: `${value('year')}-${value('month')}-${value('day')}`,
    hour: Number(value('hour')),
  }
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const serviceRoleKey = requiredEnv('SUPABASE_SERVICE_ROLE_KEY')
  if (request.headers.get('Authorization') !== `Bearer ${serviceRoleKey}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createClient(requiredEnv('SUPABASE_URL'), serviceRoleKey)
  const [{ data: preferences, error: preferencesError }, { data: leaderboard, error: leaderboardError }] =
    await Promise.all([
      supabase
        .from('sms_notification_preferences')
        .select('player_id, phone_number, sms_enabled, sms_consent, morning_enabled, test_enabled, rank_drop_enabled, last_seen_at')
        .eq('sms_enabled', true)
        .eq('sms_consent', true)
        .not('phone_number', 'is', null),
      supabase
        .from('leaderboard')
        .select('player_id, score, streak')
        .order('score', { ascending: false })
        .order('streak', { ascending: false }),
    ])

  if (preferencesError) throw preferencesError
  if (leaderboardError) throw leaderboardError

  const ranks = new Map<string, number>()
  leaderboard.forEach((player, index) => ranks.set(player.player_id, index + 1))
  const now = new Date()
  const localTime = localDateAndHour(now)
  const failedUsers: string[] = []

  for (const preference of preferences) {
    try {
      const { data: savedState, error: stateError } = await supabase
        .from('sms_notification_state')
        .select('observed_last_seen_at, last_test_reminder_day, last_morning_sent_date, last_rank')
        .eq('player_id', preference.player_id)
        .maybeSingle()
      if (stateError) throw stateError

      const state = savedState || {
        observed_last_seen_at: null,
        last_test_reminder_day: 0,
        last_morning_sent_date: null,
        last_rank: null,
      }
      const visitChanged = !state.observed_last_seen_at
        || Date.parse(preference.last_seen_at) > Date.parse(state.observed_last_seen_at)
      let lastTestReminderDay = visitChanged ? 0 : state.last_test_reminder_day
      const currentRank = ranks.get(preference.player_id) || null
      const saveState = async (lastRank: number | null) => {
        const { error } = await supabase
          .from('sms_notification_state')
          .upsert({
            player_id: preference.player_id,
            observed_last_seen_at: preference.last_seen_at,
            last_test_reminder_day: lastTestReminderDay,
            last_morning_sent_date: state.last_morning_sent_date,
            last_rank: lastRank,
            updated_at: now.toISOString(),
          }, { onConflict: 'player_id' })
        if (error) throw error
      }

      if (
        preference.morning_enabled
        && localTime.hour === 7
        && state.last_morning_sent_date !== localTime.date
      ) {
        await sendSms(preference.phone_number, 'Xayrli tong! Oson Til sizni kutmoqda. Bugun ham birga o‘rganamiz!')
        state.last_morning_sent_date = localTime.date
        await saveState(state.last_rank)
      }

      if (
        preference.test_enabled
        && preference.last_seen_at
      ) {
        const inactiveDays = (now.getTime() - Date.parse(preference.last_seen_at)) / 86_400_000
        const dueDays = testReminderDays
          .filter((day) => day > lastTestReminderDay && day <= inactiveDays)
        const dueDay = dueDays[dueDays.length - 1]

        if (dueDay) {
          await sendSms(preference.phone_number, testReminderMessages[dueDay])
          lastTestReminderDay = dueDay
          await saveState(state.last_rank)
        }
      }

      if (
        preference.rank_drop_enabled
        && currentRank
        && state.last_rank
        && currentRank > state.last_rank
      ) {
        await sendSms(
          preference.phone_number,
          `Reytingda ${currentRank}-o‘ringa tushdingiz. Darslarni davom ettirib, o‘rningizni qaytaring!`,
        )
      }

      await saveState(currentRank)
    } catch (error) {
      console.error(`SMS reminders failed for player ${preference.player_id}:`, error)
      failedUsers.push(preference.player_id)
    }
  }

  if (failedUsers.length > 0) {
    return Response.json(
      { error: 'Some SMS reminders could not be processed.', failedCount: failedUsers.length },
      { status: 500 },
    )
  }

  return Response.json({ processed: preferences.length })
})
