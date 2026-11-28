# Camera Link v1

A consent-based page that captures exactly two photos using the front-facing camera, previews them to the visitor, and sends them to your Telegram chat only after the visitor presses “Yes, send”.

## Deploy to Vercel

1. Create a new GitHub repository and upload `index.html`, `api/send.js`, and `vercel.json`.
2. Import the repository into Vercel and deploy.
3. In Vercel → Project → Settings → Environment Variables, add:
   - `TELEGRAM_BOT_TOKEN` = your bot token from BotFather
   - `TELEGRAM_CHAT_ID` = your own Telegram numeric chat ID
4. Redeploy after adding the environment variables.
5. Open your deployed site over HTTPS and test it yourself.

Keep the bot token private. Never put it in `index.html`, Telegram messages, or the TBC command.

## TBC link generator

Create a command named `/create_link` and use:

```python
random_code = libs.Random.randomStr(16)
website = "https://YOUR-PROJECT.vercel.app"
link = website + "/?code=" + random_code
bot.sendMessage("لینک اختصاصی شما:\n\n" + link)
```

Replace `YOUR-PROJECT.vercel.app` with your actual Vercel domain.

## Notes

- Camera access requires HTTPS and explicit browser permission.
- The visitor sees both photos and explicitly confirms before upload.
- The `code` is currently included in the Telegram caption for basic attribution. It is not an authentication mechanism.
- This starter sends both photos to the single `TELEGRAM_CHAT_ID` configured on the server.
- For production use, add rate limiting, stronger link validation, and abuse protection.
