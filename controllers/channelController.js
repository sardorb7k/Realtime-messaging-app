const { Channel } = require("../models");

exports.createChannel = async (req, res) => {
  try {
    const { channelName } = req.body;
    const ownerId = req.session.user.id;

    const channel = await Channel.create({
      channelName,
      ownerId,
    });

    res.json({ success: true, channel });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.joinChannel = async (req, res) => {
  try {
    const { channelId } = req.body;

    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(400).json({ success: false, error: "Invalid channel" });
    }

    res.json({ success: true, message: "Joined channel" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getAllChannels = async (req, res) => {
  try {
    const channels = await Channel.findAll({
      where: { status: "active" },
      include: [{ model: User, as: "owner", attributes: ["username"] }],
    });

    res.json({ success: true, channels });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
