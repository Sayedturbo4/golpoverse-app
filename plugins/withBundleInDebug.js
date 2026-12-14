// Config plugin: package the JS bundle into debug APKs too.
//
// By default the React Native Gradle Plugin treats the `debug` variant as
// "debuggable" (debuggableVariants = ["debug", "debugOptimized"]) and skips
// creating the JS bundle for it, so `./gradlew assembleDebug` produces an
// APK with NO bundle inside. The app then opens to a red "Unable to load
// script" screen asking for a Metro server, which does not exist on a phone
// with no computer attached. A standalone debug APK must carry its bundle,
// so this plugin empties debuggableVariants in android/app/build.gradle
// during `expo prebuild`, which makes the bundle task run for debug too.
// (React Native 0.83 has no `bundleInDebug` property — setting it fails
// the Gradle build, which is what happened to build #2.)
// Release builds are unaffected (they were never in debuggableVariants).
const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withBundleInDebug(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.contents.includes('debuggableVariants = []')) {
      return config;
    }
    const marker = 'bundleCommand = "export:embed"';
    if (!config.modResults.contents.includes(marker)) {
      throw new Error(
        'withBundleInDebug: could not find the bundleCommand line in android/app/build.gradle'
      );
    }
    config.modResults.contents = config.modResults.contents.replace(
      marker,
      `${marker}\n    debuggableVariants = []`
    );
    return config;
  });
};
