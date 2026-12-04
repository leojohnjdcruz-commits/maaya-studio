# Maaya Studio: AI image & video generator

A Higgsfield-style creator site with its own brand. **Images are free from day one.** **Video and Pro images** switch on when you add a paid API key.

```
maaya-studio/
├── index.html              ← the whole website (UI + free image generation)
├── functions/api/
│   ├── config.js           ← tells the site whether Pro/video is switched on
│   ├── video.js            ← starts a video job on fal.ai
│   ├── status.js           ← checks the video job, returns the MP4 link
│   └── image.js            ← Pro images via fal.ai (Flux Schnell / Dev)
└── lib/util.js             ← shared helpers: daily limits, allowed models
```

## How it works

| Feature | Who pays | How |
|---|---|---|
| Free images | Nobody | The visitor's browser calls Pollinations.ai directly (no key). Anonymous use is limited to about 1 image every 15 s and may carry a small watermark. |
| Pro images | You, per image | `/api/image` calls fal.ai with your secret key. |
| Video | You, per video | `/api/video` and `/api/status` call fal.ai's queue API with your secret key. |

Your API key stays on the server (a Cloudflare Pages Function), never in the browser.

## Launch in 10 minutes (Cloudflare Pages, free hosting)

You already use Cloudflare Pages for your portfolio, so it's the same flow.

1. **Put the folder on GitHub.** Create a new repo called `maaya-studio` and upload everything in this folder.
2. **Create the Pages project.** Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: `/`
3. **Deploy.** You'll get `maaya-studio.pages.dev`. Free image generation works immediately.

> Drag-and-drop upload won't run the `functions/` folder. Use the Git connection (or `npx wrangler pages deploy .`) so video and Pro images work.

## Switch on video and Pro images

1. Make an account at **fal.ai**, add credit, and create an API key.
2. Cloudflare → your Pages project → **Settings → Variables and Secrets** → add:
   - `FAL_KEY` = your fal key (choose **Encrypt**)
   - `VIDEO_DAILY_LIMIT` = `3` (videos per visitor per day)
   - `PRO_IMAGE_DAILY_LIMIT` = `20`
3. **Turn on the daily limits (strongly recommended).** Workers & Pages → KV → create a namespace called `maaya-limits`. Then go to Pages project → Settings → **Bindings** → add a KV binding with variable name `LIMITS` pointing to it.
4. Redeploy. The pill in the top-right changes to **"Pro enabled"** and the Video tab unlocks.

⚠️ **Without the `LIMITS` binding, anyone on the internet can spend your fal credit.** Keep the limits on. Before you promote the site, also add Cloudflare Turnstile or a login.

## Changing models

The allowed models are listed in `lib/util.js` and in the `VIDEO_MODELS` / `PRO_IMAGE_MODELS` lists in `index.html`. Keep both lists the same. Browse **fal.ai/models** for text-to-video models and copy the model ID (for example `fal-ai/wan-25-preview/text-to-video`).

Different models accept different settings. The site sends `prompt` and `aspect_ratio`. If a model needs `duration` or `resolution`, add them in `functions/api/video.js`.

## Costs to expect

- **Hosting:** free on Cloudflare Pages (the free plan includes a daily allowance of function requests, which is plenty to start).
- **Free images:** ₹0, but they depend on Pollinations staying free and fast. For reliable images, register at Pollinations for a key, or use the Pro image models.
- **Video:** every video costs you real money on fal.ai. Check each model's price on its fal.ai page before you set the daily limit.

## Next steps to make it a real business

1. **Accounts and credits:** add sign-in (Clerk, Supabase or Firebase) and store each user's credit balance.
2. **Payments:** Razorpay works well for India (UPI and cards). Add credits after a successful payment.
3. **Image-to-video:** let users upload a photo and animate it. Many fal.ai models accept an `image_url`.
4. **Gallery sync:** right now the gallery is saved only on the visitor's device. Move it to a database once you have accounts.
5. **Terms and content filter:** add terms of use and block unsafe prompts before you launch publicly.

---
Free images by Pollinations.ai · Video by fal.ai · Built for Maaya Studio
