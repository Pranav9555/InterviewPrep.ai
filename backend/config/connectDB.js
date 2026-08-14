import mongoose from "mongoose";

const ConnectDB = async (req,res) => {
 try {

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Mongodb successFully connected");
 }
 catch(error) {
 console.log("Database connection Failed",error);
 }


}

export default ConnectDB;