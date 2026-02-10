const mongoose = require("mongoose");

const connectDB =  async() => {
 
 
    const conne = await mongoose.connect(process.env.MONGODB_URI)
    .then((result) => {
        console.log("MongoDB connected")
    }).catch((err) => {
        console.log(`Database connection error ${err}`)
    })

}   



module.exports = connectDB;