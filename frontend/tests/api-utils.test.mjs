import test from "node:test";
import assert from "node:assert/strict";
import {makeApiUrl, buildHeaders, parseApiError} from "../src/api-utils.js";

test("makeApiUrl joins base and path without duplicate slashes", ()=>{
  assert.equal(makeApiUrl("http://localhost:8000/api/v1/", "/courses"), "http://localhost:8000/api/v1/courses");
  assert.equal(makeApiUrl("http://localhost:8000/api/v1", "courses"), "http://localhost:8000/api/v1/courses");
});

test("buildHeaders adds bearer token and preserves custom headers", ()=>{
  const h=buildHeaders("abc", {"X-Test":"1"});
  assert.equal(h.Authorization, "Bearer abc");
  assert.equal(h["Content-Type"], "application/json");
  assert.equal(h["X-Test"], "1");
});

test("buildHeaders works without authentication", ()=>{
  const h=buildHeaders();
  assert.equal(h.Authorization, undefined);
});

test("parseApiError reads FastAPI detail", async ()=>{
  const response={ok:false,status:404,json:async()=>({detail:"Course not found"})};
  assert.equal(await parseApiError(response),"Course not found");
});

test("parseApiError falls back to status when body is not JSON", async ()=>{
  const response={ok:false,status:500,json:async()=>{throw new Error("bad json")}};
  assert.equal(await parseApiError(response),"Request failed (500)");
});

test("parseApiError returns null for success", async ()=>{
  assert.equal(await parseApiError({ok:true,status:200}),null);
});

test("parseApiError turns FastAPI validation arrays into readable text", async ()=>{
  const response={ok:false,status:422,json:async()=>({detail:[{msg:"Value error, Password must contain at least one letter and one number"},{msg:"value is not a valid email address"}]})};
  assert.equal(await parseApiError(response),"Password must contain at least one letter and one number. value is not a valid email address");
});
