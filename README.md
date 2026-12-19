<p align="center">
  <img src="android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" width="96" alt="ParkPin Logo" />
</p>

<h1 align="center">ParkPin — Find My Car 🚗📍</h1>

**Ever park your car and forget where you left it?**  
**ParkPin** is a lightweight, ad-free Android & web app that saves your exact parking spot in one tap—complete with the **street & building address**, **parking time**, **floor/zone**, **spot photo**, and **meter timer**—and lets you navigate back using **any map app** on your phone.

| Saved Car & Address | Choose Any Map App |
| :---: | :---: |
| <img src="screenshots/parkpin-app.png" width="280" alt="ParkPin Saved Car Screen" /> | <img src="screenshots/parkpin-maps.png" width="280" alt="ParkPin Map App Chooser" /> |

## How It Works

1. **Save My Car:** When you park, open ParkPin and tap **Save My Car**. It locks your GPS coordinates, accuracy, and exact parking timestamp locally on your phone (no account or internet required to save).
2. **Street & Building Info:** Automatically looks up the street name, building number, and neighborhood via OpenStreetMap Nominatim (with a **Refresh** button if you parked offline).
3. **Add Garage Details (Optional):**
   - Pick your **Floor / Zone** (`Street`, `G`, `B1`, `B2`, `L1`, `L2`)
   - Add a **Spot Note** (e.g., `Pillar 4B near elevator`)
   - **Snap / Upload a Photo** of your spot (super helpful in underground garages)
   - Set a **Parking Timer** (`30m`, `1h`, `2h`, `4h`) so you never miss a meter
4. **Find My Car:** When you're ready to head back, tap **Find My Car**. Android pops up your native app chooser so you can navigate with **Waze, Google Maps, HERE WeGo**, or any map app installed on your phone.
5. **Parking History:** Tap **Clear** when you drive off to archive the spot into **Past Parking Spots** (with quick **Map** buttons and a **Clear All** option).

## Features

- One-tap GPS save + Demo mode for testing
- Automatic street & building number lookup
- Native Android map app chooser (`Waze`, `Google Maps`, etc.)
- Underground garage support (Floor/Zone, Note, Spot Photo)
- Built-in parking meter countdown timer
- Parking history with **Clear All**
- Ultra-lightweight **1.41 MB** R8-minified & resource-shrunk release APK

## Project Structure

- `www/` — Web app source (`index.html`, `styles.css`, `app.js`, `manifest.json`, `icon.svg`)
- `android/` — Capacitor 6 Android project (including `MapChooserPlugin.java` for the native map chooser)
- `screenshots/` — App screenshots

## Build from Source

### Prerequisites
- Node.js 18+
- JDK 17
- Android SDK

### Steps
```bash
npm install
npx cap sync android
cd android
./gradlew assembleDebug
```

To build a signed release APK with R8, create `android/keystore.properties`:
```properties
storeFile=your-release.keystore
storePassword=your-store-password
keyAlias=your-alias
keyPassword=your-key-password
```
Then run:
```bash
./gradlew assembleRelease
```

## Built By

- **moussa86** & **Antigravity (Google DeepMind)**
