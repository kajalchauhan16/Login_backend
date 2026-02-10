const express = require("express");
const http = require("http");
const path = require("path");
const jwt = require("jsonwebtoken");
const indexRoutes = require("./routes/index")
const { Server } = require("socket.io");
require("dotenv").config();
const bodyParser = require('body-parser')
const Message = require("./models/Message")

const socketAuth = require("./middleware/socketAuth");

const connectDB = require("./config/db")


const app = express();
app.use(bodyParser.json())
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});
app.use("/api", indexRoutes);



connectDB();
// app.use(require("./utils/Helper/errorHandler"));

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const users = {}; 
io.use(socketAuth);


io.on("connection", (socket) => {
  console.log("User connected:", socket.id, socket.user.username);

  // JOIN ROOM
  socket.on("join-room", async ({ roomId }) => {
    socket.join(roomId);

    const history = await Message.find({ roomId }).sort({ createdAt: 1 });

    socket.emit("chat-history", history);

    io.to(roomId).emit("user-joined", {
      message: `${socket.user.username} joined the room`
    });
  });

//  send msg
  socket.on("send-message", async ({ roomId, message }) => {
    try {
      console.log("SEND MESSAGE:", roomId, message);

      const sender = socket.user.username;

      const saved = await Message.create({
        roomId,
        sender,
        message
      });

      io.to(roomId).emit("receive-message", {
        sender,
        message,
        time: saved.createdAt
      });

    } catch (err) {
      console.error("Message error:", err.message);
    }
  });


    socket.on("cursor-move", ({ roomId, x, y }) => {
    if (!roomId) return;

    socket.to(roomId).emit("cursor-update", {
      x,
      y,
      username: socket.user.username,
      socketId: socket.id
    });
  });

 
  socket.on("disconnect", () => {
    socket.broadcast.emit("cursor-remove", {
      socketId: socket.id
    });
  });




//   socket.on("disconnect", () => {
//     console.log("User disconnected:", socket.id);
//   });
});





server.listen(8000, () => {
  console.log("Server running on port 8000");
});
