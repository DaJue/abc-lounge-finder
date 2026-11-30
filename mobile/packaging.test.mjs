import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('原生工程使用随包资源，不连接电脑或云端网页服务器',async()=>{const config=JSON.parse(await readFile(new URL('../capacitor.config.json',import.meta.url),'utf8'));assert.equal(config.server?.url,undefined);assert.equal(config.webDir,'mobile-www');assert.equal(config.plugins.CapacitorHttp.enabled,false);});
test('iOS缓存说明进入Xcode资源且安卓不启用云备份',async()=>{const base=new URL('../',import.meta.url);const [privacy,project,manifest]=await Promise.all(['ios/App/App/PrivacyInfo.xcprivacy','ios/App/App.xcodeproj/project.pbxproj','android/app/src/main/AndroidManifest.xml'].map(p=>readFile(new URL(p,base),'utf8')));assert.match(privacy,/CA92\.1/);assert.match(project,/PrivacyInfo\.xcprivacy in Resources/);assert.match(manifest,/android:allowBackup="false"/);});
