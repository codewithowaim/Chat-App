import { db } from "./config.js";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,

} from "./db.js";

document.addEventListener("DOMContentLoaded", () => {
  const id = new URLSearchParams(window.location.search).get("roomId");
  const userID = new URLSearchParams(window.location.search).get("userId");
  const friendName = new URLSearchParams(window.location.search).get(
    "friendName"
  );

  const messageElement = document.getElementById("messages");
  const friendNameElement = document.getElementById("friend-name-header");

  function appendMessage() {
    if (friendName) {
      friendNameElement.innerText = friendName.toUpperCase();
    }
    const q = query(
      collection(db, "chatrooms", id, "messages"),
      orderBy("createdAt")
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      messageElement.innerHTML = "";
      querySnapshot.forEach((doc) => {
        let { messages, senderId, createdAt } = doc.data();
        console.log(doc);
        let timeString = "";
        if (createdAt) {
          let dateObj;
          if (createdAt.seconds) {
            
            dateObj = new Date(createdAt.seconds * 1000);
          } else {
          
            dateObj = new Date(createdAt);
          }
          timeString = dateObj.toLocaleString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
            year: "numeric",
            month: "short",
            day: "numeric",
          });
        }

        messageElement.innerHTML += `

            <div class="message-row ${userID === senderId ? "me" : "friend"}">

                <div class="message-bubble">
                    <div style='text-align: ${
                      userID === senderId ? "left" : "right"
                    };'>${messages}</div>
                   <div class="message-time" style='text-align: ${
                     userID === senderId ? "left" : "right"
                   };'>${timeString}</div>

                </div>
            </div>`;
      });
      messageElement.scrollTop = messageElement.scrollHeight;
    });

  }
  window.onMessage = async () => {
    const messageInput = document.getElementById("messageInput");
    const message = messageInput.value;
    if (message.trim() === "") return;

    await addDoc(collection(db, "chatrooms", id, "messages"), {
      messages: message,
      senderId: userID,
      createdAt: new Date().toISOString()
    });
   
    messageInput.value = "";
  };

  window.toggleTheme = function () {
    document.body.classList.toggle("light");
  };

  appendMessage();
});
