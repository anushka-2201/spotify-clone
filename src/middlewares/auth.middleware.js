const jwt = require("jsonwebtoken");

// Lets the request through only if it carries a valid login cookie
function authUser(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorised" });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({ message: "Unauthorised" });
    }
}

module.exports = { authUser };
