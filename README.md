# ParkPin — Find My Car 🚗📍

A lightweight, ad-free Android & web app to save where you parked your car and navigate back to it using any map app on your phone.

| Saved Car & Address | Choose Any Map App |
| :---: | :---: |
| <img src="screenshots/parkpin-app.png" width="280" alt="ParkPin Saved Car Screen" /> | <img src="screenshots/parkpin-maps.png" width="280" alt="ParkPin Map App Chooser" /> |

## Features

- **One-Tap Save (`Save My Car`):** Locks your GPS coordinates, accuracy, and timestamp locally on your device.
- **Street & Building Lookup:** Automatically fetches the street name, building number, and area via OpenStreetMap Nominatim reverse geocoding (with a manual refresh if offline).
- **Choose Any Map App (`Find My Car`):** Opens Android's native app chooser so you can navigate with **Waze, Google Maps, HERE WeGo, Organic Maps**, or any other map app installed on your phone.
- **Garage & Underground Support:** Save floor/zone (`Street`, `G`, `B1`, `B2`, `L1`, `L2`), a spot note (pillar/row), and a spot photo.
- **Parking Meter Timer:** Quick countdown presets (`30m`, `1h`, `2h`, `4h`).
- **Parking History:** Archived past parking spots with quick **Map** links and a **Clear All** button.
- **Small Footprint:** Built with Capacitor 6 + R8 minification & resource shrinking (~1.4 MB release APK).

## Project Structure

- `www/` — Web app source (`index.html`, `styles.css`, `app.js`, `manifest.json`, `icon.svg`)
- `android/` — Capacitor Android project (including `MapChooserPlugin.java` for the native map chooser)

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
