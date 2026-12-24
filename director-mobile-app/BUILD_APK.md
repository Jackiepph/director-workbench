# 导演工作台手机端（PWA 全平台免装包 + Android APK）使用与打包指南

## 方式 A（推荐，立即可用）：NAS 托管 PWA 桌面全屏应用
在局域网主机或家用 NAS 部署 `director-cloud-server` 并通过 Lucky 启用 HTTPS 后，手机无需安装 `.apk`，直接在手机浏览器访问：
- `https://your-nas.example.com:8443/mobile/`
- 点击浏览器菜单 **「添加到主屏幕」**，即可获得全屏图标、离线暂存、外屏单栏 / 展开态双栏自适应体验。

### 从手机备忘录导入创意的三种方式
1. **剪贴板一键导入**：在手机备忘录全选复制 → 切回本应用点「一键导入剪贴板/备忘录」，自动识别首行为标题并提取 `#标签`。
2. **文件导入**：手机备忘录导出文本/Markdown → 点「导入备忘录文件」。
3. **系统分享直传**：安装 PWA 或 APK 后，在备忘录点「分享」→ 选择「导演工作台 · DWB」。

---

## 方式 B：自行编译 Android `.apk`（需 JDK 17 + Android SDK）
本目录已准备好完整 Capacitor 工程配置：
```powershell
cd director-mobile-app
npm install
npx cap add android
```
在生成的 `android/app/src/main/AndroidManifest.xml` 的 `<activity>` 中追加以下 `intent-filter` 以接收系统「分享文本」：
```xml
<intent-filter>
  <action android:name="android.intent.action.SEND" />
  <category android:name="android.intent.category.DEFAULT" />
  <data android:mimeType="text/plain" />
</intent-filter>
```
然后执行编译：
```powershell
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```
产物位于 `android/app/build/outputs/apk/debug/app-debug.apk`。
