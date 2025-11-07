// src/controllers/messageController.js
import prisma from "../prismaClient.js";

/**
 * 💬 Send a new message in a project chat
 */
export const sendMessage = async (req, res) => {
  try {
    const { projectId, content } = req.body;
    const senderId = req.user.id;

    if (!content?.trim()) {
      return res.status(400).json({ message: "Message content cannot be empty" });
    }

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return res.status(404).json({ message: "Project not found" });

    const message = await prisma.message.create({
      data: {
        projectId,
        senderId,
        content,
      },
      include: {
        sender: { select: { id: true, name: true, email: true } },
      },
    });

    // For future Socket.io integration, emit here later
    res.status(201).json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error sending message", error: err.message });
  }
};

/**
 * 📜 Get all messages for a project chat
 */
export const getProjectMessages = async (req, res) => {
  try {
    const { projectId } = req.params;

    const messages = await prisma.message.findMany({
      where: { projectId },
      include: {
        sender: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Error fetching messages", error: err.message });
  }
};

/**
 * 🗑️ Delete a message (optional, usually by sender or admin)
 */
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await prisma.message.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Message not found" });

    await prisma.message.delete({ where: { id } });
    res.json({ message: "Message deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting message", error: err.message });
  }
};
