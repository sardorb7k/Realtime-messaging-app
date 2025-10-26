const express = require("express");
const router = express.Router();
const subGroupController = require("../controllers/subGroupController");
const { requireAuth } = require("../middleware/auth");

router.post("/", requireAuth, subGroupController.createSubGroup);
router.post("/join", requireAuth, subGroupController.joinSubGroup);
router.get("/", requireAuth, subGroupController.getAllSubGroups);

module.exports = router;
