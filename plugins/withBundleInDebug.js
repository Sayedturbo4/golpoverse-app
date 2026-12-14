// Config plugin: package the JS bundle into debug APKs too.
//
// By default the React Native Gradle Plugin sets bundleInDebug = false,
// so `./gradlew assembleDebug` produces an APK with NO JS bundle inside.
// The app then opens to a red "Unable to load script" screen asking for
// a Metro server, which does not exist on a phone with no computer attached.
// A standalone debug APK must carry its bundle, so this plugin sets
// bundleInDebug = true in android/app/build.gradle during `expo prebuild`.
// Release builds are unaffected (bundleInRelease is already true).
const { withAppBuildGradle } = require('@expo/config-plugins');

module.exports = function withBundleInDebug(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.contents.includes('bundleInDebug')) {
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
      `${marker}\n    bundleInDebug = true`
    );
    return config;
  });
};
