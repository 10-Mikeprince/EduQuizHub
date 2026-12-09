// Minimal safe bridge for future native features
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('eduQuizHub', {
  platform: process.platform,
  isDesktop: true
});
