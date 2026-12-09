/* PostHog 網站統計（流量、來源、點擊、熱點圖）
 * - 無 cookie 模式：不存 cookie、localStorage，也不認人；人數由 PostHog 伺服器用匿名雜湊估算。
 * - 只在正式網域 congyou727.com 啟動，本機預覽和 *.pages.dev 測試網址都不送資料。
 * - 不開操作錄影。專案 token（phc_ 開頭）本來就是公開的，跟 Cloudflare 追蹤碼一樣。
 * - PostHog 專案要打開「Enable cookieless tracking」，不然資料會被丟掉。 */
(function () {
  var host = location.hostname;
  if (host !== "congyou727.com" && host !== "www.congyou727.com") return;

  /* 站長自己的瀏覽不算：打開過 /admin 的裝置會留下標記（只在站長自己的瀏覽器，訪客不會有）。
   * 沒登入後台的裝置（例如手機）：網址加 ?notrack 一次就記住；加 ?track 取消。 */
  try {
    var q = location.search;
    if (/[?&]notrack\b/.test(q)) localStorage.setItem("congyou-notrack", "1");
    if (/[?&]track\b/.test(q)) localStorage.removeItem("congyou-notrack");
    if (localStorage.getItem("congyou-notrack") === "1") return;
  } catch (e) { /* 瀏覽器擋 localStorage 時照常統計 */ }

  /* PostHog 官方載入片段（原樣保留） */
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  posthog.init("phc_mK57vFxpsc9Da4GABVwf49KvMZroFMNkMakEkUksJQJB", {
    api_host: "https://us.i.posthog.com",
    defaults: "2026-08-30",
    cookieless_mode: "always",       // 不用 cookie、不存瀏覽器資料
    person_profiles: "never",        // 不建立個人檔案、不認人
    disable_session_recording: true, // 不錄影
    enable_heatmaps: true            // 點擊熱點圖
  });
})();
