const { Room } = require("../models");

exports.createSecretRoom = async (req, res) => {
  try {
    const { roomName, secretKey } = req.body;
    const ownerId = req.session.user.id;

    const room = await Room.create({
      roomName,
      ownerId,
      secretKey,
    });

    res.json({ success: true, room });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.joinSecretRoom = async (req, res) => {
  try {
    const { roomId, secretKey } = req.body;

    const room = await Room.findByPk(roomId);
    if (!room) {
      return res.status(400).json({ success: false, error: "Invalid room" });
    }

    if (room.secretKey !== secretKey) {
      return res
        .status(403)
        .json({ success: false, error: "Invalid secret key" });
    }

    res.json({ success: true, message: "Joined secret room" });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.findAll({
      where: { status: "active" },
      include: [{ model: User, as: "owner", attributes: ["username"] }],
      attributes: { exclude: ["secretKey"] },
    });

    res.json({ success: true, rooms });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};
