// TV Unleashed: deterministic customer support replies; no customer data storage.
const crypto = require("node:crypto");
const WEBHOOK = "https://tvunleashed.netlify.app/.netlify/functions/telegram-support";
const SITE = "https://tvunleashed.netlify.app/";
const SUPPORT = "https://t.me/TVUnleashedSupport";
const PRIVACY = "Never send passwords, login codes, card details or full payment credentials.";
const MENU = [
  "📺 TV UNLEASHED — PREMIUM ENTERTAINMENT",
  "Sports • Premium channels • 24/7 movies & shows",
  "Explore entertainment options for compatible streaming apps:",
  "21. Premium channels & entertainment packages",
  "22. Sports packages",
  "23. 24/7 movies, stars & favorite shows",
  "",
  "Welcome to TV Unleashed Support!",
  "Choose a number or describe your question in your own words:",
  "",
  "1. Pricing & plans",
  "2. New setup / installation",
  "3. Renewals",
  "4. Compatible devices",
  "5. Troubleshooting guide",
  "6. Speak with support",
  "7. Website / setup link",
  "8. Payment & ordering",
  "9. Buffering / freezing",
  "10. Black screen / no signal",
  "11. Remote control",
  "12. Apps crashing / cache / storage",
  "13. Login & account problems",
  "14. Wi-Fi / internet",
  "15. Order or payment status",
  "16. Streaming subscriptions & channels",
  "17. Updating your device",
  "18. No sound",
  "19. More than one TV",
  "20. Remote setup & online support",
  "",
  PRIVACY,
  "Type MENU at any time."
].join("\n");
const follow = "\n\nIf this doesn't fix it, send your device make/model, app name, exact error message (without personal information), and which steps you tried. Support can review the issue: "+SUPPORT;
const PRICING = "TV Unleashed setup & support (one compatible device):\n• 3 months: $75 with your device or $140 with ours.\n• 6 months: $125 with your device or $190 with ours.\n• 12 months: $200, device included.\n• One device adds $65 to the 3- or 6-month plan.\nThese prices cover setup and support only. Internet and streaming app subscriptions are separate. Multi-device setups require a separate quote.\nCompare plans: "+SITE+"#plans\n\nExplore entertainment: 21 Premium channels | 22 Sports packages | 23 24/7 movies & shows.";
const SETUP_GUIDE = "Getting started:\n1. Choose your plan and arrange remote setup: "+SITE+"#order.\n2. Confirm your device make/model. You'll need a TV with HDMI, power, internet access and your own streaming-service accounts.\n3. Connect the device to HDMI and power; select the matching TV input.\n4. Follow the device's on-screen setup and connect Wi-Fi.\n5. Use the device's official app store to install supported apps and sign in directly with your own accounts.\n6. Open a streaming app and play a video to test.\nIf you need a device or help choosing one, use the order form. Exact steps depend on your model. "+PRIVACY;
const PAYMENT = "Orders & payments:\n1. Choose your support term and device option for remote setup: "+SITE+"#order.\n2. Submit your request; the team confirms your total, setup time and payment instructions.\n3. Verify the recipient before sending payment. Do not pay an unknown account or share card details in Telegram.\nOnline payments only; the team confirms verified payment instructions. No in-person payments or walk-ins. I cannot verify transactions or issue payment receipts.";
const RENEWAL = "To renew your TV Unleashed support plan, use "+SITE+"#order or contact totalaccess@gmail.com with your current plan term, device make/model and approximate expiration date. The team will confirm your renewal options and price before payment. I cannot see expiration dates, subscriptions or account balances. "+PRIVACY;
const DEVICES = "You need a compatible streaming device, HDMI-enabled TV and internet. Bring your own compatible device or choose the device option in your order. Compatibility and app availability depend on the exact device and provider. Check the make/model in Settings > About (menu names vary). Roku, Fire TV, Google/Android TV, Apple TV and smart TVs use different app stores; not every model is supported. Confirm your exact model before ordering: "+SITE+"#devices.";
const SUBSCRIPTIONS = "TV Unleashed provides streaming device setup and support, not a paid-TV channel bundle. Streaming services and channels depend on the official apps available for your device, location and subscriptions. You may use legitimate free or paid apps; paid app subscriptions are billed separately by their providers. We cannot promise specific channels, games or movies, or unlock paid content. Check the app's own listing and terms.\n\n21 — Premium entertainment | 22 — Sports packages | 23 — 24/7 movies & shows.";
const PREMIUM = "⭐ PREMIUM ENTERTAINMENT — TV UNLEASHED\nExplore premium movie channels, live entertainment, movie collections and popular TV series on compatible licensed streaming apps.\nTell us which channels or services you want and we can help you check compatible options.\n\n22 — Sports packages\n23 — 24/7 entertainment\n1 — Setup & support pricing\n\nChannels, packages, subscriptions and availability vary by provider; streaming subscriptions are separate from TV Unleashed setup/support. "+SITE;
const SPORTS = "🏆 SPORTS PACKAGES — TV UNLEASHED\nAsk about watching pro football, basketball, baseball, hockey, college sports, soccer, combat sports and other live events through compatible licensed apps.\nTell us your favorite sport, team or league so we can help you check the options.\n\nBroadcast rights, regional restrictions, blackouts and separate subscriptions may apply. No specific game or channel is guaranteed.\n1 — Setup & support pricing | 21 — Premium entertainment | 23 — 24/7 entertainment";
const MARATHONS = "🍿 24/7 ENTERTAINMENT — TV UNLEASHED\nBig-time actors. Favorite shows. Movies around the clock.\n\nActor marathons to ask about:\n• Samuel L. Jackson\n• Denzel Washington\n• Bruce Willis\n\nFavorite series: Power, crime dramas, classic sitcoms and other popular shows.\nMovies: action, comedy, horror and classics.\n\nAsk us about finding marathon-style programming on compatible licensed apps. These are examples, not a guaranteed channel lineup. Availability, schedules and subscription requirements depend on the provider.\nExplore: "+SITE+"#marathons\n1 — Setup & support pricing | 22 — Sports packages";
const TROUBLE = "Troubleshooting — choose the symptom:\n9 Buffering/freezing\n10 Black screen/no signal\n11 Remote control\n12 App crashing/cache/storage\n13 Sign-in issues\n14 Wi-Fi/internet\n17 Updates\n18 No sound\nStart by restarting the device and checking its connection and power. Try a different official streaming app to determine whether one app or the device is affected. Avoid factory resets or clearing app data until you understand the consequences. Send the symptom, device make/model and app name if unsure.";
const BUFFER = "Buffering or freezing:\n1. Pause and restart playback; try another video or another official app.\n2. Check whether other devices on the same network are streaming or downloading heavily; pause those temporarily.\n3. Restart your streaming device. If safe to interrupt your network, restart the router and wait for it to reconnect.\n4. Move closer to the router or use Ethernet if supported. Check the app provider's recommended connection speed.\n5. Try a lower video-quality setting if available. If only one app fails, update it and check the provider's service status."+follow;
const HDMI = "Black screen / no signal:\n1. Confirm the TV and streaming device both have power. Use the device's proper power adapter.\n2. Select the HDMI input matching the port used by the streaming device.\n3. Turn both off, reseat the HDMI connection, then restart them.\n4. Try another HDMI port or a known-good compatible cable if applicable. If the home screen appears but one app is black, restart and update that app.\nDo not open or repair electrical hardware yourself."+follow;
const REMOTE = "Remote control not responding:\n1. Check or replace batteries and make sure they are inserted correctly.\n2. Restart the streaming device and stand close to it.\n3. Follow the on-screen pairing prompt. On compatible Fire TV remotes, holding Home for about 10 seconds can initiate pairing; check the instructions for your exact model.\n4. If supported, use the official device-maker's mobile remote app on the same Wi-Fi network.\nFire TV remote help: https://digprjsurvey.amazon.com/csad/help/node/GEARX33JWH4K6WHJ"+follow;
const APPS = "App crashing, not loading or low storage:\n1. Close and reopen the app, then restart the device.\n2. Check for updates in the official app store.\n3. Check free storage; uninstall only unused apps you recognize.\n4. On Fire TV and some Android/Google TV devices, locate the app under Settings > Apps/Applications and select Clear cache if available. Do not select Clear data unless you understand it may erase settings or sign you out.\n5. If necessary, reinstall the app from its official store only after checking that you can sign in again.\nFire TV help: https://digprjsurvey.amazon.com/csad/help/node/GYANE8DXAEUXTTFX\nGoogle TV help: https://support.google.com/googletv/answer/12364422"+follow;
const LOGIN = "Sign-in or password problems:\n1. Verify the official app you're using and confirm the account belongs to you.\n2. Check your internet connection and app updates.\n3. Use the app provider's official Forgot password or account recovery option. Enter passwords and verification codes only in the provider's official app or website.\n4. If you see an expired subscription or billing notice, check the provider's official account page.\nI cannot retrieve passwords, reset third-party accounts or see your subscription status. "+PRIVACY+follow;
const WIFI = "Wi-Fi / internet problems:\n1. Open your device's network settings and check that Wi-Fi is enabled and connected to the correct network.\n2. Test the internet on another device. If none work, check with your internet provider.\n3. Restart the streaming device; if safe, restart the router and wait for it to reconnect.\n4. Move closer to the router or try Ethernet if your device supports it. Reconnect to Wi-Fi if needed, entering the password only on your device.\nGoogle TV network help: https://support.google.com/googletv/answer/10070482"+follow;
const UPDATES = "Updating your streaming device:\n1. Connect to reliable internet and power.\n2. In Settings, look for System, Device, About or Software Update (names vary by model).\n3. Check and install available official system updates. Do not unplug the device while updating.\n4. Update each app through the device's official app store and restart if prompted.\n5. If your model no longer supports updates or the required app, ask about compatibility or replacement."+follow;
const AUDIO = "No sound / audio problems:\n1. Check TV volume, mute and the selected speaker or soundbar output.\n2. Try another video and another app to see whether it is an individual stream.\n3. Confirm HDMI and soundbar cables are firmly connected, then restart the equipment.\n4. If offered, try a standard stereo/PCM audio setting temporarily; menu names differ by model."+follow;
const STATUS = "I can explain the order and renewal process, but I cannot look up an individual order, confirm payment, or check an account balance or expiration date. For a status check, contact "+SUPPORT+" with your order reference (if available), approximate date and device or plan. Please do not send payment credentials, passwords or verification codes.";
const MULTI = "Standard TV Unleashed prices cover setup/support for one compatible device. Additional TVs and devices need a custom setup quote; a single app subscription may have separate household or stream limits. Send your device count, models and your remote setup needs to totalaccess@gmail.com. "+SITE+"#devices.";
const LOCATION = "TV Unleashed provides remote setup and online support only. No public walk-in location or in-person payments. Arrange remote setup through "+SITE+"#order, email totalaccess@gmail.com, or message "+SUPPORT+". Remote support is subject to device compatibility and scheduling.";
const WEB_LINK = "Visit TV Unleashed: "+SITE+" — compare plans, learn about devices and submit a setup request. This is the website, not a device-specific streaming app download. Use the official app store for your device and only install apps from trusted providers.";
const HUMAN = "For personal assistance, contact TV Unleashed Support: "+SUPPORT+". You can also email totalaccess@gmail.com. Include your device model, app name and issue or order reference, without passwords or payment credentials.";
const topics = [null,PRICING,SETUP_GUIDE,RENEWAL,DEVICES,TROUBLE,HUMAN,WEB_LINK,PAYMENT,BUFFER,HDMI,REMOTE,APPS,LOGIN,WIFI,STATUS,SUBSCRIPTIONS,UPDATES,AUDIO,MULTI,LOCATION,PREMIUM,SPORTS,MARATHONS];
function reply(input, business) {
  const t=String(input||"").toLowerCase().trim().replace(/[’‘]/g,"'").replace(/^\//,"").replace(/@seymoretvbot\b/g,"").replace(/\s+/g," ").trim();
  if(!t) return business?null:MENU;
  if(/^(?:\d{1,2})[.! ]*$/.test(t)) return topics[parseInt(t,10)]||MENU;
  if(/^(start|menu|hello|hi|hey|good morning|good afternoon|good evening)[!. ]*$/.test(t)) return MENU;
  if(/^(thanks|thank you|thx|ok|okay|got it|great|perfect|yes|no|done|cool)[!. ]*$/.test(t)) return business?null:"You're welcome. Type MENU to see all support topics.";
  // Specific problems before broad categories; do not confuse remote setup with a broken remote.
  if(/\b(human|representative|speak (?:to|with)|talk (?:to|with)|live agent|customer service person|call me|seymore)\b/.test(t)) return HUMAN;
  if(/\b(refund|chargeback|cancel(?:lation)?|dispute|charged twice|double charg|warranty|return policy|replace(?:ment)?|broken device|overheat|burning smell|smoke|sparks)\b/.test(t)) return "For returns, replacements, cancellations, billing disputes or damaged equipment, please contact the team: "+SUPPORT+". If equipment is overheating, smoking or sparking, stop using it and disconnect power only if safe. I cannot authorize refunds, replacements or cancellations.";
  if(/\b(order status|my renewal date|renewal date|track (?:my |the )?order|tracking|did (?:you|it) receive|payment (?:status|confirmation|confirmed|received)|paid already|already paid|i paid|receipt|when (?:does|will) (?:it|my plan|my subscription) expire|expiration date|my balance|where is my order|when will my order|shipping status)\b/.test(t)) return STATUS;
  if(/\b(more than one|multiple|extra|additional|second|two|three|four|2|3|4)\s+(?:tvs?|devices?|fire ?sticks?|connections?)\b|\bmulti.device\b/.test(t)) return MULTI;
  if(/\b(buffer(?:ing|s)?|freez(?:e|es|ing)|stutter(?:ing)?|lag(?:ging)?|keeps stopping|slow streaming|keeps loading|spinning (?:wheel|circle)|choppy)\b/.test(t)) return BUFFER;
  if(/\b(black screen|blank screen|no signal|no picture|no video|hdmi (?:not|issue|problem)|tv input|won't turn on|doesn't turn on)\b/.test(t)) return HDMI;
  if(/\b(no sound|no audio|sound not|audio not|sound problem|audio problem|silent|can't hear|cannot hear|volume not)\b/.test(t)) return AUDIO;
  if(/\b(remote control|remote (?:isn't|doesn't|won't|not|stopped|batteries|pairing|problem)|pair (?:my |the |a )?remote|remote pairing|remote won't)\b/.test(t)) return REMOTE;
  if(/\b(wi[ -]?fi|internet|network|router|offline|no connection|connection (?:lost|issues?|problem)|connect(?:ing)? to (?:the )?internet)\b/.test(t)&&!/\b(what|need|require|setup|install|how much)\b.*\b(internet speed|internet do i need|internet required)\b/.test(t)) return WIFI;
  if(/\b(crash(?:es|ing)?|cache|storage|app (?:won't|doesn't|not|keeps|isn't)|app.*(?:open|load|close|stop)|reinstall|force stop|app error|app not working)\b/.test(t)) return APPS;
  if(/\b(log[ -]?in|sign[ -]?in|password|credentials|verification code|account recovery|can't log|cannot log|invalid login)\b/.test(t)) return LOGIN;
  if(/\b(update|upgrade software|firmware|software version|out of date)\b/.test(t)) return UPDATES;
  if(/\b(renew(?:al|ing|ed)?|expir(?:e|es|ed|ing|ation))\b/.test(t)) return RENEWAL;
  if(/\b(pay(?:ment|ments|ing)?|cash app|venmo|zelle|paypal|credit card|debit card|checkout|order(?:ing)?)\b/.test(t)) return PAYMENT;
  if(t==="power"||/(?:\b24\s*(?:[\/-]\s*7|hours?|hrs?)\b|\b(?:around the clock|marathons?|binge|samuel(?: l\.?)? jackson|denzel(?: washington)?|bruce willis|power(?: tv| series| show)|favorite shows?|movie channels?|movies|sitcoms?)\b)/.test(t)) return MARATHONS;
  if(/\b(?:sports?|nfl|nba|mlb|nhl|ufc|wwe|ppv|pay[ -]per[ -]view|football|basketball|baseball|hockey|soccer|boxing|college sports)\b/.test(t)) return SPORTS;
  if(/\b(?:premium|hbo|max|showtime|starz|cinemax|entertainment packages?|channel packages?)\b/.test(t)) return PREMIUM;
  if(/\b(channel(?:s)?|subscription(?:s)?|sports|movies|live tv|netflix|hulu|disney|ppv|free (?:tv|channels?|movies)|watch(?:ing)? (?:a|the|live|sports|football|movies))\b/.test(t)&&!/\b(price|pricing|cost|how much|plan term|months?)\b/.test(t)) return SUBSCRIPTIONS;
  if(/\b(price|prices|pricing|cost|how much|plans?|packages?|months?|yearly|annual|monthly|fee|rates?)\b/.test(t)) return PRICING;
  if(/\b(website|web site|site link|app link|download link|send (?:me )?(?:the )?link|download|official app store)\b/.test(t)||/^(app|link|website)$/.test(t)) return WEB_LINK;
  if(/\b(where (?:are|is) (?:you|your|the store)|location|address|roslindale|open today|store hours|business hours|appointment|in.store|in.person|walk.in|remote setup|setup remotely|come in|visit)\b/.test(t)) return LOCATION;
  if(/\b(set ?up|install(?:ation|ing)?|activat(?:e|ion)|get started|new customer|connect (?:my |the )?(?:fire|device|tv)|how (?:do|can) i start)\b/.test(t)) return SETUP_GUIDE;
  if(/\b(device(?:s)?|compatible|compatibility|fire ?(?:tv|stick)|roku|android tv|google tv|apple tv|smart tv|tv model|tablet|iphone|ipad|android phone)\b/.test(t)&&!/\b(not working|broken|problem|issue|error)\b/.test(t)) return DEVICES;
  if(/\b(help|support|technical|troubleshoot(?:ing)?|not working|problem|issue|error|stopped working|doesn't work|won't work)\b/.test(t)) return TROUBLE;
  // Unknown questions get a helpful menu; do not auto-reply to casual acknowledgements in business chats.
  return business && !/\?|^(how|what|when|where|why|can|do|is|are|will|could|would|please)\b/.test(t) ? null : "I don't have a verified answer to that exact question yet. Choose the closest topic below, or message support for help.\n\n"+MENU;
}
function answer(statusCode, body, contentType="text/plain; charset=utf-8") {
  return {statusCode, headers:{"Content-Type":contentType,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"},body};
}
function equal(a,b) {
  const x=Buffer.from(String(a||"")), y=Buffer.from(String(b||""));
  return x.length===y.length && crypto.timingSafeEqual(x,y);
}
class TelegramError extends Error {
  constructor(method,kind,status=0){super("Telegram API request failed");this.method=method;this.kind=kind;this.status=status;}
}
async function telegram(token,method,data) {
  let response;
  try {
    response=await fetch("https://api.telegram.org/bot"+token+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),signal:AbortSignal.timeout(9000)});
  } catch { throw new TelegramError(method,"network"); }
  let result;
  try { result=await response.json(); }
  catch { throw new TelegramError(method,"invalid_response",response.status); }
  if(!response.ok||!result.ok) throw new TelegramError(method,"rejected",Number.isInteger(result.error_code)?result.error_code:response.status);
  return result.result;
}
function activationError(error){
  if(!(error instanceof TelegramError))return "Activation failed before contacting Telegram. Contact support.";
  const stage=error.method==="getMe"?"Token verification":"Webhook registration";
  if(error.kind==="network")return stage+" failed: Netlify could not reach the Telegram API or the request timed out. Try again once.";
  if(error.method==="getMe"&&(error.status===401||error.status===404))return "Token verification failed: Telegram rejected the BotFather API token. Check the exact TELEGRAM_BOT_TOKEN production value.";
  if(error.status===429)return stage+" temporarily rate-limited. Wait a minute and retry.";
  if(error.kind==="invalid_response")return stage+" failed: Telegram returned an unreadable response (HTTP "+error.status+").";
  return stage+" failed: Telegram API error "+error.status+". No private values were disclosed.";
}
const SETUP = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TV Unleashed bot setup</title><style>body{font:18px system-ui;background:#08121e;color:white;padding:24px;max-width:560px;margin:auto}input,button{font:inherit;padding:12px;box-sizing:border-box;width:100%;margin:12px 0}button{background:#31b8f4;color:#06111c;border:0;border-radius:8px}</style><h1>Activate TV Unleashed bot</h1><p>Owner only. Enter the private webhook secret you saved in Netlify. This is not the BotFather token.</p><form method="post"><label for="secret">Webhook secret</label><input type="password" id="secret" name="secret" required autocomplete="off"><button>Activate bot</button></form><p>This configures the Telegram webhook for @SeymoreTVBot.</p><p style="font-size:14px;opacity:.75">Activation diagnostics enabled. Both credential formats passed the readiness check.</p></html>';
exports.handler = async (event) => {
  const token=(process.env.TELEGRAM_BOT_TOKEN||"").trim(), secret=process.env.TELEGRAM_WEBHOOK_SECRET;
  if(event.httpMethod==="GET") {
    if(!token||!secret) return answer(503,"Bot settings are not ready. Confirm both variables are available to Production Functions and redeploy.");
    if(!/^[A-Za-z0-9_-]{32,128}$/.test(secret)) return answer(503,"Webhook secret format is invalid. Use 32–128 letters, numbers, hyphens or underscores and redeploy.");
    if(!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token)) return answer(503,"BotFather token format is invalid. Check the Production TELEGRAM_BOT_TOKEN value and redeploy.");
    return answer(200,SETUP,"text/html; charset=utf-8");
  }
  if(event.httpMethod!=="POST") return answer(405,"Method not allowed.");
  if(!token||!secret||! /^[A-Za-z0-9_-]{32,128}$/.test(secret)) return answer(503,"Bot configuration incomplete.");
  const headers=Object.fromEntries(Object.entries(event.headers||{}).map(([key,value])=>[key.toLowerCase(),value])), body=event.isBase64Encoded?Buffer.from(event.body||"","base64").toString():event.body||"";
  try {
    if((headers["content-type"]||"").includes("application/x-www-form-urlencoded")){
      if(!equal(new URLSearchParams(body).get("secret"),secret)) return answer(403,"Incorrect setup secret.");
      if(!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token)) return answer(400,"BotFather token format is invalid. Check TELEGRAM_BOT_TOKEN: copy the complete numeric ID, colon, and token characters only.");
      try {
        const bot=await telegram(token,"getMe",{});
        if(String(bot.username).toLowerCase()!=="seymoretvbot") return answer(403,"Configured bot does not match @SeymoreTVBot.");
        const registered=await telegram(token,"setWebhook",{url:WEBHOOK,secret_token:secret,allowed_updates:["message","business_message","business_connection"]});
        if(registered!==true) return answer(502,"Webhook registration did not return success.");
        return answer(200,"Webhook activated. Test with a separate Telegram account; send 'Hi' to @TVUnleashedSupport or @SeymoreTVBot.");
      } catch(error) {
        return answer(502,activationError(error));
      }
    }
    if(!equal(headers["x-telegram-bot-api-secret-token"],secret)) return answer(403,"Forbidden");
    if(body.length>1000000) return answer(413,"Too large");
    const u=JSON.parse(body), business=!!u.business_message, m=u.business_message||u.message;
    if(!m||m.chat?.type!=="private"||m.from?.is_bot||!m.from?.id||typeof m.text!=="string")return answer(200,"OK");
    if(business){
      // Only messages sent by the client in a private chat, never the owner's outgoing replies.
      if(m.from.id!==m.chat.id||!m.business_connection_id)return answer(200,"OK");
      const connection=await telegram(token,"getBusinessConnection",{business_connection_id:m.business_connection_id});
      if(!connection.is_enabled||!connection.rights?.can_reply||String(connection.user?.username||"").toLowerCase()!=="tvunleashedsupport")return answer(200,"OK");
    }
    const text=reply(m.text,business);
    if(!text)return answer(200,"OK");
    const payload={chat_id:m.chat.id,text,link_preview_options:{is_disabled:true}};
    if(business)payload.business_connection_id=m.business_connection_id;
    await telegram(token,"sendMessage",payload);
    return answer(200,"OK");
  } catch {
    // Don't log tokens, raw updates, identifiers, or customer messages.
    return answer(502,"Request could not be completed.");
  }
};
