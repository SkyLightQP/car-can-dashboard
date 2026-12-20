const { withGradleProperties } = require('expo/config-plugins');

const cmakeVersion = { type: 'property', key: 'android.cmakeVersion', value: '3.31.6' };

module.exports = function withCmakeVersion(config) {
  return withGradleProperties(config, (gradleConfig) => {
    const otherProperties = gradleConfig.modResults.filter((item) => item.key !== cmakeVersion.key);
    gradleConfig.modResults = [...otherProperties, cmakeVersion];
    return gradleConfig;
  });
};
