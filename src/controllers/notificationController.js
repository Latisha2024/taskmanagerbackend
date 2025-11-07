import prisma from "../prismaClient.js";
import { io } from "../server.js"; // 🔔 Import Socket.io instance

// ✅ Get all notifications for logged-in user
export const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(notifications);
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Mark a single notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });

    // 🔔 Emit real-time update to user
    io.to(updated.userId).emit("notificationRead", updated);

    res.json({ message: "Notification marked as read", notification: updated });
  } catch (err) {
    console.error("Error marking notification as read:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Optional: Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const updated = await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true },
    });

    // 🔔 Emit real-time update to user
    io.to(req.user.id).emit("allNotificationsRead");

    res.json({ message: `${updated.count} notifications marked as read` });
  } catch (err) {
    console.error("Error marking all notifications as read:", err);
    res.status(500).json({ error: err.message });
  }
};
