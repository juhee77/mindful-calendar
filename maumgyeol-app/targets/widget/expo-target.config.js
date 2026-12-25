/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = () => ({
  type: "widget",
  name: "MaumgyeolWidget",
  deploymentTarget: "17.0",
  entitlements: {
    "com.apple.security.application-groups": ["group.com.maumgyeol.app"],
  },
  colors: {
    $accent: { light: "#5E7C6B", dark: "#86AB96" },
    $widgetBackground: { light: "#FAF7F2", dark: "#171614" },
  },
});
