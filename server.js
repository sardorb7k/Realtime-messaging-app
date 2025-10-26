const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const { sequelize } = require("./models");
const websocketHandler = require("./websocket/websocketHandler");
const expressLayouts = require("express-ejs-layouts");

// Routes
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const channelRoutes = require("./routes/channelRoutes");
const roomRoutes = require("./routes/roomRoutes");
const { title } = require("process");

require("dotenv").config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);

// Set EJS as template engine
app.set("view engine", "ejs");

// Use layouts
app.use(expressLayouts);

// Optional: set default layout file
app.set("layout", "layouts/layout");

// Static files
app.use(express.static(path.join(__dirname, "public")));

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Routes
app.use("/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/channels", channelRoutes);
app.use("/api/rooms", roomRoutes);

// Home route
app.get("/", (req, res) => {
  res.render("index", { user: req.session.user || null, title: "Home" });
});

// Dashboard route
app.get("/dashboard", async (req, res) => {
  if (!req.session.user) {
    return res.redirect("/auth/login");
  }

  const { Group, Channel, Room, User } = require("./models");

  const groups = await Group.findAll({
    where: { status: "active" },
    include: [{ model: User, as: "owner", attributes: ["username"] }],
  });
  const channels = await Channel.findAll({
    where: { status: "active" },
    include: [{ model: User, as: "owner", attributes: ["username"] }],
  });
  const rooms = await Room.findAll({
    where: { status: "active" },
    include: [{ model: User, as: "owner", attributes: ["username"] }],
    attributes: { exclude: ["secretKey"] },
  });

  res.render("dashboard", {
    user: req.session.user,
    groups,
    channels,
    rooms,
    title: "Dashboard",
  });
});

// Chat room route
app.get("/chat/:type/:id", async (req, res) => {
  if (!req.session.user) {
    return res.redirect("/auth/login");
  }

  const { type, id } = req.params;
  const { Group, Channel, Room } = require("./models");

  let room = null;
  let name = "";
  if (type === "group") {
    room = await Group.findByPk(id);
    name = room ? room.groupName : "";
  } else if (type === "channel") {
    room = await Channel.findByPk(id);
    name = room ? room.channelName : "";
  } else if (type === "room") {
    room = await Room.findByPk(id);
    name = room ? room.roomName : "";
  }

  if (!room) {
    return res.redirect("/dashboard");
  }

  res.render("chat", {
    user: req.session.user,
    room,
    roomType: type,
    roomId: id,
    layout: "layouts/no-layout",
    title: `${type[0].toUpperCase()}${type.slice(1)} - ${name}`,
  });
});

// WebSocket handling
websocketHandler(wss);

// Database sync and server start
const PORT = process.env.PORT || 3000;

sequelize
  .sync({ alter: true })
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`WebSocket server is ready`);
    });
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

module.exports = { app, server, wss };
