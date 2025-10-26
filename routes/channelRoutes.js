const express = require("express");
const router = express.Router();
const channelController = require("../controllers/channelController");
const { requireAuth } = require("../middleware/auth");

router.post("/", requireAuth, channelController.createChannel);
router.post("/join", requireAuth, channelController.joinChannel);
router.get("/", requireAuth, channelController.getAllChannels);

module.exports = router;
