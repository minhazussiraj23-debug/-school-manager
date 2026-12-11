# স্কুল ম্যানেজার · School Manager Pro

স্কুলের রুটিন, শিক্ষক ও ছাত্র হাজিরা, বিকল্প ক্লাস, ফি, ফলাফল ও নোটিশ পরিচালনার জন্য একটি অফলাইন অ্যাপ।
An offline app for school routine, teacher and student attendance, substitutions, fees, results and notices.

**অ্যাপ খুলুন / Open the app:** https://minhazussiraj23-debug.github.io/-school-manager/

## ফোনে ইনস্টল / Install on a phone

1. Chrome-এ উপরের লিংকটি খুলুন।
2. মেনু (⋮) থেকে **"Add to Home screen" / "Install app"** চাপুন।
3. এরপর ইন্টারনেট ছাড়াও অ্যাপটি চলবে।

## ডেটা কোথায় থাকে / Where data is stored

- সাধারণভাবে সব তথ্য **শুধু ওই ফোন বা কম্পিউটারেই** থাকে। অন্য ফোনে আপনা-আপনি যায় না।
- v5.25 থেকে অ্যাপ প্রথমবার খুললেই স্কুলের রুটিন ওই ফোনে স্থায়ীভাবে সেভ হয়ে যায়। অন্য ফোনে রুটিন পাঠাতে **সেটিংস → ব্যাকআপ শেয়ার** করে সেই ফাইল **ব্যাকআপ আপলোড** দিয়ে খুলুন।
- **সেটিংস → ব্যাকআপ** থেকে নিয়মিত ব্যাকআপ ফাইল নিন। ফোন বদলালে বা ব্রাউজারের ডেটা মুছে গেলে ওই ফাইল দিয়েই তথ্য ফেরত আনা যাবে।
- **ঐচ্ছিক Cloud ব্যাকআপ:** সেটিংসের "অনলাইন অ্যাকাউন্ট ও Cloud" অংশ থেকে Admin অ্যাকাউন্ট দিয়ে পুরো স্কুলের ডেটা Firebase-এ রাখা যায়। এটা চালু করার আগে নিচের Firestore Rules অবশ্যই প্রকাশ করুন।
- Normally all data stays on the device it was entered on. From v5.25 the routine is saved on each phone the first time the app opens; share a backup file to move it to another phone. Take regular backups from Settings. Optional cloud backup through Firebase is available to admin accounts; publish the Firestore rules below first.

## নতুন ভার্সন আপলোড / Publishing a new version

1. `index.html`-এ `APP_VERSION` (এবং `<title>`) বদলান, যেমন `5.25` → `5.26`।
2. `sw.js`-এ `CACHE_NAME` একই নম্বরে বদলান, যেমন `school-manager-v5.26`।
3. GitHub-এ **Add file → Upload files** দিয়ে `index.html` ও `sw.js` আপলোড করুন। একই নামে আপলোড করলে পুরনো ফাইলের জায়গায় বসে যাবে।
4. কয়েক মিনিট পর সাইটে নতুন ভার্সন আসবে। যাদের ফোনে অ্যাপ ইনস্টল করা, ইন্টারনেট থাকলে পরের বার খুললেই তারা নতুন ভার্সন পাবে।

> ফাইলের নাম সবসময় `index.html` রাখুন। `index (4).html`-এর মতো নামে আপলোড করলে সাইট বদলাবে না।
> Always keep the file name `index.html`; a copy such as `index (4).html` is not what the site shows.

## শিক্ষকদের নাম কোড থেকে সরানো (পরের ধাপ) / Removing the built-in staff list (next step)

`index.html`-এর ভেতরে এখনো শিক্ষকদের নাম ও রুটিন আছে (`const SEED=`), তাই লিংক খুললে যে কেউ দেখতে পায়। হঠাৎ সরালে যে শিক্ষকরা কখনো কিছু এডিট করেননি তাঁদের অ্যাপ ফাঁকা হয়ে যেত, তাই v5.25 প্রথমে প্রতিটি ফোনে রুটিন সেভ করে নেয়। ১–২ সপ্তাহ পর, সব শিক্ষক একবার অ্যাপ খুললে, পরের ভার্সনে `SEED` অংশটা মুছে `const SEED=null;` করে দিন। তারপর নতুন ফোনে অ্যাপ ফাঁকা খুলবে; রুটিন আসবে ব্যাকআপ ফাইল থেকে।

The staff list is still built into `index.html` (`const SEED=`). v5.25 first saves the routine on every phone that opens the app; after one or two weeks, replace the `SEED` block with `const SEED=null;` in the next version.

## ফাইল / Files

| ফাইল | কাজ |
|---|---|
| `index.html` | পুরো অ্যাপ / the whole app |
| `sw.js` | অফলাইনে চালানো ও আপডেট / offline support and updates |
| `manifest.webmanifest` | ফোনে ইনস্টলের তথ্য / install settings |
| `firebase-config.js` | Firebase প্রজেক্টের সেটিংস / Firebase project settings |
| `firestore.rules` | Cloud ডেটার নিরাপত্তা নিয়ম / security rules for cloud data |
| `icon-*.png` | অ্যাপের আইকন / app icons |

## Firebase: অ্যাকাউন্ট, Cloud ব্যাকআপ ও পুশ নোটিফিকেশন (ঐচ্ছিক) / Firebase (optional)

### ১. Firestore Rules প্রকাশ করুন (জরুরি) / Publish the Firestore rules (required)

Cloud ব্যাকআপে ছাত্রদের নাম, ফোন নম্বর, ফি ও হাজিরা সব থাকে। Rules ঠিক না থাকলে বাইরের কেউ সেটা পড়তে বা নিজেকে Admin বানাতে পারে।

1. Firebase Console → **Firestore Database → Rules** খুলুন।
2. এই repo-র `firestore.rules` ফাইলের সব লেখা কপি করে সেখানে পেস্ট করুন।
3. **Publish** চাপুন।
4. **Authentication → Sign-in method**-এ Email/Password চালু করুন।
5. প্রথম Admin: অ্যাপে অ্যাকাউন্ট তৈরি করুন, তারপর Console-এ `schools/<School ID>/members/<uid>` খুলে `role` এর মান `pending` থেকে `admin` করুন।

Cloud backup holds student names, phone numbers, fees and attendance. Paste `firestore.rules` into Firebase Console → Firestore Database → Rules and publish it before anyone uses cloud backup. With these rules a new account can only be `pending`; only an admin can approve accounts or read the backup.

> একটি Cloud ব্যাকআপ একটাই Firestore document-এ যায়, যার সীমা ১ MB। স্কুলের ডেটা খুব বড় হলে আপলোড ব্যর্থ হতে পারে; তখন ফাইল ব্যাকআপ ব্যবহার করুন।
> A cloud backup is stored as one Firestore document (1 MB limit). For a very large school, use file backups.

### ২. পুশ নোটিফিকেশন / Push notifications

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

"শিক্ষকের PIN সেট", "Push চালু" ও "৭ দিনের রুটিন পাঠান" বোতামগুলো Firebase Cloud Functions (`setTeacherPin`, `registerTeacherDevice`, `publishWeekSchedule`, অঞ্চল `asia-south1`) ছাড়া কাজ করবে না। এই ফাংশনগুলো এই repo-তে নেই; আলাদাভাবে deploy করতে হবে (Firebase-এর Blaze প্ল্যান লাগে)।
The PIN and push buttons need Cloud Functions (`setTeacherPin`, `registerTeacherDevice`, `publishWeekSchedule` in `asia-south1`). They are not in this repository and must be deployed separately (Blaze plan).
