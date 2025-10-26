const { Group, Subscription, User } = require("../models");

exports.createSubGroup = async (req, res) => {
  try {
    const { groupName } = req.body;
    const ownerId = req.session.user.id;

    const group = await Group.create({
      groupName,
      ownerId,
      type: "subscription",
    });

    res.json({ success: true, group });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.joinSubGroup = async (req, res) => {
  try {
    const { groupId } = req.body;
    const userId = req.session.user.id;

    const group = await Group.findByPk(groupId);
    if (!group || group.type !== "subscription") {
      return res.status(400).json({ success: false, error: "Invalid group" });
    }

    // Check if already subscribed
    const existing = await Subscription.findOne({ where: { userId, groupId } });
    if (existing) return res.json({ success: true, message: "Already joined" });

    await Subscription.create({ userId, groupId });
    res.json({ success: true, message: "Joined subscription group" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getAllSubGroups = async (req, res) => {
  try {
    const groups = await Group.findAll({
      where: { type: "subscription" },
      include: [{ model: User, as: "owner", attributes: ["username"] }],
    });

    res.json({ success: true, groups });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
exports.subscribe = async (req, res) => {
  try {
    const { groupId } = req.body;
    const userId = req.session.user.id;

    const subscription = await Subscription.create({ userId, groupId });

    res.json({ success: true, subscription });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
