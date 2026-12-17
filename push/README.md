# Phone notifications when the app is closed

One-time setup in your Supabase project (the same one used for Cloud sync):

1. **SQL Editor** -> paste `setup.sql`. Replace `YOUR_PROJECT_REF` (the part before `.supabase.co` in your project URL) and `YOUR_ANON_KEY` (same key you use in the app). Run it.
2. **Edge Functions** -> create a function named `kz-push` -> paste `kz-push.ts` as its code -> Deploy. Turn **off** "Verify JWT" for it, or keep it on (the timer sends the anon key).
3. **Edge Functions -> Secrets** -> add a secret named `VAPID_PRIVATE` with the value from `PRIVATE-KEY.txt` (kept only on your machine, not in GitHub).
4. On the iPhone: open the app from the Home Screen icon, tap anywhere once and press **Allow** on the notification question. Cloud sync must be set up in the app.

After that, every pending task sends a "Task started" notification at its start time, even when the app is closed.
