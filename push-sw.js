/* Уведомления PS ERP на iPhone старее iOS 18.4 (и в прочих браузерах).
 *
 * С 18.4 система сама показывает «объявленное уведомление» и открывает его адрес — этот файл
 * тогда не участвует. Раньше письмо приходит сюда: показать и по нажатию открыть тот же адрес.
 * Ничего не кеширует и запросы не перехватывает: приложение всегда берётся с сервера свежим.
 */
"use strict";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("push", function (e) {
  var n = {};
  try { n = (e.data && e.data.json().notification) || {}; } catch (err) { /* не наше письмо */ }
  // Показать обязаны всегда: подписка с «тихими» письмами у Apple отзывается.
  e.waitUntil(self.registration.showNotification(n.title || "PS ERP", {
    body: n.body || "",
    tag: n.tag,
    icon: "iphone-180.png",
    data: { navigate: n.navigate }
  }));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var куда = (e.notification.data && e.notification.data.navigate)
    || new URL("iphone.html", self.location.href).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (окна) {
    var наше = окна.filter(function (о) { return о.url.indexOf("iphone.html") >= 0; })[0];
    if (!наше || !наше.navigate) { return self.clients.openWindow(куда); }
    return наше.focus()
      .then(function (о) { return о.navigate(куда); })
      .catch(function () { return self.clients.openWindow(куда); });
  }));
});
