# Location Tracking Android App

This is a React Native Android application for location tracking, based on the web version. The app tracks user location in real-time and stores the data in Supabase.

## Features

- Real-time location tracking in the background
- Maintenance page UI matching the web version
- Persistent device ID for consistent tracking
- Background location updates
- Supabase database integration

## Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Configure Environment Variables

Before running the app, you need to set up your Supabase credentials in the `.env` file:

1. Navigate to the project directory:
   ```sh
   cd /Volumes/1tb/location-tracking-web/location-tracking-app
   ```

2. Edit the `.env` file with your Supabase credentials:
   ```
   SUPABASE_URL=your_supabase_url_here
   SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

## Step 2: Install Dependencies

Install the required dependencies:

```sh
npm install
```

## Step 3: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 4: Build and Run the Android App

With Metro running, open a new terminal window/pane from the root of your React Native project, and run the following command to build and run your Android app:

### Android

```sh
# Navigate to the app directory
cd /Volumes/1tb/location-tracking-web/location-tracking-app

# Using npm
npm run android

# OR using Yarn
yarn android
```

### Running on a Physical Device

To run the app on a physical Android device:

1. Enable USB debugging on your Android device (Settings > Developer options > USB debugging)
2. Connect your device to your computer via USB
3. Run `adb devices` to verify your device is connected
4. Run `npm run android` to install and launch the app on your device

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

## Location Permissions

If you're having issues with location permissions:

1. **Android 10+ (API level 29+)**: For background location access, users must explicitly grant the "Allow all the time" permission from Settings. The app will prompt for this permission.

2. **Permission Denied**: If location permission is denied, you may need to manually enable it in:
   - Settings > Apps > Location Tracking App > Permissions > Location

3. **Location Services**: Ensure location services are enabled on your device:
   - Settings > Location > On

## Database Connection

If you're having issues with the Supabase connection:

1. Verify your credentials in the `.env` file
2. Ensure your Supabase project has the correct table structure:
   ```sql
   CREATE TABLE locations (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     user_id TEXT NOT NULL,
     latitude FLOAT NOT NULL,
     longitude FLOAT NOT NULL,
     accuracy FLOAT,
     altitude FLOAT,
     altitude_accuracy FLOAT,
     timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

For other issues, see the [React Native Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
