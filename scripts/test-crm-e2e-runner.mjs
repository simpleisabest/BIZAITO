import assert from "node:assert/strict";

export function normalizeSupabaseResponse(response={}) {
  const data=response.data;
  const error=response.error ?? null;
  const isArray=Array.isArray(data);
  const isNull=data == null;
  const rowCount=isArray ? data.length : isNull ? 0 : 1;
  const classification=error ? "EXPLICIT_ERROR" : isArray ? (rowCount ? "SUCCESS_ARRAY" : "EMPTY_ARRAY") : isNull ? "SUCCESS_NULL" : "SUCCESS_SINGLE";
  return {ok:!error,classification,rowCount,hasData:!isNull,isArray,isNull,errorCode:error?.code ?? null,status:error?.status ?? null};
}
export function expectRows(response, expectedCount) {
  const normalized=normalizeSupabaseResponse(response);
  assert.equal(normalized.ok,true);
  assert.equal(normalized.rowCount,expectedCount);
  return normalized;
}
export function expectDeniedOrInvisible(response) {
  const normalized=normalizeSupabaseResponse(response);
  assert.ok(!normalized.ok || normalized.rowCount===0);
  return normalized;
}

for (const [response,count] of [[{data:null},0],[{data:undefined},0],[{data:[]},0],[{data:[{}]},1],[{data:{}},1]]) expectRows(response,count);
assert.equal(normalizeSupabaseResponse({error:{code:"42501"}}).classification,"EXPLICIT_ERROR");
expectDeniedOrInvisible({data:null});
expectDeniedOrInvisible({data:[]});
expectDeniedOrInvisible({error:{code:"42501"}});
console.log(JSON.stringify({null:"PASS",undefined:"PASS",emptyArray:"PASS",array:"PASS",single:"PASS",explicitError:"PASS",denial:"PASS"}));
