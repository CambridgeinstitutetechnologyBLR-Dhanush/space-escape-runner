# 🚀 Space Escape Runner

A full-screen 2D sci-fi arcade endless runner built with React Native and Expo. Steer your spaceship through an asteroid field, track your high scores, and see how long you can survive!

## How to Run

### 1. Clone the repository

```bash
git clone https://github.com/CambridgeinstitutetechnologyBLR-Dhanush/space-escape-runner.git
cd space-escape-runner
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npx expo start
```

### 4. Play on your phone

**Android:** Open the Expo Go app, tap **Scan QR Code**, and scan the QR code displayed in your terminal.

**iOS:** Open your iPhone's default Camera app, point it at the QR code in the terminal, and tap the notification to launch in Expo Go.

## 📦 Building Standalone App (APK / AAB)

To compile the game into a standalone installer using EAS CLI:

### Build Android APK (for direct sharing & testing)

```bash
npx eas-cli build --platform android --profile preview
```

### Build Android App Bundle (for Google Play Store submission)

```bash
npx eas-cli build --platform android --profile production
```
