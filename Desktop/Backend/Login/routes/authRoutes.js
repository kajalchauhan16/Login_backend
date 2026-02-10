const express = require("express");
const router = express.Router();
const { signup ,login ,verifyOtp , forgetPassword, deleteUser} = require("../controllers/authControllers");


// const { getProfile, profilePosts, followUser, getProfilePosts ,getFollowers, getFollowings} = require("../controllers/profileControllers");


router.post("/signup", signup);
router.post("/login", login);
router.post("/verifyOtp", verifyOtp);
router.post("/forgetPassword", forgetPassword);

router.delete("/delete/:id", deleteUser);


module.exports = router;
