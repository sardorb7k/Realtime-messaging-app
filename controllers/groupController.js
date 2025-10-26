const { Group, User, Role, Subscription } = require("../models");

exports.createPublicGroup = async (req, res) => {
  try {
    const { groupName } = req.body;
    const ownerId = req.session.user.id;

    const group = await Group.create({
      groupName,
      ownerId,
      type: "public",
    });

    res.json({ success: true, group });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.createRoleGroup = async (req, res) => {
  try {
    const { groupName, roleId } = req.body;
    const ownerId = req.session.user.id;

    const group = await Group.create({
      groupName,
      ownerId,
      type: "role",
      roleId,
    });

    res.json({ success: true, group });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.joinPublicGroup = async (req, res) => {
  try {
    const { groupId } = req.body;
    const userId = req.session.user.id;

    const group = await Group.findByPk(groupId);
    if (!group || group.type !== "public") {
      return res.status(400).json({ success: false, error: "Invalid group" });
    }

    res.json({ success: true, message: "Joined public group" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.joinRoleGroup = async (req, res) => {
  try {
    const { groupId } = req.body;
    const userId = req.session.user.id;

    const group = await Group.findByPk(groupId);
    if (!group || group.type !== "role") {
      return res.status(400).json({ success: false, error: "Invalid group" });
    }

    const user = await User.findByPk(userId, {
      include: [{ model: Role }],
    });

    const hasRole = user.Roles.some((role) => role.id === group.roleId);
    if (!hasRole) {
      return res
        .status(403)
        .json({ success: false, error: "You do not have the required role" });
    }

    res.json({ success: true, message: "Joined role-specific group" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getAllGroups = async (req, res) => {
  try {
    const groups = await Group.findAll({
      where: { status: "active" },
      include: [{ model: User, as: "owner", attributes: ["username"] }],
    });

    res.json({ success: true, groups });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
