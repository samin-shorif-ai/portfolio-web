/* PostHog analytics (EU cloud), shared by every page.
   The phc_ project token is public by design: it can only send events.
   Send each founder a tagged link, e.g. saminshorif.com/?ref=acme, and every event from that visit carries ref=acme.
   Open saminshorif.com/?notrack once in your own browsers so your visits stay out of the data.
   When the managed proxy is live, change api_host below (and set ui_host to https://eu.posthog.com). */
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
(function () {
  var q = new URLSearchParams(location.search);
  var skip = false;
  try {
    if (q.has("notrack")) localStorage.setItem("notrack", "1");
    skip = localStorage.getItem("notrack") === "1";
  } catch (err) {}
  // never count local previews (file:// or localhost) or your own opted-out browsers
  var local = location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (skip || local) return;
  var ref = (q.get("ref") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  posthog.init("phc_tpshy8VfU45thhwXA2EeE6pCofwGZ3yoX5XbQhKPRb66", {
    api_host: "https://eu.i.posthog.com",
    defaults: "2026-05-30",
    // the tag sticks to this browser, so a founder's later visits (without ?ref) still count as theirs
    loaded: function (ph) { if (ref) ph.register({ ref: ref }); }
  });
})();
