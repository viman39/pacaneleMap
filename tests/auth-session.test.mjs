import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import ts from "typescript";
const source=(await readFile(new URL("../src/auth/session.ts",import.meta.url),"utf8")).replace("import.meta.env.VITE_API_URL",JSON.stringify("http://fixture"));
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}}).outputText;
let version=0;
const fresh=()=>import("data:text/javascript;base64,"+Buffer.from(compiled+"\n// instance "+(++version)).toString("base64"));
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
test("forgot password sends only email with credentials",async t=>{
 const session=await fresh();
 t.mock.method(globalThis,"fetch",async(url,init)=>{
   assert.equal(url,"http://fixture/auth/forgot-password");
   assert.equal(init.credentials,"include");assert.deepEqual(JSON.parse(init.body),{email:"admin@example.com"});
   return json({nextStep:"RESET_PASSWORD"});
 });
 assert.equal((await session.forgotPassword("admin@example.com")).nextStep,"RESET_PASSWORD");
});
test("reset password clears an authenticated session after success",async t=>{
 const session=await fresh();
 t.mock.method(globalThis,"fetch",async(url,init)=>{
  if(url.endsWith("/me"))return json({user:{id:"test-admin"}});
  if(url.endsWith("/login"))return json({accessToken:"synthetic-access",expiresIn:900,tokenType:"Bearer"});
  assert.equal(url,"http://fixture/auth/reset-password");
  assert.deepEqual(JSON.parse(init.body),{email:"admin@example.com",code:"123456",password:"new-password",confirmPassword:"new-password"});
  return json({nextStep:"LOGIN"});
 });
 await session.login("admin@example.com","old-password");
 assert.equal(session.getSession().status,"authenticated");
 await session.resetPassword("admin@example.com","123456","new-password","new-password");
 assert.equal(session.getSession().status,"anonymous");assert.equal(session.getAccessToken(),undefined);
});
test("reset failure exposes a typed code and preserves the existing session",async t=>{
 const session=await fresh();
 t.mock.method(globalThis,"fetch",async url=>{
  if(url.endsWith("/me"))return json({user:{id:"test-admin"}});
  if(url.endsWith("/login"))return json({accessToken:"synthetic-access",expiresIn:900,tokenType:"Bearer"});
  return json({error:{code:"RESET_CODE_EXPIRED",message:"Expired"}},400);
 });
 await session.login("admin@example.com","old-password");
 await assert.rejects(session.resetPassword("admin@example.com","bad-code","new-password","new-password"),e=>e.code==="RESET_CODE_EXPIRED");
 assert.equal(session.getAccessToken(),"synthetic-access");
});
test("concurrent refreshes share one request",async t=>{
 const session=await fresh();
 let calls=0;
 t.mock.method(globalThis,"fetch",async url=>{
  if(url.endsWith("/me"))return json({user:{id:"test-admin"}});
  calls++;return json({accessToken:"synthetic-access",expiresIn:900,tokenType:"Bearer"});
 });
 const results=await Promise.all([session.refreshSession(),session.refreshSession()]);
 assert.deepEqual(results,[true,true]);assert.equal(calls,1);
});
test("failed reset after a pending refresh does not leave session loading",async t=>{
 const session=await fresh();
 t.mock.method(globalThis,"fetch",async url=>{
  if(url.endsWith("/refresh"))return json({error:{code:"UNAUTHENTICATED_ERROR"}},401);
  return json({error:{code:"INVALID_RESET_CODE",message:"Invalid"}},400);
 });
 const refresh=session.refreshSession();
 await assert.rejects(session.resetPassword("admin@example.com","bad-code","new-password","new-password"));
 await refresh;assert.equal(session.getSession().status,"anonymous");
});
