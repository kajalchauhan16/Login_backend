const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware")


const { getProfile, profilePosts, followUser, getProfilePosts ,getFollowers, getFollowings,messageHandler
 } = require("../controllers/profileControllers");


router.get("/getProfile/:userId",auth, getProfile); 
router.post("/Posts",  auth,profilePosts,);
router.get("/getPosts/:userId",auth, getProfilePosts); 
router.post("/follower", auth, followUser)
router.get("/getfollowers/:userId", auth, getFollowers)
router.get("/getfollowings/:userId", auth, getFollowings)
router.get("/message", auth, messageHandler);
// router.get("/getChatUsers", auth, getChatUsers);
// router.post("/chat", auth, createChat);
// router.get("/chat", auth, getMyChats);
// router.get("/message/:chatId", auth, getMessages);


module.exports = router;