const express = require("express");
const router = express.Router();
const roomController = require("../controllers/roomController");
const { requireAuth } = require("../middleware/auth");

router.post("/secret", requireAuth, roomController.createSecretRoom);
router.post("/secret/join", requireAuth, roomController.joinSecretRoom);
router.get("/", requireAuth, roomController.getAllRooms);

module.exports = router;
