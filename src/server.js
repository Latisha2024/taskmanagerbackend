// // import app from "./app.js";
// // import dotenv from "dotenv";

// // dotenv.config();

// // const PORT = process.env.PORT || 5000;

// // app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

// // src/server.js
// import http from "http";
// import { Server } from "socket.io";
// import app from "./app.js";
// import dotenv from "dotenv";
// import prisma from "../prismaClient.js";

// dotenv.config();

// const PORT = process.env.PORT || 5000;

// // 1️⃣ Create an HTTP server from Express app
// const server = http.createServer(app);

// // 2️⃣ Initialize Socket.io server
// const io = new Server(server, {
//   cors: {
//     origin: "*", // you can restrict later to frontend URL
//     methods: ["GET", "POST"],
//   },
// });

// // 3️⃣ Handle socket connections
// io.on("connection", (socket) => {
//   console.log("🟢 User connected:", socket.id);

//   // Join project chat room
//   socket.on("joinProject", (projectId) => {
//     socket.join(projectId);
//     console.log(`👥 User ${socket.id} joined project room ${projectId}`);
//   });

//   // Receive message and broadcast to others
//   socket.on("sendMessage", async (data) => {
//     try {
//       const { projectId, senderId, content } = data;

//       if (!content?.trim()) return;

//       const message = await prisma.message.create({
//         data: {
//           projectId,
//           senderId,
//           content,
//         },
//         include: {
//           sender: { select: { id: true, name: true } },
//         },
//       });

//       // Emit message to everyone in the same project room
//       io.to(projectId).emit("newMessage", message);
//     } catch (err) {
//       console.error("❌ Error saving message:", err.message);
//     }
//   });

//   socket.on("disconnect", () => {
//     console.log("🔴 User disconnected:", socket.id);
//   });
// });

// // 4️⃣ Start server
// server.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });
import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import dotenv from "dotenv";
import prisma from "./prismaClient.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

// 1️⃣ Create an HTTP server from Express app
const server = http.createServer(app);

// 2️⃣ Initialize Socket.io server
export const io = new Server(server, {
  cors: {
    origin: "*", // later restrict to your frontend URL
    methods: ["GET", "POST"],
  },
});

// 🧠 Real-time notification helper
export const sendNotification = async (userId, message, type = "INFO", link = null) => {
  try {
    const notification = await prisma.notification.create({
      data: { userId, message, type, link },
    });

    // Emit to that user’s private room
    io.to(userId).emit("newNotification", notification);
    console.log(`🔔 Notification sent to user ${userId}: ${message}`);
  } catch (err) {
    console.error("❌ Error sending notification:", err.message);
  }
};

// 3️⃣ Handle socket connections
io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // ✅ Register user to receive personal notifications
  socket.on("registerUser", (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined their personal room`);
  });

  // ✅ Join project chat room
  socket.on("joinProject", (projectId) => {
    socket.join(projectId);
    console.log(`👥 User ${socket.id} joined project room ${projectId}`);
  });

  // ✅ Handle project chat messages
  socket.on("sendMessage", async (data) => {
    try {
      const { projectId, senderId, content } = data;

      if (!content?.trim()) return;

      const message = await prisma.message.create({
        data: { projectId, senderId, content },
        include: {
          sender: { select: { id: true, name: true } },
        },
      });

      // Broadcast to all members in the project room
      io.to(projectId).emit("newMessage", message);

      // 🔔 Send notification to all project members except sender
      const members = await prisma.projectMember.findMany({
        where: { projectId },
        select: { userId: true },
      });

      for (const member of members) {
        if (member.userId !== senderId) {
          await sendNotification(
            member.userId,
            `💬 New message in project chat`,
            "CHAT",
            `/projects/${projectId}/chat`
          );
        }
      }
    } catch (err) {
      console.error("❌ Error handling sendMessage:", err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

// 4️⃣ Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
