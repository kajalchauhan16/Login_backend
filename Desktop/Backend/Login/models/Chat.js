const chatSchema = new mongoose.Schema(
  {
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }],
    lastMessage: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Chat", chatSchema);
