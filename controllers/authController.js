const jwt = require("jsonwebtoken");
const { User } = require("../models");

exports.showLogin = (req, res) => {
  res.render("login", {
    error: null,
    layout: "layouts/no-layout",
    title: "Login",
  });
};

exports.showRegister = (req, res) => {
  res.render("register", {
    error: null,
    layout: "layouts/no-layout",
    title: "Register",
  });
};

exports.register = async (req, res) => {
  try {
    const { username, password, email } = req.body;

    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.render("register", {
        error: "Username already exists",
        layout: "layouts/no-layout",
        title: "Register",
      });
    }

    const user = await User.create({ username, password, email });

    req.session.user = {
      id: user.id,
      username: user.username,
    };

    res.redirect("/dashboard");
  } catch (error) {
    res.render("register", {
      error: "Registration failed",
      layout: "layouts/no-layout",
      title: "Register",
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username } });

    if (!user || !(await user.validatePassword(password))) {
      return res.render("login", {
        error: "Invalid credentials",
        layout: "layouts/no-layout",
        title: "Login",
      });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "24h" }
    );

    req.session.user = {
      id: user.id,
      username: user.username,
      token: token,
    };

    res.redirect("/dashboard");
  } catch (error) {
    res.render("login", {
      error: "Login failed",
      layout: "layouts/no-layout",
      title: "Login",
    });
  }
};

exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect("/");
};

exports.dashboard = async (req, res) => {
  if (!req.session.user) {
    return res.redirect("/auth/login");
  }

  const { Group, Channel, Room } = require("../models");

  const groups = await Group.findAll({ where: { status: "active" } });
  const channels = await Channel.findAll({ where: { status: "active" } });
  const rooms = await Room.findAll({ where: { status: "active" } });

  res.render("dashboard", {
    user: req.session.user,
    groups,
    channels,
    rooms,
    layout: "layouts/layout",
    title: "Dashboard",
  });
};
