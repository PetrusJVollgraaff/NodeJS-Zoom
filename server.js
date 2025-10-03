const express = require("express");
const app = express();
const http = require("http");
const server = http.createServer(app);
const io = require("socket.io")(server);
const PORT = process.env.PORT || 3001;
const { v4: uuidv4 } = require("uuid");
const { ExpressPeerServer } = require("peer");
const peerServer = ExpressPeerServer(server, {
  debug: true,
});

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use("/peerjs", peerServer);

app.get("/", (req, res) => {
  //res.render("room");
  res.redirect(`/${uuidv4()}`);
});

app.get("/:room", (req, res) => {
  res.render("room", { roomId: req.params.room });
});

io.on("connection", (socket) => {
  //console.log(`User '${socket.handshake.auth.username}' connect main`);

  socket.on("join-room", (roomId, userId) => {
    console.log(roomId, userId);
    socket.join(roomId);

    socket.to(roomId).emit("user-connected", userId);

    socket.on("message", (message) => {
      console.log(message);
      io.to(roomId).emit("createMessage", message);
    });
  });
  socket.on("disconnect", () => {
    //const auth = socket.handshake.auth;
    //console.log(`User '${auth.username}' disconnect main`);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
