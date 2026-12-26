const appJson = require("./app.json");

module.exports = () => {
  const baseUrl = process.env.EXPO_WEB_BASE_URL;
  if (!baseUrl) {
    return appJson.expo;
  }
  return {
    ...appJson.expo,
    experiments: {
      ...(appJson.expo.experiments || {}),
      baseUrl,
    },
  };
};
