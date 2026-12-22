# Putting Arcane Gambit on Google Play

Everything here is ready except the parts that need the owner's Google account.

## What only the owner can do

1. Open a developer account at https://play.google.com/console. Google charges a one-time fee and checks your identity.
2. New personal accounts must run a closed test first: [at least 12 testers, opted in for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465). Collect 15 or more Gmail addresses, since anyone who leaves stops the count.

## Make the Android package

1. Open https://www.pwabuilder.com and enter `https://create4chris-source.github.io/arcane-gambit/`.
2. Choose Package for stores, then Android.
3. Package ID: `io.github.create4chris_source.arcanegambit`. It can never change after the first upload.
4. App name: `Arcane Gambit`. Signing key: let PWABuilder make a new one.
5. Download the zip. Keep `signing.keystore` and `signing-key-info.txt` somewhere safe and private, never in this repository. Without them you cannot update the app.
6. Upload the `.aab` file to the closed test in Play Console.

The Android app opens the live site, so a push to `main` updates it too. A new upload is only needed when the icon, the name or Google's Android version rules change.

## Hide the address bar

Android shows a browser bar until the site confirms that it owns the app. It looks for that file at the root of the domain, so this repository cannot serve it.

1. Create a public repository named `create4chris-source.github.io`.
2. Add an empty file named `.nojekyll`. GitHub leaves out folders that start with a dot without it.
3. Add `.well-known/assetlinks.json` from the PWABuilder zip.
4. In Play Console, open App integrity and copy the SHA-256 of the app signing key. Add it to the same file next to the first one. Google signs the app again with its own key, and the bar comes back if this one is missing.
5. Check that https://create4chris-source.github.io/.well-known/assetlinks.json opens.

## Store listing

**App name** (30 characters at most)

Arcane Gambit: Chess & Coach

**Short description** (80 characters at most)

Play bots and friends, learn from your mistakes, and keep playing offline.

**Full description**

Arcane Gambit is a chess app with a coach that tells you why a move was good or bad, in plain words. Almost all of it works without internet.

PLAY
• Bots from beginner to far stronger than you, or any level you set
• Bots that play like people, with the mistakes people make
• A friend on another phone through a link, with no account
• Two players on one phone, with each side's pieces facing their player
• 3D or flat board, 16 board colours

LEARN
• A plan for each day that takes about fifteen minutes
• Ten steps from the rules to your first win
• An opening trainer that shows the replies people really play and brings a line back just before you forget it
• Endgames, traps and attacks to practise against the engine

PUZZLES
• 2,400 puzzles, a puzzle of the day and Puzzle Rush
• Your own mistakes come back as puzzles until you know them
• Weekly lists, if you want to compare

AFTER THE GAME
• A review of every move, as often as you like
• Reviews for games from other chess apps: paste the PGN

You can ask for a warning before you give a piece away, take moves back and see threats. All help is off when you play another person.

The app is in English. You can switch to Spanish, Portuguese, French, Indonesian or Hindi in Settings. Most lessons are in English for now.

**Category:** Games, Board. **Tags:** chess, board, puzzle.
**Contact email:** required, and shown to everyone. Use an address made for the app.
**Privacy policy:** https://create4chris-source.github.io/arcane-gambit/privacy.html

## Pictures

In `store/`: eight phone screenshots (1080 × 1920) and `feature-graphic.png` (1024 × 500). The icon is `public/pwa-512x512.png`. None of them says "free" or "no ads", because Google does not want prices or promotions in store pictures.

## Forms in Play Console

| Form | Answer |
|---|---|
| Ads | No |
| App access | Everything is open, no login |
| Target age | 13 and over. Younger ages bring in the Families rules |
| Content rating | Board game. Say yes to "users interact": people play strangers and see nicknames. There is no chat |
| Data safety | Collected: a nickname and scores, only for people who join a weekly list. Optional, sent encrypted, and the player can delete them. Nothing is sold or used for ads |
| Government, finance, health | No |
