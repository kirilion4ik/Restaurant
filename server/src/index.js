import { migrate } from './migrate.js'
import { createApp } from './app.js'

await migrate()
const port = Number(process.env.PORT) || 3000
createApp().listen(port, () => console.log(`API on http://localhost:${port}`))
