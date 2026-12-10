# স্কুল ম্যানেজার · School Manager Pro

স্কুলের রুটিন, শিক্ষক ও ছাত্র হাজিরা, বিকল্প ক্লাস, ফি, ফলাফল ও নোটিশ পরিচালনার জন্য একটি অফলাইন অ্যাপ।
An offline app for school routine, teacher and student attendance, substitutions, fees, results and notices.

**অ্যাপ খুলুন / Open the app:** https://minhazussiraj23-debug.github.io/-school-manager/

## ফোনে ইনস্টল / Install on a phone

1. Chrome-এ উপরের লিংকটি খুলুন।
2. মেনু (⋮) থেকে **"Add to Home screen" / "Install app"** চাপুন।
3. এরপর ইন্টারনেট ছাড়াও অ্যাপটি চলবে।

## ডেটা কোথায় থাকে / Where data is stored

- সব তথ্য **শুধু ওই ফোন বা কম্পিউটারেই** থাকে। অন্য ফোনে আপনা-আপনি যায় না।
- **সেটিংস → ব্যাকআপ** থেকে নিয়মিত ব্যাকআপ ফাইল নিন। ফোন বদলালে বা ব্রাউজারের ডেটা মুছে গেলে ওই ফাইল দিয়েই তথ্য ফেরত আনা যাবে।
- All data stays on the device it was entered on. Take regular backups from Settings.

## নতুন ভার্সন আপলোড / Publishing a new version

1. `index.html`-এ `APP_VERSION` (এবং `<title>`) বদলান, যেমন `5.22` → `5.23`।
2. `sw.js`-এ `CACHE_NAME` একই নম্বরে বদলান, যেমন `school-manager-v5.23`।
3. GitHub-এ **Add file → Upload files** দিয়ে `index.html` ও `sw.js` আপলোড করুন। একই নামে আপলোড করলে পুরনো ফাইলের জায়গায় বসে যাবে।
4. কয়েক মিনিট পর সাইটে নতুন ভার্সন আসবে। যাদের ফোনে অ্যাপ ইনস্টল করা, ইন্টারনেট থাকলে পরের বার খুললেই তারা নতুন ভার্সন পাবে।

> ফাইলের নাম সবসময় `index.html` রাখুন। `index (4).html`-এর মতো নামে আপলোড করলে সাইট বদলাবে না।
> Always keep the file name `index.html`; a copy such as `index (4).html` is not what the site shows.

## ফাইল / Files

| ফাইল | কাজ |
|---|---|
| `index.html` | পুরো অ্যাপ / the whole app |
| `sw.js` | অফলাইনে চালানো ও আপডেট / offline support and updates |
| `manifest.webmanifest` | ফোনে ইনস্টলের তথ্য / install settings |
| `icon-*.png` | অ্যাপের আইকন / app icons |

## পুশ নোটিফিকেশন (ঐচ্ছিক) / Push notifications (optional)

Firebase দিয়ে পুশ নোটিফিকেশন চালু করা যায়। এর জন্য নিজের Firebase প্রজেক্ট তৈরি করে `firebase-config.js` ফাইলে এভাবে সেটিংস দিতে হবে:

```js
window.SM_FIREBASE_CONFIG = {
  apiKey: '...',
  projectId: '...',
  messagingSenderId: '...',
  appId: '...',
  vapidKey: '...'
};
```

এটি শুধু নোটিফিকেশনের জন্য। এতে বিভিন্ন ফোনের মধ্যে তথ্য ভাগাভাগি (sync) হয় না।
This is for notifications only; it does not share data between phones.
