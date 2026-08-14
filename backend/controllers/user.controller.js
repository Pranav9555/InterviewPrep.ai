import User from "../models/user.model.js";

export const getCurrentUser = async (req,res) => {
  try {

    const userId = req.userId;
    const user = await User.findById(userId);

    if(!user) {
      return res.status(400).json({success:false,message : "User not found"});
    }

    return res.status(200).json({success:true,user});


  }
  catch(error) {
    return res.status(500).json({success:false,message : `error while getting current user ${error.message}`})
  }
}