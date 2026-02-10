const jwt = require("jsonwebtoken");

module.exports = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
// console.log("sockettoken>>>",token)
    if (!token) {
      return next(new Error("Authentication error"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
console.log("decoded>>>>>>>",decoded)
    socket.user = decoded; 
    next();
  } catch (err) {
   next(new Error("Invalid token"));

  }
};

// io.use((socket, next) => {
//   try {
//     const token = socket.handshake.auth.token;
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     socket.user = decoded;
//     next();
//   } catch {
//     next(new Error("Authentication error"));
//   }
// });

