import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const ffC0Mode = process.argv.includes("--ff-c0");
const ffC1Mode = process.argv.includes("--ff-c1");
const feA3Mode = process.argv.includes("--fe-a3");
const feC3Mode = process.argv.includes("--fe-c3");
const feC4Mode = process.argv.includes("--fe-c4");
const feC2Mode = process.argv.includes("--fe-c2");
const ninthExtraMode = process.argv.includes("--ninth-extra");
const ninthFixMode = process.argv.includes("--ninth-fixes");
const eighthExtraMode = process.argv.includes("--eighth-extra");
const eighthFixMode = process.argv.includes("--eighth-fixes");
const seventhFailuresMode = process.argv.includes("--seventh-failures");
const seventhMode = process.argv.includes("--seventh");
const sixthMode = process.argv.includes("--sixth");
const fifthMode = process.argv.includes("--fifth");
const outputDir = path.join(root, "docs", "reports", "screenshots", ffC1Mode ? "ff-c1-product-journeys-20260908" : ffC0Mode ? "ff-c0-header-20260908" : feA3Mode ? "fe-a3-admin-news-20260908" : feC3Mode ? "fe-c3-center-commerce-20260908" : feC4Mode ? "fe-c4-center-settings-20260908" : feC2Mode ? "fe-c2-center-people-20260908" : ninthExtraMode ? "ninth-safe-unit-20260908-extra" : ninthFixMode ? "ninth-safe-unit-20260908-fixes" : eighthExtraMode ? "eighth-safe-unit-20260908-extra" : eighthFixMode ? "eighth-safe-unit-20260908-fixes" : seventhFailuresMode ? "seventh-safe-unit-20260908-failures" : seventhMode ? "seventh-safe-unit-20260908" : sixthMode ? "sixth-safe-unit-20260908" : fifthMode ? "fifth-safe-unit-20260908" : "fourth-safe-unit-20260908");
fs.mkdirSync(outputDir, { recursive: true });

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const port = 9300 + Math.floor(Math.random() * 500);
const profile = path.join(os.tmpdir(), `bizaito-render-audit-${Date.now()}`);
const chrome = spawn(chromePath, [
  "--disable-gpu",
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  "about:blank",
], { stdio: "ignore", windowsHide: true });

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
async function endpoint() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/new`, { method: "PUT" });
      if (response.ok) return response.json();
    } catch {}
    await sleep(100);
  }
  throw new Error("Chrome DevTools endpoint did not become ready.");
}

class Cdp {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ws.onmessage = event => {
      const message = JSON.parse(event.data);
      if (!message.id) {
        this.events.push(message);
        return;
      }
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else pending.resolve(message.result);
    };
  }
  async ready() {
    if (this.ws.readyState === WebSocket.OPEN) return;
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  takeEvents() {
    return this.events.splice(0);
  }
  close() { this.ws.close(); }
}

const fourthRoutes = [
  ["home", "/"],
  ["member-preview", "/member-preview"],
  ["market", "/market"],
  ["news", "/news"],
  ["news-article", "/ko/news/physical-ai-foundation"],
  ["community", "/ko/community"],
];
const fifthRoutes = [
  ["home", "/"], ["member-preview", "/member-preview"], ["my", "/my"],
  ["login", "/login"], ["signup", "/signup"], ["auth-error", "/auth/error"], ["find-id", "/auth/find-id"], ["forgot-password", "/auth/forgot-password"], ["reset-password", "/auth/reset-password"],
  ["brain", "/brain"], ["tools", "/tools"],
  ["communication", "/my/communication"], ["notifications", "/my/notifications"],
  ["academy", "/academy"],
  ["pro", "/pro"], ["professional-consulting", "/professional/live-consulting"], ["public-profile", "/p/demo"],
  ["opportunity", "/opportunity-maker"], ["challenge-opportunity", "/challenge-preview/opportunity"],
  ["projects", "/projects"], ["deals", "/deals"], ["deal-detail", "/deals/demo"],
  ["admin", "/admin"], ["admin-preview", "/admin-preview"], ["admin-ai-workforce", "/admin-preview/ai-workforce"], ["admin-business-os", "/admin-preview/business-os"], ["admin-news", "/admin-preview/news-operations"],
];
const sixthRoutes = [["signup", "/signup"], ["admin-preview", "/admin-preview"]];
const seventhRoutes = [
  ["locale-home", "/ko"],
  ["community-detail", "/ko/community/ads-no-inquiries"], ["community-ask", "/ko/community/ask"],
  ["help", "/ko/help"], ["help-detail", "/ko/help/getting-started"],
  ["news-blog", "/ko/news/blog"],
  ["organizations", "/ko/organizations"], ["organization-detail", "/ko/organizations/bizaito-community"],
  ["qna", "/ko/qna"], ["qna-ask", "/ko/qna/ask"], ["qna-detail", "/ko/qna/google-login-error"],
  ["ai-sales", "/ai-sales"], ["business", "/business"], ["business-network", "/business/network"],
  ["business-web3", "/business/web3"], ["business-nft", "/business/web3/nft"],
  ["center-preview", "/center-preview"], ["center-admin", "/center-preview/admin"],
  ["center-financial", "/center-preview/financial"], ["center-admin-financial", "/center-preview/admin/financial"],
  ["center-representative", "/center-preview/representative"],
  ["customer-maker", "/customer-maker"], ["data", "/data"], ["data-detail", "/data/company-profile-schema-sample"],
  ["join", "/join/ORG-DEMO0001"], ["legal", "/legal"], ["market-maker", "/market-maker"],
  ["physical-ai", "/physical-ai"], ["pricing", "/pricing"], ["search", "/search"],
];
const seventhFailureRoutes = [["business-nft", "/business/web3/nft"], ["legal", "/legal"]];
const eighthFixRoutes = [
  ["business-nft", "/business/web3/nft"], ["legal", "/legal"],
  ["community-detail", "/ko/community/ads-no-inquiries"], ["qna-detail", "/ko/qna/google-login-error"],
  ["news-blog", "/ko/news/blog"],
];
const eighthExtraRoutes = [
  ["admin-login", "/admin-login-preview"],
  ["admin-blog-distribution", "/admin-preview/blog-distribution"],
  ["admin-campaigns", "/admin-preview/campaigns"],
  ["admin-centers", "/admin-preview/centers"],
  ["admin-content-distribution", "/admin-preview/content-distribution"],
  ["admin-due-diligence", "/admin-preview/due-diligence"],
  ["admin-editorial-integrity", "/admin-preview/editorial-integrity"],
  ["admin-external-traffic", "/admin-preview/external-traffic"],
  ["admin-global-content", "/admin-preview/global-content"],
  ["admin-global-distribution", "/admin-preview/global-distribution"],
  ["admin-growth-analytics", "/admin-preview/growth-analytics"],
  ["admin-growth-benchmarks", "/admin-preview/growth-benchmarks"],
  ["admin-growth-funnels", "/admin-preview/growth-funnels"],
  ["admin-marketplace-revenue", "/admin-preview/marketplace-revenue"],
];
const ninthFixRoutes = [
  ["admin-centers", "/admin-preview/centers"],
  ["admin-growth-funnels", "/admin-preview/growth-funnels"],
  ["admin-growth-analytics", "/admin-preview/growth-analytics"],
  ["admin-growth-benchmarks", "/admin-preview/growth-benchmarks"],
];
const ninthExtraRoutes = [
  ["admin-news-genesis", "/admin-preview/news-genesis"],
  ["admin-reporter-ai-writing", "/admin-preview/reporter-ai-writing"],
  ["admin-reporter-rewards", "/admin-preview/reporter-rewards"],
  ["admin-revenue-calculator", "/admin-preview/revenue-calculator"],
  ["admin-tracking-audience", "/admin-preview/tracking-audience"],
  ["admin-unified-workspace", "/admin-preview/unified-workspace"],
];
const feC2Routes = [
  ["center-members", "/center-preview/admin/members"],
  ["center-consultants", "/center-preview/admin/instructors"],
];
const feC4Routes = [["center-settings", "/center-preview/admin/settings"]];
const feC3Routes = [["center-sales", "/center-preview/admin/sales"], ["center-financial", "/center-preview/admin/financial"], ["center-settlements", "/center-preview/admin/settlements"]];
const feA3Routes = [["admin-news", "/admin-preview/news-moderation"]];
const ffC0Routes = [["header", "/news"]];
const ffC1Routes = [["gateway", "/"], ["tools", "/tools"], ["customer-maker", "/customer-maker"], ["organizations", "/ko/organizations"], ["market-maker", "/market-maker"], ["opportunity-maker", "/opportunity-maker"]];
const routes = ffC1Mode ? ffC1Routes : ffC0Mode ? ffC0Routes : feA3Mode ? feA3Routes : feC3Mode ? feC3Routes : feC4Mode ? feC4Routes : feC2Mode ? feC2Routes : ninthExtraMode ? ninthExtraRoutes : ninthFixMode ? ninthFixRoutes : eighthExtraMode ? eighthExtraRoutes : eighthFixMode ? eighthFixRoutes : seventhFailuresMode ? seventhFailureRoutes : seventhMode ? seventhRoutes : sixthMode ? sixthRoutes : fifthMode ? fifthRoutes : fourthRoutes;
const allViewports = [
  ["1440", 1440, 900], ["1024", 1024, 900], ["768", 768, 900],
  ["430", 430, 844], ["390", 390, 844], ["375", 375, 812],
  ["360", 360, 800], ["320", 320, 700],
];
const viewports = seventhFailuresMode ? allViewports.filter(([name]) => name === "320") : !feA3Mode && !feC2Mode && !feC3Mode && !feC4Mode && (ninthExtraMode || ninthFixMode || eighthExtraMode || eighthFixMode || seventhMode || sixthMode || fifthMode) ? allViewports.filter(([name]) => ["1440", "768", "390", "320"].includes(name)) : allViewports;

const results = [];
try {
  const target = await endpoint();
  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.ready();
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  for (const [viewportName, width, height] of viewports) {
    await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
    for (const [routeName, route] of routes) {
      cdp.takeEvents();
      await cdp.send("Page.navigate", { url: `http://localhost:3000${route}` });
      await sleep(700);
      const evaluation = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        expression: `(() => {
          const root = document.documentElement;
          const visible = element => {
            if (element.closest('details:not([open])')) return false;
            for (let current=element; current; current=current.parentElement) {
              const style=getComputedStyle(current);
              if (style.display==="none" || style.visibility==="hidden") return false;
            }
            const rect=element.getBoundingClientRect();
            return rect.width>0 && rect.height>0;
          };
          const isIntentionallyClipped = element => {
            if (element.closest('[aria-hidden="true"]')) return true;
            if (element.closest('details:not([open])')) return true;
            const translatedAside=element.closest("aside");
            if(translatedAside){const asideRect=translatedAside.getBoundingClientRect();const asideStyle=getComputedStyle(translatedAside);if(asideStyle.position==="fixed"&&(asideStyle.transform!=="none"||asideStyle.translate!=="none")&&asideRect.right<=0.5)return true;}
            for (let parent=element.parentElement; parent && parent!==document.body; parent=parent.parentElement) {
              if (["auto","scroll","hidden","clip"].includes(getComputedStyle(parent).overflowX)) return true;
            }
            return false;
          };
          const overflowElements = [...document.querySelectorAll("body *")].filter(visible).filter(element=>!isIntentionallyClipped(element)).map(element => {
            const rect=element.getBoundingClientRect();
            return {tag:element.tagName.toLowerCase(), text:(element.getAttribute("aria-label")||element.textContent||"").trim().replace(/\\s+/g," ").slice(0,80), left:Math.round(rect.left*10)/10, right:Math.round(rect.right*10)/10, width:Math.round(rect.width*10)/10, className:String(element.className||"").slice(0,120)};
          }).filter(item => item.left < -0.5 || item.right > root.clientWidth + 0.5).slice(0,30);
          const smallTargets=[...document.querySelectorAll("a,button,input,select,textarea,[role=button],[role=tab]")].filter(visible).map(element=>{const hitTarget=(element instanceof HTMLInputElement&&["checkbox","radio"].includes(element.type)&&element.closest("label"))||element;const rect=hitTarget.getBoundingClientRect();return {text:(element.getAttribute("aria-label")||hitTarget.textContent||"").trim().replace(/\\s+/g," ").slice(0,60),width:Math.round(rect.width),height:Math.round(rect.height)}}).filter(item=>item.width<44||item.height<44).slice(0,30);
          const widthDiagnostics=[...document.querySelectorAll("body *")].filter(visible).map(element=>{const rect=element.getBoundingClientRect();const style=getComputedStyle(element);return {tag:element.tagName.toLowerCase(),text:(element.getAttribute("aria-label")||element.textContent||"").trim().replace(/\\s+/g," ").slice(0,80),left:Math.round(rect.left),right:Math.round(rect.right),width:Math.round(rect.width),scrollWidth:element.scrollWidth,minWidth:style.minWidth,whiteSpace:style.whiteSpace,wordBreak:style.wordBreak,overflowWrap:style.overflowWrap,className:String(element.className||"").slice(0,120)}}).filter(item=>item.scrollWidth>root.clientWidth||item.right>root.clientWidth+0.5).sort((a,b)=>Math.max(b.scrollWidth,b.right)-Math.max(a.scrollWidth,a.right)).slice(0,20);
          return {finalPath:location.pathname+location.search,title:document.title,innerWidth,innerHeight,clientWidth:root.clientWidth,scrollWidth:root.scrollWidth,horizontalOverflow:root.scrollWidth>root.clientWidth,overflowElements,widthDiagnostics,smallTargets,h1:[...document.querySelectorAll("h1")].map(x=>x.textContent.trim()),h2:[...document.querySelectorAll("h2")].map(x=>x.textContent.trim()).slice(0,12),buttonCount:[...document.querySelectorAll("button")].filter(visible).length,linkCount:[...document.querySelectorAll("a")].filter(visible).length,cardCount:[...document.querySelectorAll("article")].filter(visible).length,images:[...document.images].filter(visible).map(x=>({alt:x.alt,width:Math.round(x.getBoundingClientRect().width),height:Math.round(x.getBoundingClientRect().height)}))};
        })()`,
      });
      const metrics = evaluation.result.value;
      await cdp.send("Runtime.evaluate", { expression: "document.activeElement?.blur()" });
      await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
      const focusEvaluation = await cdp.send("Runtime.evaluate", {
        returnByValue: true,
        expression: `(() => { const element=document.activeElement; const rect=element?.getBoundingClientRect(); return element && element!==document.body ? { tag:element.tagName.toLowerCase(), label:element.getAttribute("aria-label")||element.textContent?.trim()||"", width:Math.round(rect.width), height:Math.round(rect.height) } : null; })()`,
      });
      const keyboardFocus = focusEvaluation.result.value;
      const consoleErrors = cdp.takeEvents().filter(event =>
        event.method === "Runtime.exceptionThrown" ||
        (event.method === "Runtime.consoleAPICalled" && event.params?.type === "error") ||
        (event.method === "Log.entryAdded" && event.params?.entry?.level === "error")
      ).map(event => event.method);
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false, fromSurface: true });
      fs.writeFileSync(path.join(outputDir, `${routeName}-${viewportName}.png`), Buffer.from(shot.data, "base64"));
      results.push({ route, viewport: viewportName, requested: { width, height }, ...metrics, keyboardFocus, consoleErrors });
    }
  }
  fs.writeFileSync(path.join(outputDir, "render-audit.json"), JSON.stringify(results, null, 2));
  cdp.close();
} finally {
  chrome.kill();
}

const failures = results.filter(result => result.horizontalOverflow || result.overflowElements.length || result.smallTargets.length || !result.keyboardFocus || result.keyboardFocus.width < 44 || result.keyboardFocus.height < 44 || result.consoleErrors.length);
console.log(JSON.stringify({ outputDir, audited: results.length, failures, smallTargetCounts: results.map(result => ({ route: result.route, viewport: result.viewport, count: result.smallTargets.length })) }, null, 2));
if (failures.length) process.exitCode = 1;
