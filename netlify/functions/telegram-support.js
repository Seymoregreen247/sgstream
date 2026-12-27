// TV Unleashed: deterministic customer support replies; no customer data storage.
const crypto = require("node:crypto");
const WEBHOOK = "https://tvunleashed.netlify.app/.netlify/functions/telegram-support";
const SITE = "https://tvunleashed.netlify.app/";
const SUPPORT = "https://t.me/TVUnleashedSupport";
const MENU = "Welcome to TV Unleashed's automated support! Reply with a number or keyword:\n\n1. Pricing\n2. New setup\n3. Renewals\n4. Compatible devices\n5. Technical support\n6. Speak with Seymore\n7. TV Unleashed website / app link\n\nPlease never send passwords, payment information or login codes.";
function reply(text, business) {
  const t = String(text || "").trim().toLowerCase().replace(/^\//,"").replace(/@seymoretvbot$/,"").trim();
  if (/^(1|prices?|pricing|plans?|packages?|cost|how much)(\b|$)/.test(t))
    return "TV Unleashed setup & support (one compatible device):\n3 months: $75 with your device or $140 with ours.\n6 months: $125 with your device or $190 with ours.\n12 months: $200 with a device included.\nApp subscriptions are separate. Multi-device setups require a quote.\n"+SITE+"#plans";
  if (/^(2|new|setup|activation|get started|install)/.test(t))
    return "Choose a plan and in-store or remote setup at "+SITE+"#order. We'll confirm device compatibility and your setup time. Please do not send account passwords or payment details.";
  if (/^(3|renew|renewal|expiration|expired)/.test(t))
    return "For a renewal, tell us your current plan and device model (no passwords). A representative will confirm renewal options. "+SUPPORT;
  if (/^(4|device|compatible|compatibility|firestick|roku|smart tv)/.test(t))
    return "You need a compatible streaming device, a TV with HDMI, internet access, and your own accounts for streaming apps. Tell us your device make and model so we can confirm compatibility. "+SITE+"#devices";
  if (/^(5|help|technical|troubleshoot|buffer|not working|problem)/.test(t))
    return "For technical support, tell us your device model and describe the issue. Try restarting your device and checking your internet connection. A representative will assist if needed. Never send passwords or login codes.";
  if (/^(6|human|representative|speak|seymore|agent|contact|call)/.test(t))
    return "For personal assistance, contact Seymore here: "+SUPPORT+". You can also use the contact details at "+SITE+"#order.";
  if (/^(7|app link|website|web site|link|app|download)(\b|$)/.test(t)) return "Open the TV Unleashed website and setup app here: "+SITE+" — see prices, device information and order options. For device-specific app downloads or installation, contact us: "+SUPPORT;
  if (/^(start|menu|hello|hi|hey|good morning|good afternoon|good evening)[!. ]*$/.test(t)) return MENU;
  // Leave unrecognized messages in the business inbox for a human; direct bot chats get menu.
  return business ? null : MENU;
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
