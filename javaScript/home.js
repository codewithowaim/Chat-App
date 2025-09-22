import { auth, db } from "./config.js";
import { signOut, onAuthStateChanged } from "./auth.js";
import { collection, query, onSnapshot, where, getDocs, addDoc, updateDoc, doc, serverTimestamp } from "./db.js";


document.addEventListener('DOMContentLoaded', () => {

    document.querySelector(".circle").addEventListener("change", () => {
        document.body.classList.toggle("light-theme");
    });
    let userId = null;
    let userEmail = null;
    function checkAuthState() {
        onAuthStateChanged(auth, async (user) => {
            if (user) {
                // User is signed in, see docs for a list of available properties
                // https://firebase.google.com/docs/reference/js/firebase.User
                const uid = user.uid;
                userId = uid;
                userEmail = user.email;
                try {
                    await updateDoc(doc(db, "users", userId), {
                        isOnline: true,
                        lastActive: serverTimestamp()
                    });
                } catch (err) {
                    console.log("Error setting online:", err);
                }
                getAllUsers();
                // ...
            }
            else {
                // User is signed out
                if (userId) {
                    try {
                        await updateDoc(doc(db, "users", userId), {
                            isOnline: false,
                            lastActive: serverTimestamp()
                        });
                    } catch (err) {
                        console.log("Error setting offline:", err);
                    }
                }
                window.location.replace("index.html");
            }
        });
    }


    checkAuthState();

    let userName = null;
    function getAllUsers() {
        const userContainer = document.getElementById("user-container");
        const q = query(collection(db, "users"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            userContainer.innerHTML = ""
            querySnapshot.forEach((userdoc) => {
                let { userName, email } = userdoc.data();
                if (userId === userdoc.id) {
                    return
                }
                const statusClass = userdoc.data().isOnline ? "status-online" : "status-offline";
                userContainer.innerHTML += `
                    <div class="user-card">
                        <div class="user-details">
                            <img class="user-avatar" src="	https://cdn-icons-png.flaticon.com/512/727/727399.png">
                            <div class="user-info">
                                <div>
                                    <span>${userName}</span>
                                    <div class="status-dot ${statusClass}"></div>
                                </div>
                                    <p>${email}</p>
                            </div>
                        </div>
                            <button class="chat-btn" onclick="startChat('${userdoc.id}','${userName}')">Chat</button>
                    </div>`;
            });
            afterUsersLoaded();
            updateStats(querySnapshot);
        });
    }
    document.getElementById("log-out").addEventListener("click", logout);
    async function logout() {
        try {
            if (userId) {
                await updateDoc(doc(db, "users", userId), {
                    isOnline: false,
                    lastActive: serverTimestamp()
                });
            }
        }
        catch (error) {
            console.log(error);
        }

        await signOut(auth).then(() => {
            // Sign-out successful.
            window.location.replace("index.html");
        }).catch((error) => {
            // An error happened.
            console.log(error);
        });
    }
    
    window.startChat = async (friendId, friendName) => {
        console.log(userId , '<==userID' , friendId , '<==friendID');
        let bothUsers = { [userId]: true, [friendId]: true };

        // Reference to the current user's chatrooms
        const q = query(collection(db, "chatrooms"),
            where(`bothUsers.${userId}`, '==', true),
            where(`bothUsers.${friendId}`, '==', true)
        );

        const chatRoom = await getDocs(q);

        let roomId = '';
        chatRoom.forEach((doc) => {
            roomId = doc.id;
        });

        if (!roomId) {

            const docRef = await addDoc(collection(db, "chatrooms"),
                {
                    bothUsers,
                    createdAt: new Date().toISOString(),
                    createdBy: userEmail,
                    creatorId: userId
                });
            roomId = docRef.id
            window.location.replace(`./chatroom.html?roomId=${roomId}&userId=${userId}&friendName=${friendName}`);
        }
        else {
            window.location.replace(`./chatroom.html?roomId=${roomId}&userId=${userId}&friendName=${friendName}`);
        }
    };

    // filter user working
    // 🔍 Search Filter
    function initUserFilter() {
        const searchInput = document.getElementById("search");
        if (!searchInput) return; // avoid errors if input not on page

        searchInput.addEventListener("input", () => {
            const filter = searchInput.value.toLowerCase();
            const userCards = document.querySelectorAll(".user-card");

            userCards.forEach(card => {
                const name = card.querySelector("h2")?.innerText.toLowerCase() || "";
                const email = card.querySelector("p")?.innerText.toLowerCase() || "";

                if (name.includes(filter) || email.includes(filter)) {
                    card.style.display = "flex";
                } else {
                    card.style.display = "none";
                }
            });
        });
    }
    // 📊 Update Stats
    function updateStats(querySnapshot) {
        let totalUsers = 0;
        let onlineUsers = 0;

        querySnapshot.forEach((doc) => {
            if (doc.id === userId) return; // skip current user
            totalUsers++;
            const data = doc.data();
            if (data.isOnline) onlineUsers++;
        });

        // update DOM
        const totalEl = document.getElementById("total-users");
        const onlineEl = document.getElementById("online-users");

        if (totalEl) totalEl.textContent = totalUsers;
        if (onlineEl) onlineEl.textContent = onlineUsers;
    }


    // ✅ Call after users are loaded
    function afterUsersLoaded() {
        initUserFilter();
    }

})

