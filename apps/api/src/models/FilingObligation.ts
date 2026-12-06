import mongoose,{Schema}from"mongoose";
const schema=new Schema({
 organizationId:{type:Schema.Types.ObjectId,ref:"Organization",required:true},
 taxEntityId:{type:Schema.Types.ObjectId,ref:"TaxEntity",required:true},
 title:{type:String,required:true,trim:true,minlength:3,maxlength:180},
 obligationType:{type:String,enum:["income_tax","gst_vat","withholding","payroll","corporate_tax","annual_return","other"],required:true},
 jurisdiction:{type:String,required:true,trim:true,uppercase:true,maxlength:12},
 periodStart:{type:Date,required:true},
 periodEnd:{type:Date,required:true},
 dueDate:{type:Date,required:true,index:true},
 status:{type:String,enum:["planned","in_progress","ready","submitted","waived"],default:"planned"},
 assignedTo:{type:Schema.Types.ObjectId,ref:"Account",default:null},
 referenceNote:{type:String,default:"",trim:true,maxlength:1000},
 createdBy:{type:Schema.Types.ObjectId,ref:"Account",required:true},
 updatedBy:{type:Schema.Types.ObjectId,ref:"Account",required:true}
},{timestamps:true});
schema.index({organizationId:1,dueDate:1,status:1});
schema.index({organizationId:1,taxEntityId:1,periodStart:1,periodEnd:1});
export const FilingObligation=mongoose.models.FilingObligation||mongoose.model("FilingObligation",schema);
