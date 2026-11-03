
const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
    const token = req.cookies.adminToken;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Please login first."
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.adminId = decoded.adminId;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
}

module.exports = authMiddleware;
