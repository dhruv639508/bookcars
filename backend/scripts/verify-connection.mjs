import fs from 'node:fs'
import mongoose from 'mongoose'

const text = fs.readFileSync(new URL('../.env', import.meta.url), 'utf8')
const env = {}
for (const line of text.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

const uri = env.BC_DB_URI
if (!uri || uri.includes('<db_password>')) {
  console.error('BC_DB_URI is missing or still has <db_password>.')
  process.exit(1)
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 })
  console.log(`DB connected successfully | database: ${mongoose.connection.name}`)
  const collections = await mongoose.connection.db.listCollections().toArray()
  console.log(`Collections: ${collections.map((c) => c.name).join(', ') || '(empty)'}`)
  await mongoose.disconnect()
} catch (err) {
  console.error('DB connection FAILED:', err instanceof Error ? err.message : err)
  process.exit(1)
}
