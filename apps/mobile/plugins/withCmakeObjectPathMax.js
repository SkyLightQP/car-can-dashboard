const { withGradleProperties } = require('expo/config-plugins');

const cmakeObjectPathMax = { type: 'property', key: 'expo.android.cmakeObjectPathMax', value: '259' };

module.exports = function withCmakeObjectPathMax(config) {
  return withGradleProperties(config, (gradleConfig) => {
    const otherProperties = gradleConfig.modResults.filter((item) => item.key !== cmakeObjectPathMax.key);
    gradleConfig.modResults = [...otherProperties, cmakeObjectPathMax];
    return gradleConfig;
  });
};
