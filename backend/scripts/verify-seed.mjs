import fs from 'node:fs'
import mongoose from 'mongoose'

const text = fs.readFileSync(new URL('../.env', import.meta.url), 'utf8')
const env = {}
for (const line of text.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

await mongoose.connect(env.BC_DB_URI, { serverSelectionTimeoutMS: 15000 })

const db = mongoose.connection.db
const names = ['User', 'Country', 'Location', 'LocationValue', 'Car', 'Booking', 'AdditionalDriver', 'Notification', 'NotificationCounter', 'BookCarsDevSeed', 'Setting']
const counts = {}
for (const name of names) counts[name] = await db.collection(name).countDocuments()

const users = await db.collection('User').find({ email: { $in: [
  env.BC_ADMIN_EMAIL,
  'dev-seed-customer@bookcars.ma',
  'dev-seed-supplier@bookcars.ma',
] } }, { projection: { email: 1, type: 1, verified: 1, active: 1 } }).toArray()

const seed = await db.collection('BookCarsDevSeed').findOne({ _id: 'bookcars-dev-seed-v1' }, { projection: { _id: 1 } })

console.log('Database:', mongoose.connection.name)
console.log('Document counts:', JSON.stringify(counts, null, 2))
console.log('Seed manifest present:', Boolean(seed))
console.log('Expected users:', users.map((u) => `${u.email} (type=${u.type}, verified=${u.verified}, active=${u.active})`).join(' | ') || '(none)')

await mongoose.disconnect()
