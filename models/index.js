const sequelize = require("../config/database");
const User = require("./User");
const Group = require("./Group");
const Channel = require("./Channel");
const Room = require("./Room");
const Subscription = require("./Subscription");
const Message = require("./Message");

// Associations
Group.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

Channel.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

Room.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

Subscription.belongsTo(User, { foreignKey: "userId" });
Subscription.belongsTo(Group, { foreignKey: "groupId" });

Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });

module.exports = {
  sequelize,
  User,
  Group,
  Channel,
  Room,
  Subscription,
  Message,
};
