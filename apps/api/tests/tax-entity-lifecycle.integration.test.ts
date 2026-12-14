import{afterAll,beforeAll,beforeEach,describe,expect,it}from"vitest";
import mongoose from"mongoose";
import request from"supertest";
import{app}from"../src/app.js";
import{issueAccessToken,createRefreshToken,hashRefreshToken}from"../src/security/tokens.js";
import{Account}from"../src/models/Account.js";
import{Organization}from"../src/models/Organization.js";
import{Membership}from"../src/models/Membership.js";
import{Session}from"../src/models/Session.js";
import{TaxEntity}from"../src/models/TaxEntity.js";
import{FilingObligation}from"../src/models/FilingObligation.js";
import{AuditEvent}from"../src/models/AuditEvent.js";

const configuredUri=process.env.MONGODB_URI;
const mongoUri=configuredUri?.replace(/\/[^/?]+(?=\?|$)/,"/taxpilot_entity_lifecycle_test");
const integration=mongoUri?describe:describe.skip;

integration("tax entity archive and filing obligation concurrency",()=>{
 let organizationId:string,accountId:string,accessToken:string;
 const auth=()=>({Authorization:"Bearer "+accessToken});
 beforeAll(async()=>{await mongoose.connect(mongoUri!);});
 beforeEach(async()=>{
  await mongoose.connection.dropDatabase();
  await Promise.all(mongoose.modelNames().map(name=>mongoose.model(name).createIndexes()));
  const account=await Account.create({email:"operator@example.test",displayName:"Tax Operator",passwordHash:"synthetic-hash",passwordSalt:"synthetic-salt"});
  accountId=String(account._id);
  const organization=await Organization.create({name:"Tax Workspace",slug:"tax-workspace",createdBy:account._id});
  organizationId=String(organization._id);
  await Membership.create({organizationId:organization._id,accountId:account._id,role:"owner",status:"active"});
  const refresh=createRefreshToken();
  const session=await Session.create({accountId:account._id,refreshTokenHash:hashRefreshToken(refresh),expiresAt:new Date(Date.now()+60*60_000),revokedAt:null});
  accessToken=issueAccessToken(accountId,String(session._id));
 });
 afterAll(async()=>{await mongoose.disconnect();});

 async function createEntity(){
  const entity=await TaxEntity.create({organizationId,legalName:"Example Manufacturing",entityType:"private_limited",jurisdiction:"IN-GST",countryCode:"IN",fiscalYearStartMonth:4,status:"active",createdBy:accountId,updatedBy:accountId});
  return String(entity._id);
 }
 const obligationBody=(taxEntityId:string)=>({taxEntityId,title:"Quarterly GST return",obligationType:"gst_vat",jurisdiction:"IN-GST",periodStart:"2026-04-01T00:00:00.000Z",periodEnd:"2026-06-30T23:59:59.000Z",dueDate:"2026-07-20T23:59:59.000Z"});

 it("prevents archival while an obligation is open and leaves audit unchanged",async()=>{
  const entityId=await createEntity();
  const created=await request(app).post(`/api/v1/organizations/${organizationId}/filing-obligations`).set(auth()).send(obligationBody(entityId));
  expect(created.status).toBe(201);
  const archive=await request(app).patch(`/api/v1/organizations/${organizationId}/tax-entities/${entityId}`).set(auth()).send({status:"archived"});
  expect(archive.status).toBe(409);
  expect(archive.body.error.code).toBe("ENTITY_HAS_OPEN_OBLIGATIONS");
  expect((await TaxEntity.findById(entityId))?.status).toBe("active");
  expect(await AuditEvent.countDocuments({organizationId,action:"tax_entity.updated"})).toBe(0);
 });

 it("allows archival after every obligation is submitted or waived",async()=>{
  const entityId=await createEntity();
  const created=await request(app).post(`/api/v1/organizations/${organizationId}/filing-obligations`).set(auth()).send(obligationBody(entityId));
  expect(created.status).toBe(201);
  const submitted=await request(app).patch(`/api/v1/organizations/${organizationId}/filing-obligations/${created.body.obligation.id}`).set(auth()).send({status:"in_progress"});
  expect(submitted.status).toBe(200);
  const ready=await request(app).patch(`/api/v1/organizations/${organizationId}/filing-obligations/${created.body.obligation.id}`).set(auth()).send({status:"ready"});
  expect(ready.status).toBe(200);
  const closed=await request(app).patch(`/api/v1/organizations/${organizationId}/filing-obligations/${created.body.obligation.id}`).set(auth()).send({status:"submitted"});
  expect(closed.status).toBe(200);
  const archive=await request(app).patch(`/api/v1/organizations/${organizationId}/tax-entities/${entityId}`).set(auth()).send({status:"archived"});
  expect(archive.status).toBe(200);
  expect(archive.body.entity.status).toBe("archived");
  expect(await AuditEvent.countDocuments({organizationId,action:"tax_entity.updated",targetId:entityId})).toBe(1);
 });

 it("rejects new obligations for an archived entity without writing an audit event",async()=>{
  const entityId=await createEntity();
  const archive=await request(app).patch(`/api/v1/organizations/${organizationId}/tax-entities/${entityId}`).set(auth()).send({status:"archived"});
  expect(archive.status).toBe(200);
  const create=await request(app).post(`/api/v1/organizations/${organizationId}/filing-obligations`).set(auth()).send(obligationBody(entityId));
  expect(create.status).toBe(409);
  expect(create.body.error.code).toBe("TAX_ENTITY_ARCHIVED");
  expect(await FilingObligation.countDocuments({organizationId,taxEntityId:entityId})).toBe(0);
  expect(await AuditEvent.countDocuments({organizationId,action:"filing_obligation.created"})).toBe(0);
 });

 it("serializes a filing creation racing with entity archival",async()=>{
  const entityId=await createEntity();
  const create=()=>request(app).post(`/api/v1/organizations/${organizationId}/filing-obligations`).set(auth()).send(obligationBody(entityId));
  const archive=()=>request(app).patch(`/api/v1/organizations/${organizationId}/tax-entities/${entityId}`).set(auth()).send({status:"archived"});
  const [created,archived]=await Promise.all([create(),archive()]);
  expect([[created.status,archived.status],[archived.status,created.status]].some(pair=>pair.includes(201)&&pair.includes(409)||pair.includes(200)&&pair.includes(409))).toBe(true);
  const entity=await TaxEntity.findById(entityId);
  const obligations=await FilingObligation.countDocuments({organizationId,taxEntityId:entityId});
  if(entity?.status==="archived")expect(obligations).toBe(0);
  else expect(obligations).toBe(1);
  expect(await AuditEvent.countDocuments({organizationId,action:"filing_obligation.created"})).toBe(obligations);
  expect(await AuditEvent.countDocuments({organizationId,action:"tax_entity.updated",targetId:entityId})).toBe(entity?.status==="archived"?1:0);
 });
});
