import{Router}from"express";import{z}from"zod";import mongoose from"mongoose";import{requireAuth}from"../middleware/auth.js";import{requireTenant,allowRoles}from"../middleware/tenant.js";import{TaxEntity}from"../models/TaxEntity.js";import{AuditEvent}from"../models/AuditEvent.js";import{FilingObligation}from"../models/FilingObligation.js";
const router=Router();router.use(requireAuth);
const entityType=z.enum(["individual","sole_proprietorship","partnership","llp","private_limited","public_limited","nonprofit","trust","other"]);
const create=z.object({legalName:z.string().trim().min(2).max(180),entityType,jurisdiction:z.string().trim().toUpperCase().min(2).max(12),countryCode:z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),registrationNumberLast4:z.string().trim().regex(/^[A-Za-z0-9]{4}$/).optional().nullable(),registrationVaultRef:z.string().trim().min(8).max(240).optional().nullable(),fiscalYearStartMonth:z.number().int().min(1).max(12),notes:z.string().trim().max(1000).optional()});
const patch=create.partial().extend({status:z.enum(["draft","active","archived"]).optional()});
const view=(e:any)=>({id:String(e._id),legalName:e.legalName,entityType:e.entityType,jurisdiction:e.jurisdiction,countryCode:e.countryCode,registrationNumberLast4:e.registrationNumberLast4??null,hasSecureRegistrationReference:Boolean(e.registrationVaultRef),fiscalYearStartMonth:e.fiscalYearStartMonth,status:e.status,notes:e.notes,createdAt:e.createdAt,updatedAt:e.updatedAt});
router.get("/organizations/:organizationId/tax-entities",requireTenant,allowRoles("owner","admin","tax_manager","analyst","viewer"),async(req,res,next)=>{try{const page=Math.max(1,Math.min(10000,Number(req.query.page)||1)),limit=Math.max(1,Math.min(100,Number(req.query.limit)||25));const filter:any={organizationId:req.tenant!.organizationId};if(["draft","active","archived"].includes(String(req.query.status)))filter.status=String(req.query.status);if(req.query.q)filter.legalName={$regex:String(req.query.q).slice(0,80).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),$options:"i"};if(req.query.jurisdiction)filter.jurisdiction=String(req.query.jurisdiction).toUpperCase();const [docs,total]=await Promise.all([TaxEntity.find(filter).sort({legalName:1,_id:1}).skip((page-1)*limit).limit(limit).lean(),TaxEntity.countDocuments(filter)]);res.json({items:docs.map(view),total,page,limit,pages:Math.ceil(total/limit)});}catch(e){next(e);}});
router.post("/organizations/:organizationId/tax-entities",requireTenant,allowRoles("owner","admin","tax_manager"),async(req,res,next)=>{try{const input=create.parse(req.body);const doc=await TaxEntity.create({...input,organizationId:req.tenant!.organizationId,createdBy:req.auth!.accountId,updatedBy:req.auth!.accountId});await AuditEvent.create({organizationId:req.tenant!.organizationId,actorAccountId:req.auth!.accountId,action:"tax_entity.created",targetType:"tax_entity",targetId:String(doc._id),metadata:{entityType:doc.entityType,jurisdiction:doc.jurisdiction,status:doc.status}});res.status(201).json({entity:view(doc)});}catch(e){next(e);}});
router.get("/organizations/:organizationId/tax-entities/:entityId",requireTenant,allowRoles("owner","admin","tax_manager","analyst","viewer"),async(req,res,next)=>{try{if(!mongoose.isValidObjectId(req.params.entityId))return res.status(400).json({error:{code:"INVALID_ENTITY",message:"Invalid tax entity identifier"}});const doc=await TaxEntity.findOne({_id:req.params.entityId,organizationId:req.tenant!.organizationId}).lean();if(!doc)return res.status(404).json({error:{code:"ENTITY_NOT_FOUND",message:"Tax entity not found"}});res.json({entity:view(doc)});}catch(e){next(e);}});
router.patch("/organizations/:organizationId/tax-entities/:entityId",requireTenant,allowRoles("owner","admin","tax_manager"),async(req,res,next)=>{let session:mongoose.ClientSession|undefined;try{
 if(!mongoose.isValidObjectId(req.params.entityId))return res.status(400).json({error:{code:"INVALID_ENTITY",message:"Invalid tax entity identifier"}});
 const input=patch.parse(req.body);
 if(Object.keys(input).length===0)return res.status(422).json({error:{code:"EMPTY_UPDATE",message:"Provide at least one field to update"}});
 session=await mongoose.startSession();
 let outcome:"updated"|"not_found"|"open_obligations"|"concurrent_change"="not_found",updated:any=null;
 await session.withTransaction(async()=>{
  const current=await TaxEntity.findOne({_id:req.params.entityId,organizationId:req.tenant!.organizationId}).session(session!);
  if(!current){outcome="not_found";return;}
  if(input.status==="archived"&&current.status!=="archived"){
   const openCount=await FilingObligation.countDocuments({organizationId:req.tenant!.organizationId,taxEntityId:current._id,status:{$nin:["submitted","waived"]}}).session(session!);
   if(openCount>0){outcome="open_obligations";return;}
  }
  const revision=current.workflowRevision??0;
  const revisionGuard=revision===0?{$or:[{workflowRevision:0},{workflowRevision:{$exists:false}}]}:{workflowRevision:revision};
  updated=await TaxEntity.findOneAndUpdate({_id:current._id,organizationId:req.tenant!.organizationId,...revisionGuard},{$set:{...input,updatedBy:req.auth!.accountId},$inc:{workflowRevision:1}},{new:true,runValidators:true,session:session!});
  if(!updated){outcome="concurrent_change";return;}
  await AuditEvent.create([{organizationId:req.tenant!.organizationId,actorAccountId:req.auth!.accountId,action:"tax_entity.updated",targetType:"tax_entity",targetId:String(updated._id),metadata:{changedFields:Object.keys(input),status:updated.status}}],{session:session!});
  outcome="updated";
 });
 if(outcome==="not_found")return res.status(404).json({error:{code:"ENTITY_NOT_FOUND",message:"Tax entity not found"}});
 if(outcome==="open_obligations")return res.status(409).json({error:{code:"ENTITY_HAS_OPEN_OBLIGATIONS",message:"Resolve or waive all open filing obligations before archiving this tax entity"}});
 if(outcome==="concurrent_change")return res.status(409).json({error:{code:"ENTITY_CHANGED_CONCURRENTLY",message:"The tax entity changed while this update was being processed. Reload it and retry."}});
 res.json({entity:view(updated)});
 }catch(e){next(e);}finally{await session?.endSession();}});
export default router;
