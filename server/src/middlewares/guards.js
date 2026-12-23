const { getById } = require("../services/furniture");

module.exports = {
  isAuth: () => (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Please log in" });
    }
    next();
  },
  isOwner: () => async (req, res, next) => {
    try {
      const item = await getById(req.params.id);
      if (!item) {
        return res.status(403).json({ message: "Not found" });
      }
      const isOwner = req.user._id == item._ownerId;
      if (!isOwner) {
        return res.status(403).json({ message: "You cannot modify this record" });
      }
    } catch (err) {
      console.error(err);
      return res.status(400).json({ message: "Request error" });
    }
    next();
  },
};
