require('dotenv').config()
const jwt = require('jsonwebtoken')
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1]; // Bearer token
  if (!token) return res.status(401).json({ error: "Invalid token format" });

  jwt.verify(token, process.env.SECRET_KEY, (err, decoded) => {
    if (err){
      console.log(err)
      return res.status(401).json({ error: "Unauthorized" });
      
  } 
    console.log(decoded)
    req.user = decoded;
    next();
  });
}
module.exports= authMiddleware