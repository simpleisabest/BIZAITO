import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const parsed=Object.fromEntries(readFileSync(new URL("../.env",import.meta.url),"utf8").split(/\r?\n/).flatMap(line=>{const match=line.match(/^([A-Z0-9_]+)=(.*)$/);return match?[[match[1],match[2]]]:[]}));
const url=parsed.NEXT_PUBLIC_SUPABASE_URL;
const anonKey=parsed.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const serviceKey=parsed.SUPABASE_SERVICE_ROLE_KEY;
assert.ok(url?.includes("gzmaxvukpgxkarenrdjy"),"Clean TEST URL required");
assert.ok(anonKey&&serviceKey,"Clean TEST keys required");
const anon=createClient(url,anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
const service=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
const base=()=>({event_id_value:randomUUID(),event_name_value:"signup_started",session_id_value:randomUUID(),anonymous_id_value:randomUUID(),occurred_at_value:new Date().toISOString(),route_path_value:"/__test__/data-engine-p1",locale_value:"ko",entity_type_value:null,entity_id_value:null,metadata_value:{provider:"email"},attribution_class_value:null,source_value:null,medium_value:null,campaign_value:null,content_value:null});
const code=(error)=>String(error?.message??"");
const reject=async(args,expected)=>{const {error}=await anon.rpc("ingest_data_event",args);assert.ok(error,`expected ${expected}`);assert.match(code(error),expected);};
const out={target:"PASS",normal:"FAIL",idempotency:"FAIL",phone:"FAIL",email:"FAIL",auth:"FAIL",cookie:"FAIL",query:"FAIL",payload:"FAIL",unknownEvent:"FAIL",analyticsFalse:"FAIL",attributionFalse:"FAIL",directInsert:"FAIL",rawRead:"FAIL",rawUpdate:"FAIL",rawDelete:"FAIL",identityLink:"FAIL",existingPii:"FAIL"};

const normal=base();
const one=await anon.rpc("ingest_data_event",normal);assert.ifError(one.error);assert.ok(one.data);out.normal="PASS";
const two=await anon.rpc("ingest_data_event",normal);const three=await anon.rpc("ingest_data_event",normal);assert.ifError(two.error);assert.ifError(three.error);assert.equal(one.data,two.data);assert.equal(two.data,three.data);out.idempotency="PASS";
await reject({...base(),metadata_value:{provider:"010-1234-5678"}},/SENSITIVE_VALUE_DETECTED/);out.phone="PASS";
await reject({...base(),metadata_value:{provider:"test@example.com"}},/(PII_DETECTED|SENSITIVE_VALUE_DETECTED)/);out.email="PASS";
await reject({...base(),metadata_value:{provider:"Bearer example-value"}},/SENSITIVE_VALUE_DETECTED/);out.auth="PASS";
await reject({...base(),metadata_value:{provider:"Cookie: session=value"}},/SENSITIVE_VALUE_DETECTED/);out.cookie="PASS";
await reject({...base(),route_path_value:"/?email=test@example.com&token=value"},/INVALID_ROUTE/);out.query="PASS";
await reject({...base(),metadata_value:{provider:"x".repeat(4097)}},/PAYLOAD_TOO_LARGE/);out.payload="PASS";
await reject({...base(),event_name_value:"unknown_event"},/EVENT_NOT_ALLOWED/);out.unknownEvent="PASS";
await reject({...base(),event_name_value:"cta_clicked",metadata_value:{cta_id:"test",cta_position:"test"}},/CONSENT_NOT_WIRED/);out.analyticsFalse="PASS";
await reject({...base(),attribution_class_value:"MARKETING",source_value:"naver",medium_value:"organic",campaign_value:"september_launch",content_value:"article_001"},/ATTRIBUTION_CONSENT_NOT_WIRED/);out.attributionFalse="PASS";

const direct=await anon.from("data_events").insert({event_id:randomUUID(),event_name:"signup_started",session_id:randomUUID(),anonymous_id:randomUUID(),actor_type:"ANONYMOUS",authority_class:"BROWSER",occurred_at:new Date().toISOString(),metadata:{}});assert.ok(direct.error);out.directInsert="PASS";
const raw=await anon.from("data_events").select("id").limit(1);assert.ok(raw.error||raw.data?.length===0);out.rawRead="PASS";
const patch=await anon.from("data_events").update({route_path:"/"}).eq("id",randomUUID());assert.ok(patch.error);out.rawUpdate="PASS";
const remove=await anon.from("data_events").delete().eq("id",randomUUID());assert.ok(remove.error);out.rawDelete="PASS";
const links=await service.from("data_identity_links").select("id",{count:"exact",head:true});assert.ifError(links.error);assert.equal(links.count,0);out.identityLink="PASS";
const data=await service.from("data_events").select("metadata,route_path");assert.ifError(data.error);const pii=/(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?82[- .]?)?0?1[016789][- .]?[0-9]{3,4}[- .]?[0-9]{4}|\bBearer\s+|\bCookie\s*:|\b(?:access|refresh)[_ -]?token\b|\beyJ[A-Za-z0-9_-]{10,})/i;assert.equal(data.data?.some(row=>pii.test(JSON.stringify(row))),false);out.existingPii="PASS";
console.log(JSON.stringify(out));
