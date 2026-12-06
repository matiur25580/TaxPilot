import{describe,it,expect}from"vitest";import request from"supertest";import{app}from"../src/app.js";
const org="507f1f77bcf86cd799439011";
describe("filing obligations calendar access boundaries",()=>{
 it("requires authentication to list obligations",async()=>{const r=await request(app).get("/api/v1/organizations/"+org+"/filing-obligations");expect(r.status).toBe(401);});
 it("requires authentication before creating obligations",async()=>{const r=await request(app).post("/api/v1/organizations/"+org+"/filing-obligations").send({taxEntityId:"507f1f77bcf86cd799439012",title:"Quarterly GST return",obligationType:"gst_vat",jurisdiction:"IN-GST",periodStart:"2026-04-01T00:00:00.000Z",periodEnd:"2026-06-30T23:59:59.000Z",dueDate:"2026-07-20T23:59:59.000Z"});expect(r.status).toBe(401);});
 it("requires authentication before changing obligation status",async()=>{const r=await request(app).patch("/api/v1/organizations/"+org+"/filing-obligations/507f1f77bcf86cd799439013").send({status:"submitted"});expect(r.status).toBe(401);});
 it("advertises a manual filing calendar without claiming tax filing",async()=>{const r=await request(app).get("/api/v1/platform");expect(r.body.capabilities).toContain("filing-obligation-calendar");expect(r.body.capabilities).not.toContain("filing-submission");});
});
