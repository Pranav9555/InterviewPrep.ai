import jwt from "jsonwebtoken";

const gentoken = (userId) => {
  try {
   const token =  jwt.sign({userId},process.env.JWT_SECRET,{expiresIn : '7d'});

   return token;

  }
  catch(error) {
    console.log("error",error);
  }
}

export default gentoken;