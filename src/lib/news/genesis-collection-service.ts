import { NEWS_GENESIS, type GenesisCollectionRecord } from "./genesis.ts";
export type CollectionMode = "DRY_RUN"|"LIVE";
export type SafeSource = Readonly<{ id:string; name:string; status:"ACTIVE"; termsAllowed:true; adapter:"fixture"|"approved" }>;
export type GenesisRunResult = Readonly<{ mode:CollectionMode; isDryRun:boolean; status:"DRY_RUN_COMPLETE"|"GENESIS_SOURCE_NOT_READY"|"TOO_EARLY"|"ALREADY_COMPLETED"; genesisId:string; firstSourceId:string|null; firstRawItemId:string|null; firstStoryClusterId:string|null; firstCategory:string|null; firstEntityId:string|null; externalFetch:boolean }>;
export const fixtureSource:SafeSource={id:"fixture-genesis-source",name:"Local Fixture Source",status:"ACTIVE",termsAllowed:true,adapter:"fixture"};
export function runGenesisCollection(input:Readonly<{ mode:CollectionMode; now:Date; record:GenesisCollectionRecord; source?:SafeSource }>):GenesisRunResult {
  if(input.now < new Date(NEWS_GENESIS.scheduledAt)) return {mode:input.mode,isDryRun:input.mode==="DRY_RUN",status:"TOO_EARLY",genesisId:input.record.genesisId,firstSourceId:null,firstRawItemId:null,firstStoryClusterId:null,firstCategory:null,firstEntityId:null,externalFetch:false};
  if(input.record.status==="COMPLETED") return {mode:input.mode,isDryRun:input.mode==="DRY_RUN",status:"ALREADY_COMPLETED",genesisId:input.record.genesisId,firstSourceId:null,firstRawItemId:null,firstStoryClusterId:null,firstCategory:null,firstEntityId:null,externalFetch:false};
  if(input.mode==="LIVE" && (!input.source || input.source.status!=="ACTIVE" || !input.source.termsAllowed)) return {mode:"LIVE",isDryRun:false,status:"GENESIS_SOURCE_NOT_READY",genesisId:input.record.genesisId,firstSourceId:null,firstRawItemId:null,firstStoryClusterId:null,firstCategory:null,firstEntityId:null,externalFetch:false};
  if(input.mode==="DRY_RUN") return {mode:"DRY_RUN",isDryRun:true,status:"DRY_RUN_COMPLETE",genesisId:`${input.record.genesisId}:dry-run`,firstSourceId:"fixture-source",firstRawItemId:"fixture-item",firstStoryClusterId:"fixture-cluster",firstCategory:"PHYSICAL_AI",firstEntityId:null,externalFetch:false};
  return {mode:"LIVE",isDryRun:false,status:"GENESIS_SOURCE_NOT_READY",genesisId:input.record.genesisId,firstSourceId:null,firstRawItemId:null,firstStoryClusterId:null,firstCategory:null,firstEntityId:null,externalFetch:false};
}
