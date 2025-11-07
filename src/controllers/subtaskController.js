// src/controllers/subtaskController.js
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ✅ Create a new subtask
export const createSubtask = async (req, res) => {
  try {
    const { title, taskId } = req.body;

    if (!title || !taskId) {
      return res.status(400).json({ message: "Title and taskId are required" });
    }

    const subtask = await prisma.subTask.create({
      data: { title, taskId },
    });

    res.status(201).json(subtask);
  } catch (error) {
    console.error("Error creating subtask:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ✅ Get subtasks by taskId
export const getSubtasksByTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const subtasks = await prisma.subTask.findMany({
      where: { taskId },
    });

    res.json(subtasks);
  } catch (error) {
    console.error("Error fetching subtasks:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ✅ Update subtask
export const updateSubtask = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const subtask = await prisma.subTask.update({
      where: { id },
      data,
    });

    res.json(subtask);
  } catch (error) {
    console.error("Error updating subtask:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// ✅ Delete subtask
export const deleteSubtask = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.subTask.delete({ where: { id } });
    res.json({ message: "Subtask deleted successfully" });
  } catch (error) {
    console.error("Error deleting subtask:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
