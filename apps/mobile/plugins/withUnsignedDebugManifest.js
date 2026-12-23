const { AndroidConfig, withDangerousMod } = require('expo/config-plugins');
const { join } = require('node:path');

const { readAndroidManifestAsync, writeAndroidManifestAsync } = AndroidConfig.Manifest;

const DEBUG_SOURCE_SETS = ['debug', 'debugOptimized'];
const CODE_SIGNING_NAMES = [
  'expo.modules.updates.CODE_SIGNING_CERTIFICATE',
  'expo.modules.updates.CODE_SIGNING_METADATA',
];

module.exports = function withUnsignedDebugManifest(config) {
  return withDangerousMod(config, [
    'android',
    async (androidConfig) => {
      for (const sourceSet of DEBUG_SOURCE_SETS) {
        const manifestPath = join(
          androidConfig.modRequest.platformProjectRoot,
          'app/src',
          sourceSet,
          'AndroidManifest.xml'
        );
        const manifest = await readAndroidManifestAsync(manifestPath);
        const [application] = manifest.manifest.application;
        const otherMetaData = (application['meta-data'] ?? []).filter(
          ({ $ }) => !CODE_SIGNING_NAMES.includes($['android:name'])
        );
        application['meta-data'] = [
          ...otherMetaData,
          ...CODE_SIGNING_NAMES.map((name) => ({ $: { 'android:name': name, 'tools:node': 'remove' } })),
        ];
        await writeAndroidManifestAsync(manifestPath, manifest);
      }
      return androidConfig;
    },
  ]);
};
