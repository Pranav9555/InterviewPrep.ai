import jwt from "jsonwebtoken";

const isAuth = async (req,res,next) => {
  try {
    const token = req.cookies.token;

    if(!token) {
      return res.status(400).json({success:false,message : "Token not Found"});
    }
    const verifyToken = await jwt.verify(token,process.env.JWT_SECRET);
    if(!verifyToken) {
      return res.status(400).json({success:false,message : "User Token is not valid"});
    }
    req.userId = verifyToken.userId;

    next();
  }
  catch(error) {
    return res.status(500).json({success:false,message : `isAuth error ${error}`});
  }

}

export default isAuth;