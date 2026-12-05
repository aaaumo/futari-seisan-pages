/* ふたりの精算 Service Worker — Web Push 通知専用
   配置場所: GitHub Pages リポジトリのルート（index.html と同じ階層、/sw.js）
   役割はプッシュ通知の表示とタップ時の遷移のみ。
   fetch は横取りしない（ページ取得・Supabase 通信には一切関与しない最小構成）。 */

var APP_URL = "https://aaaumo.github.io/futari-seisan-pages/";

self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function (event) {
  var data = { title: "ふたりの精算", body: "新しい記録が登録されました", url: APP_URL };
  if (event.data) {
    try {
      var parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        if (parsed.title) data.title = String(parsed.title);
        if (parsed.body) data.body = String(parsed.body);
        if (parsed.url) data.url = String(parsed.url);
        if (parsed.tag) data.tag = String(parsed.tag);
      }
    } catch (e) {
      data.body = event.data.text() || data.body;
    }
  }
  var options = {
    body: data.body,
    icon: "icon-180.png",
    badge: "icon-180.png",
    data: { url: data.url }
  };
  if (data.tag) options.tag = data.tag;
  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || APP_URL;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.indexOf("/futari-seisan-pages/") >= 0 && "focus" in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});

/* 購読が push サービス側で更新された場合の再購読フック。
   新しい購読情報はアプリ側の保存形式（Supabase 行）と揃える必要があるため、
   ここでは何もせず、次回アプリ起動時に設定画面の状態表示から再登録できる。 */
self.addEventListener("pushsubscriptionchange", function (event) {
  event.waitUntil(Promise.resolve());
});
