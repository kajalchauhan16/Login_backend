const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema(
{
   user_id:{type:mongoose.Schema.Types.ObjectId,  ref:"User", required:true },
   caption_msg:{type:String , required:true},
    post_url:{ type:String, required:true },
    like:[{
       liked_by:{type:mongoose.Schema.Types.ObjectId,  ref:"User",required:true },
    }],
    comments:[{
     commented_by:{type:mongoose.Schema.Types.ObjectId,  ref:"User", required:true },
     comment_msg:{type:String , required:true},
   }] 
})



module.exports = mongoose.model("Post" , PostSchema);