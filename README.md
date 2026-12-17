# NYSC Passing Out Parade page

Everything on the page comes from **config.json**. To change something:

1. Open `config.json` on GitHub and press the pencil icon.
2. Edit the text between the quotes.
3. Press **Commit changes**. The site updates in about a minute.

- **WhatsApp button:** put your number in `"whatsapp"`, e.g. `"2348012345678"`.
- **Socials:** paste full links (starting with https://) into `"socials"`. Empty ones stay hidden.
- **Wall of love:** add messages to `"wall"`, e.g. `{"name":"Tolu","text":"Congrats boss!","date":"17 Dec"}`.
- **Cover photo:** upload a new image into `media/` and set `"heroImage"` to `"media/yourfile.jpg"`.
- **Photos and videos:** upload to `media/` and add them to `"photos"` or `"videos"`.

## Hosting on Firebase

1. Create a project at https://console.firebase.google.com (Analytics can stay off).
2. On your PC, in this folder:
   - `npm install -g firebase-tools`
   - `firebase login`
   - `firebase deploy --only hosting --project YOUR-PROJECT-ID`
3. After editing `config.json` or adding media, run the deploy command again.

## Live Wall of love (visitors write messages on the page)

1. Firebase console > **Build > Firestore Database > Create database** (production mode, location `europe-west` or nearest).
2. Firebase console > **Project settings > Your apps > Web (</>)**, register an app, and copy `apiKey`, `authDomain`, `projectId`, `appId` into the `"firebase"` part of `config.json`.
3. Deploy hosting and the security rules together: `firebase deploy --project YOUR-PROJECT-ID`
4. To remove a message: Firestore Database > `wall` > pick the message > Delete document.
