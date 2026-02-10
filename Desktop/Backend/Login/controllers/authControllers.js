const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const errorHandler = require("../../utils/Helper/errorHandler");
// const { default: mongoose } = require("mongoose");
// const Post = require("../models/Post");
// const Follower = require("../models/Follower");

exports.signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

  if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // const findemail = await User.findOne({ email });
    // const findusername = await User.findOne({ username });


        const userExist = await User.findOne({
      $or: [{ email }, { username }],
    });


    if (userExist) {
      return res.status(400).json({ error: "User already exists" });
    }
    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({ username, email, 
      password: hashPassword });
      
   return res.status(201).json({
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    return errorHandler(res, error);
  }
};

exports.login = async (req, res) => {
  try {
    console.log('-----body----', req)
    const { username, email, password } = req.body;

    if ((!email && !username) || !password) {
      return res
        .status(400)
        .json({ error: "Email/Username and password required" });
    }

    const user = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (!user) return res.status(400).json("User Not Found");
    // password check
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json("Invalid password");

    // otp
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = Date.now() + 5 * 60 * 1000;

    await User.updateOne({ _id: user._id }, { otp, otpExpiresAt });

    // user.otp = otp;
    // user.otpExpiresAt = Date.now() + 5 * 60 * 1000;
    // await user.save();

    console.log("OTP:", otp);
    
    const token = jwt.sign({ 
    id: user._id,       
    username: user.username
  }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    
    console.log("token>>>>",token)

    return res.status(200).json({
      // token,
      otp,
      user: {
        _id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('-----error', error)
    // return errorHandler(res, error);
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const user = await User.findOne({
      email,
      otp,
      otpExpiresAt: { $gt: Date.now() },
    });

    if (!user)
      return res.status(404).json({ message: "Invalid or expired OTP" });

    // if (user.otp !== otp) {
    //   return res.status(400).json({ message: "Invalid OTP" });
    // }

    // ,{ userId: user._id }
 const token = jwt.sign({ 
    id: user._id,       
    username: user.username
  }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
console.log("userid>>>>>",user._id)

    return res.status(200).json({
      message: "OTP Verified  ",
      token,
        user: {
        _id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    return errorHandler(res, error);
  }
};

exports.forgetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

   
    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        error: "Email, OTP and new password are required",
      });
    }

   
    const user = await User.findOne({
      email,
      otp,
      otpExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        error: "Invalid or expired OTP",
      });
    }
   
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await User.updateOne(
      { _id: user._id },
      {
        password: hashedPassword,
        $unset: { otp: "", otpExpiresAt: "" },
      }
    );

    return res.status(200).json({
      message: "Password reset successfully",
    });
  } catch (error) {
    return errorHandler(res, error);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    return errorHandler(res, error);
  }
};

// exports.addMessage = async(req,res) => {
// try {

//   const {MsgIp} = req.body; 
//   const message = await addMessage({db},MsgIp)

//   if(!message) throw new Error('Message creation failed');

//   io.to(message.roomId).emit('chat message' , message);
//   res.status(201).send(message);

// } catch (error) {
//    return errorHandler(res, error);
// }
// };

