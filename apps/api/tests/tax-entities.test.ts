import{describe,it,expect}from"vitest";import request from"supertest";import{app}from"../src/app.js";
const org="507f1f77bcf86cd799439011";
describe("tax entity registry access boundaries",()=>{
 it("requires authentication to list organization tax entities",async()=>{const r=await request(app).get("/api/v1/organizations/"+org+"/tax-entities");expect(r.status).toBe(401);});
 it("requires authentication before creating tax entity profiles",async()=>{const r=await request(app).post("/api/v1/organizations/"+org+"/tax-entities").send({legalName:"Example Trading",entityType:"private_limited",jurisdiction:"IN-GST",countryCode:"IN",fiscalYearStartMonth:4});expect(r.status).toBe(401);});
 it("requires authentication before changing a tax entity",async()=>{const r=await request(app).patch("/api/v1/organizations/"+org+"/tax-entities/507f1f77bcf86cd799439012").send({status:"active"});expect(r.status).toBe(401);});
 it("does not advertise tax calculations or filing submission",async()=>{const r=await request(app).get("/api/v1/platform");expect(r.body.capabilities).toContain("tax-entity-registry");expect(r.body.capabilities).not.toContain("tax-calculation");expect(r.body.capabilities).not.toContain("filing-submission");});
});
