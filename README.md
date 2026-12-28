# Country War — ishga tushirish

## 1. BotFather
1. @BotFather -> /newbot -> nom va username bering. Token oling (hech kimga yubormang).
2. Menyu tugmasi va bot tavsifi deploydan keyin avtomatik qo'yiladi.

## 2. Fly.io
Hisob oching, to'lov kartasini ulang (narxini fly.io/pricing dan tekshiring).
Dashboard -> Tokens: organization token yarating.

## 3. GitHub
1. Yangi (private) repo oching va shu papkadagi barcha fayllarni yuklang,
   `.github/workflows/deploy.yml` ham albatta bo'lsin.
2. Settings -> Secrets and variables -> Actions:
   - Secrets: FLY_API_TOKEN, BOT_TOKEN, REWARD_SECRET (uzun tasodifiy harf-raqamlar)
   - Variables: FLY_APP (masalan country-war-uz; band bo'lmasin), ADSGRAM_BLOCK_ID (hozircha bo'sh qolsa bo'ladi)
3. Actions -> Deploy -> Run workflow. Keyin botga /start yozing.

## 4. AdsGram (o'yin ishlagandan keyin)
1. https://partner.adsgram.ai -> Mini App qo'shing, Reward blok yarating.
2. Reward URL: https://ILOVA.fly.dev/adsgram/REWARD_SECRET?userid=[userId]
3. Blok ID ni ADSGRAM_BLOCK_ID ga yozing va Deploy ni qayta ishga tushiring.
4. Blok moderatsiyadan o'tishi kerak: @adsgramsupport ga yozing.

## Reklama joylari
Bitta Reward blok: +1 urinish, sovg'a qutisi, qalqon, ballni ikki baravar qilish (kuniga 10 tagacha).
Ixtiyoriy Interstitial blok: ID sini ADSGRAM_INT_ID o'zgaruvchisiga yozing (har 2-o'yindan keyin chiqadi).

## Cheklovlar
- Ma'lumot bitta serverdagi faylda saqlanadi. Foydalanuvchi ko'paysa, bazaga o'tish kerak.
- Botlardan himoya oddiy darajada. Pul mukofoti qo'shishdan oldin kuchaytiring.
- Reyting har kuni 00:00 UTC da yangilanadi.
