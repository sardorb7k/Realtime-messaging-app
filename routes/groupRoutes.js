const express = require("express");
const router = express.Router();
const groupController = require("../controllers/groupController");
const subGroupController = require("../controllers/subGroupController");
const { requireAuth } = require("../middleware/auth");

// Public groups
router.post("/public", requireAuth, groupController.createPublicGroup);
router.post("/public/join", requireAuth, groupController.joinPublicGroup);

// Subscription groups
router.post("/subscription", requireAuth, subGroupController.createSubGroup);
router.post("/subscription/join", requireAuth, subGroupController.joinSubGroup);

// Role-based groups (optional, you can remove if not used)
router.post("/role", requireAuth, groupController.createRoleGroup);
router.post("/role/join", requireAuth, groupController.joinRoleGroup);

// Other
router.post("/subscribe", requireAuth, subGroupController.subscribe);
router.get("/", requireAuth, groupController.getAllGroups);

module.exports = router;
