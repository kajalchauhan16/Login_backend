const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const errorHandler = require("../../utils/Helper/errorHandler");
const { default: mongoose } = require("mongoose");
const Post = require("../models/Post");
const Follower = require("../models/Follower");
const Message = require("../models/Message");

exports.getProfile = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId);

const countFollowers = await Follower.countDocuments({ following: userId });
const countfollowing = await Follower.countDocuments({ follower: userId });

let page  = Number(req.query.p) || 1;
page = page <1 ?1:page;


let limit = Number(req.query.l) || 10;
limit = limit < 1 ? 1 : limit;


    const Postcount = await Post.countDocuments({ user_id: userId });
        const pageCount = Math.ceil(Postcount/limit);


            const posts = await Post.find({user_id: userId})
      .sort({ createdAt: -1 })
    .skip((page-1) * limit)
    .limit(limit)


    const data = await User.aggregate([
    
      { $match: { _id: userId } },

      {
        $lookup: {
          from: "posts",
          localField: "_id",
          foreignField: "user_id",
          as: "posts",
        },
         
      },


      // {
      //   $lookup: {
      //     from: "followers",
      //     localField: "_id",
      //     foreignField: "following",
      //     as: "followers",
      //   },
      // },

      // {
      //   $lookup: {
      //     from: "followers",
      //     localField: "_id",
      //     foreignField: "follower",
      //     as: "following",
      //   },
      // },

      // {
      //   $addFields: {
      //     relatedUsers: {
      //       followers: "$followers",
      //       following: "$following",
      //     },
      //   },
      // },

      // {
      //   $project: {
      //     followers: 0,
      //     following: 0,
      //   },
      // },
   
    ]);

   
    if (!data.length) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.json({
       success: true, 
        totalFollower : countFollowers,
       totalFollowing: countfollowing,
      totalPost: Postcount ,
      page,
      pageCount,
     
      data: data[0] });
  } catch (error) {
    return errorHandler(res, error);
  }
};

exports.profilePosts = async (req, res) => {

  try {

    const { caption_msg, post_url,like,comments} = req.body;
      const userId = req.user._id;
const count = await Post.countDocuments({ user_id: userId });
    
      if (!post_url) {
      return res.status(400).json({
        error: "Post URL is required",
      });
    }


    const post = await Post.create({
      user_id: userId,
      caption_msg:caption_msg?.trim(),
      post_url,
      like,
      comments,
 
    });

  

    return res.status(201).json(
      {
        success:true,
         totalPost: count ,
        data: post,

      });
  } catch (error) {
    return errorHandler(res, error);
  }
};

exports.getProfilePosts = async(req,res) => {
try {
    const userId = req.user._id;

let page  = Number(req.query.p) || 1;
page = page <1 ?1:page;


let limit = Number(req.query.l) || 10;
limit = limit < 10 ? 10 : limit;


const Postcount = await Post.countDocuments({ user_id: userId });
     const pageCount = Math.ceil(Postcount/limit);
  
  

    const posts = await Post.find({user_id: userId})
      .sort({ createdAt: -1 })
    .skip((page-1) * limit)
    .limit(limit)

    // console.log(posts)
      return res.status(201).json(
      {
        success:true,
         totalPost: Postcount ,
      page,
      pageCount,
        data: posts,

      });

} catch (error) {
  return errorHandler(res, error);
}
};


exports.followUser = async (req, res) => {
  try {
    const followerId = req.user._id;
    const followingId = req.body.followingId;

const countFollowers = await Follower.countDocuments({ following: followerId });
const countfollowing = await Follower.countDocuments({ follower: followingId });

   console.log(countFollowers)
   console.log(countfollowing)


    if (!followingId) {
      return res.status(400).json({ message: "Target userId missing" });
    }

    if (followerId.equals(followingId)) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }

    const already = await Follower.findOne({
      follower: followerId,
      following: followingId,
    });

    if (already) {
      return res.status(400).json({ 
           totalFollower:countFollowers,
       totalFollowing:countfollowing,
        message: "Already following" });
    }

    await Follower.create({
      follower: followerId,
      following: followingId,
    });

    return res.status(200).json({
      success:true,
       totalFollower:countFollowers,
       totalFollowing:countfollowing,
       message: "Followed successfully" });
      
  } catch (error) {
    return errorHandler(res, error);
  }
};

exports.getFollowers = async(req,res) => {
try {
 const userId = req.user._id;

let page  = Number(req.query.p) || 1;
page = page <1 ?1:page;

let limit = Number(req.query.l) || 10;
limit = limit < 10 ? 10 : limit;


  const countFollowers = await Follower.countDocuments({following: userId });
    const pageCount = Math.ceil(countFollowers/limit);


const followers = await Follower.find({following: userId})
.sort({ createdAt: -1 })
    .skip((page-1) * limit)
    .limit(limit)

 return res.status(200).json({
      success:true,
       totalFollower:countFollowers   ,
            page,
      pageCount,
        data: followers,
      });
      

} catch (error) {
   return errorHandler(res, error);
  }
}

exports.getFollowings = async(req,res) => {
try {
 const userId = req.user._id;

let page  = Number(req.query.p) || 1;
page = page <1 ?1:page;

let limit = Number(req.query.l) || 10;
limit = limit < 10 ? 10 : limit;

  const countFollowings = await Follower.countDocuments({follower: userId });
    const pageCount = Math.ceil(countFollowings/limit);


const followings = await Follower.find({follower: userId})
.sort({ createdAt: -1 })
    .skip((page-1) * limit)
    .limit(limit)

 return res.status(200).json({
      success:true,
       totalFollower:countFollowings   ,
            page,
      pageCount,
        data: followings,
      });
      

} catch (error) {
   return errorHandler(res, error);
  }
}

exports.messageHandler = async (req, res) => {
  try {
    const { text, roomId, sender } = req.body;

    if (!text || !roomId || !sender) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const message = await Message.create({
      roomId,
      message: text,
      sender
    });

    const io = req.app.get("io");

    io.to(roomId).emit("receive-message", {
      message: message.message,
      username: message.sender,
      time: message.createdAt
    });

    return res.status(201).json(message);
  } catch (error) {
    return errorHandler(res, error);
  }
};

// exports.getChatUsers = async (req, res) => {
//   const users = await User.find({ _id: { $ne: req.user.id } })
//     .select("_id username");

//   res.json(users);
// };

// exports.createChat = async (req, res) => {
//   const { receiverId } = req.body;

//   let chat = await Chat.findOne({
//     members: { $all: [req.user.id, receiverId] }
//   });

//   if (!chat) {
//     chat = await Chat.create({
//       members: [req.user.id, receiverId]
//     });
//   }

//   res.json(chat);
// };

// exports.getMyChats = async (req, res) => {
//   const chats = await Chat.find({
//     members: req.user.id
//   })
//   .populate("members", "username")
//   .sort({ updatedAt: -1 });

//   res.json(chats);
// };


// exports.getMessages = async (req, res) => {
//   const messages = await Message.find({
//     chatId: req.params.chatId
//   })
//   .populate("sender", "username");

//   res.json(messages);
// };










