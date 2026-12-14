import mongoose,{Schema}from"mongoose";
const schema=new Schema({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true},
 legalName:{type:String,required:true,trim:true,minlength:2,maxlength:180},
 entityType:{type:String,enum:["individual","sole_proprietorship","partnership","llp","private_limited","public_limited","nonprofit","trust","other"],required:true},
 jurisdiction:{type:String,required:true,trim:true,uppercase:true,minlength:2,maxlength:12},
 countryCode:{type:String,required:true,trim:true,uppercase:true,match:/^[A-Z]{2}$/},
 registrationNumberLast4:{type:String,default:null,match:/^[A-Za-z0-9]{4}$/},
 registrationVaultRef:{type:String,default:null,trim:true,maxlength:240},
 fiscalYearStartMonth:{type:Number,required:true,min:1,max:12},
 status:{type:String,enum:["draft","active","archived"],default:"draft"},
 workflowRevision:{type:Number,default:0,min:0},
 notes:{type:String,default:"",trim:true,maxlength:1000},
 createdBy:{type:Schema.Types.ObjectId,ref:"Account",required:true},
 updatedBy:{type:Schema.Types.ObjectId,ref:"Account",required:true}
},{timestamps:true});
schema.index({organizationId:1,status:1,legalName:1});
schema.index({organizationId:1,jurisdiction:1,legalName:1});
export const TaxEntity=mongoose.models.TaxEntity||mongoose.model("TaxEntity",schema);
