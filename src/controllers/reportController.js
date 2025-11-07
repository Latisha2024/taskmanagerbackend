// import prisma from "../prismaClient.js";
// import { ObjectId } from "mongodb";

// // Helper to convert and validate ObjectId
// const toObjectId = (id) => {
//   if (!ObjectId.isValid(id)) throw new Error(`Invalid ObjectId: ${id}`);
//   return new ObjectId(id).toString();
// };

// // Get project performance report
// export const getProjectReport = async (req, res) => {
//   try {
//     const { projectId } = req.params;
//     const validId = toObjectId(projectId);

//     // Total tasks
//     const totalTasks = await prisma.task.count({ where: { projectId: validId } });

//     // Completed tasks
//     const completedTasks = await prisma.task.count({ where: { projectId: validId, status: "DONE" } });

//     // Pending tasks
//     const pendingTasks = await prisma.task.count({ where: { projectId: validId, status: { not: "DONE" } } });

//     // Overdue tasks
//     const overdueTasks = await prisma.task.count({
//       where: { projectId: validId, dueDate: { lt: new Date() }, status: { not: "DONE" } },
//     });

//     // Task completion rate
//     const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

//     // Member contributions
//     const memberContributions = await prisma.task.groupBy({
//       by: ["assigneeId"],
//       where: { projectId: validId },
//       _count: { id: true },
//     });

//     res.json({
//       projectId,
//       totalTasks,
//       completedTasks,
//       pendingTasks,
//       overdueTasks,
//       completionRate: completionRate.toFixed(2) + "%",
//       memberContributions,
//     });
//   } catch (err) {
//     console.error("Error generating project report:", err);
//     res.status(500).json({ error: err.message });
//   }
// };
import prisma from "../prismaClient.js";
import { ObjectId } from "mongodb";

const toObjectId = (id) => {
  if (!ObjectId.isValid(id)) throw new Error(`Invalid ObjectId: ${id}`);
  return new ObjectId(id).toString();
};

export const getProjectReport = async (req, res) => {
  try {
    const { projectId } = req.params;
    const validId = toObjectId(projectId);

    // Total tasks
    const totalTasks = await prisma.task.count({ where: { projectId: validId } });

    // Completed tasks
    const completedTasks = await prisma.task.count({ where: { projectId: validId, status: "DONE" } });

    // Pending tasks
    const pendingTasks = await prisma.task.count({ where: { projectId: validId, status: { not: "DONE" } } });

    // Overdue tasks
    const overdueTasks = await prisma.task.count({
      where: { projectId: validId, dueDate: { lt: new Date() }, status: { not: "DONE" } },
    });

    // Task completion rate
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Member contributions
    const memberContributions = await prisma.task.groupBy({
      by: ["assigneeId"],
      where: { projectId: validId },
      _count: { id: true },
    });

    // Task completion trend (last 30 days)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const tasksLast30Days = await prisma.task.findMany({
      where: { projectId: validId, createdAt: { gte: startDate } },
      select: { createdAt: true, status: true },
    });

    const trendData = [];
    for (let i = 0; i <= 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStr = date.toISOString().split("T")[0];

      const completed = tasksLast30Days.filter(
        (t) => t.status === "DONE" && t.createdAt.toISOString().split("T")[0] === dayStr
      ).length;

      const created = tasksLast30Days.filter(
        (t) => t.createdAt.toISOString().split("T")[0] === dayStr
      ).length;

      trendData.push({ date: dayStr, created, completed });
    }

    res.json({
      projectId,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      completionRate: completionRate.toFixed(2) + "%",
      memberContributions,
      trendData: trendData.reverse(), // chronological order
    });
  } catch (err) {
    console.error("Error generating project report:", err);
    res.status(500).json({ error: err.message });
  }
};

