const socket = io("/");
const videoGrid = document.getElementById("video-grid");
const myVideo = document.createElement("video");
myVideo.muted = true;

var peer = new Peer(undefined, {
  path: "/peerjs",
  host: "/",
  port: "3001",
});

let myVideoStream;
navigator.mediaDevices
  .getUserMedia({
    video: true,
    audio: true,
  })
  .then((stream) => {
    myVideoStream = stream;
    addVideoStream(myVideo, stream);

    peer.on("call", (call) => {
      call.answer(stream);
      const video = document.createElement("video");
      call.on("stream", (userVideoStream) => {
        addVideoStream(video, userVideoStream);
      });
    });

    socket.on("user-connected", (userId) => {
      connectToNewUser(userId, stream);

      let text = document.getElementById("chat_message");

      document.querySelector("html").addEventListener("keydown", (e) => {
        console.log("hello", text.value.length);
        if (e.which == 13 && !!text.value) {
          console.log("world");
          socket.emit("message", text.value);
          text.value = "";
        }
      });

      socket.on("createMessage", (message) => {
        var li = document.createElement("li");
        var b = document.createElement("b");
        b.append("user");
        li.classList.add("message");

        li.appendChild(b);
        li.appendChild(document.createElement("br"));
        li.append(message);
        messages_ctn.appendChild(li);
        scrollToBottom();
      });
    });
  });

peer.on("open", (id) => {
  socket.emit("join-room", ROOM_ID, id);
});

const connectToNewUser = (userId, stream) => {
  const call = peer.call(userId, stream);
  const video = document.createElement("video");
  call.on("stream", (userVideoStream) => {
    addVideoStream(video, userVideoStream);
  });
};

const addVideoStream = (video, stream) => {
  video.srcObject = stream;
  video.addEventListener("loadedmetadata", () => {
    video.play();
  });
  videoGrid.append(video);
};

const scrollToBottom = () => {
  var d = document.querySelector(".main__chat_window");
  d.scrollTop(d[0].prop("scrollHeight"));
};

//mute the video
const muteUnmute = () => {
  const enabled = myVideoStream.getAudioTracks()[0].enabled;
  myVideoStream.getAudioTracks()[0].enabled = !enabled;
  setMuteButton(!enabled);
};

const setMuteButton = (istrue) => {
  const html = istrue ? `<span>Mute</span>` : `<span>Unmute</span>`;
  document.querySelector(".main_mute_button").innerHTML = html;
};

//stop video
const stopStartVideo = () => {
  const enabled = myVideoStream.getVideoTracks()[0].enabled;
  myVideoStream.getVideoTracks()[0].enabled = !enabled;
  setStopVideoButton(!enabled);
};

const setStopVideoButton = (istrue) => {
  const html = istrue ? `<span>Stop Video</span>` : `<span>Start Video</span>`;
  document.querySelector(".main_stopvideo_button").innerHTML = html;
};
