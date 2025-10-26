const jwt = require("jsonwebtoken");
const { Message, User, Group, Channel, Room } = require("../models");

const clients = new Map(); // userId -> WebSocket

module.exports = (wss) => {
  wss.on("connection", (ws, req) => {
    let userId = null;

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data);

        // Authentication
        if (message.type === "auth") {
          const decoded = jwt.verify(
            message.token,
            process.env.JWT_SECRET || "secret"
          );
          userId = decoded.id;
          clients.set(userId, ws);
          ws.send(JSON.stringify({ type: "auth", success: true, userId }));
          return;
        }

        if (!userId) {
          ws.send(
            JSON.stringify({ type: "error", message: "Not authenticated" })
          );
          return;
        }

        // Send message
        if (message.type === "message") {
          const { roomId, roomType, text } = message;

          // Validate permissions
          let canWrite = false;

          if (roomType === "group") {
            const group = await Group.findByPk(roomId);
            canWrite = group && group.status === "active";
          } else if (roomType === "channel") {
            const channel = await Channel.findByPk(roomId);
            canWrite = channel && channel.ownerId === userId;
          } else if (roomType === "room") {
            const room = await Room.findByPk(roomId);
            canWrite = room && room.status === "active";
          }

          if (!canWrite) {
            ws.send(
              JSON.stringify({ type: "error", message: "No write permission" })
            );
            return;
          }

          // Save message
          const newMessage = await Message.create({
            roomId,
            roomType,
            senderId: userId,
            message: text,
          });

          // Get sender info
          const sender = await User.findByPk(userId);

          // Broadcast to all clients
          const broadcastMessage = {
            type: "message",
            id: newMessage.id,
            roomId,
            roomType,
            sender: {
              id: sender.id,
              username: sender.username,
            },
            text: newMessage.message,
            timestamp: newMessage.timestamp,
          };

          clients.forEach((client) => {
            if (client.readyState === 1) {
              // WebSocket.OPEN
              client.send(JSON.stringify(broadcastMessage));
            }
          });
        }

        // Get message history
        if (message.type === "getHistory") {
          const { roomId, roomType } = message;

          const messages = await Message.findAll({
            where: { roomId, roomType },
            include: [
              { model: User, as: "sender", attributes: ["id", "username"] },
            ],
            order: [["timestamp", "ASC"]],
          });

          ws.send(
            JSON.stringify({
              type: "history",
              roomId,
              roomType,
              messages: messages.map((msg) => ({
                id: msg.id,
                sender: {
                  id: msg.sender.id,
                  username: msg.sender.username,
                },
                text: msg.message,
                timestamp: msg.timestamp,
              })),
            })
          );
        }
      } catch (error) {
        ws.send(JSON.stringify({ type: "error", message: error.message }));
      }
    });

    ws.on("close", () => {
      if (userId) {
        clients.delete(userId);
      }
    });
  });
};
