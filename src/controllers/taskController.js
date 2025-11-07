// // // src/controllers/taskController.js
// // import { PrismaClient } from "@prisma/client";
// // const prisma = new PrismaClient();

// // // ✅ Create a new task
// // export const createTask = async (req, res) => {
// //   try {
// //     const { title, description, projectId, assigneeId, dueDate, priority } = req.body;

// //     if (!title || !projectId) {
// //       return res.status(400).json({ message: "Title and projectId are required" });
// //     }

// //     const task = await prisma.task.create({
// //       data: {
// //         title,
// //         description,
// //         projectId,
// //         assigneeId,
// //         dueDate: dueDate ? new Date(dueDate) : null,
// //         priority,
// //       },
// //     });

// //     res.status(201).json(task);
// //   } catch (error) {
// //     console.error("Error creating task:", error);
// //     res.status(500).json({ message: "Internal Server Error" });
// //   }
// // };

// // // ✅ Get all tasks of a project
// // export const getTasksByProject = async (req, res) => {
// //   try {
// //     const { projectId } = req.params;

// //     const tasks = await prisma.task.findMany({
// //       where: { projectId },
// //       include: { assignee: true, subtasks: true },
// //     });

// //     res.json(tasks);
// //   } catch (error) {
// //     console.error("Error fetching tasks:", error);
// //     res.status(500).json({ message: "Internal Server Error" });
// //   }
// // };

// // // ✅ Get single task by ID
// // export const getTaskById = async (req, res) => {
// //   try {
// //     const { id } = req.params;

// //     const task = await prisma.task.findUnique({
// //       where: { id },
// //       include: { assignee: true, subtasks: true, project: true },
// //     });

// //     if (!task) return res.status(404).json({ message: "Task not found" });
// //     res.json(task);
// //   } catch (error) {
// //     console.error("Error fetching task:", error);
// //     res.status(500).json({ message: "Internal Server Error" });
// //   }
// // };

// // // ✅ Update a task
// // export const updateTask = async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     const data = req.body;

// //     const task = await prisma.task.update({
// //       where: { id },
// //       data,
// //     });

// //     res.json(task);
// //   } catch (error) {
// //     console.error("Error updating task:", error);
// //     res.status(500).json({ message: "Internal Server Error" });
// //   }
// // };

// // // ✅ Delete a task
// // export const deleteTask = async (req, res) => {
// //   try {
// //     const { id } = req.params;

// //     await prisma.subTask.deleteMany({ where: { taskId: id } }); // clean subtasks
// //     await prisma.task.delete({ where: { id } });

// //     res.json({ message: "Task deleted successfully" });
// //   } catch (error) {
// //     console.error("Error deleting task:", error);
// //     res.status(500).json({ message: "Internal Server Error" });
// //   }
// // };

// // // ✅ Update task status
// // export const updateTaskStatus = async (req, res) => {
// //   try {
// //     const { id } = req.params;
// //     const { status } = req.body;

// //     const task = await prisma.task.update({
// //       where: { id },
// //       data: { status },
// //     });

// //     res.json(task);
// //   } catch (error) {
// //     console.error("Error updating status:", error);
// //     res.status(500).json({ message: "Internal Server Error" });
// //   }
// // };
// import { PrismaClient } from "@prisma/client";
// import { ObjectId } from "mongodb"; // ✅ Add this import
// import { sendNotification } from "../server.js";


// const prisma = new PrismaClient();

// // ✅ Helper to validate/convert ObjectIds
// const toObjectId = (id) => {
//   if (!ObjectId.isValid(id)) {
//     throw new Error(`Invalid ObjectId: ${id}`);
//   }
//   return new ObjectId(id).toString(); // Prisma stores ObjectIds as strings
// };

// // ✅ Create a new task
// export const createTask = async (req, res) => {
//   try {
//     const { title, description, projectId, assigneeId, dueDate, priority } = req.body;

//     if (!title || !projectId) {
//       return res.status(400).json({ message: "Title and projectId are required" });
//     }

//     const task = await prisma.task.create({
//       data: {
//         title,
//         description,
//         projectId: toObjectId(projectId), // ✅ ensure valid ObjectId
//         assigneeId: assigneeId ? toObjectId(assigneeId) : null,
//         dueDate: dueDate ? new Date(dueDate) : null,
//         priority,
//       },
//     });

//     res.status(201).json(task);
//   } catch (error) {
//     console.error("Error creating task:", error);
//     res.status(500).json({ message: error.message || "Internal Server Error" });
//   }
// };

// // ✅ Get all tasks of a project
// export const getTasksByProject = async (req, res) => {
//   try {
//     const { projectId } = req.params;

//     const tasks = await prisma.task.findMany({
//       where: { projectId: toObjectId(projectId) }, // ✅ convert param
//       include: { assignee: true, subtasks: true },
//     });

//     res.json(tasks);
//   } catch (error) {
//     console.error("Error fetching tasks:", error);
//     res.status(500).json({ message: error.message || "Internal Server Error" });
//   }
// };

// // ✅ Get single task by ID
// export const getTaskById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const task = await prisma.task.findUnique({
//       where: { id: toObjectId(id) }, // ✅ convert param
//       include: { assignee: true, subtasks: true, project: true },
//     });

//     if (!task) return res.status(404).json({ message: "Task not found" });
//     res.json(task);
//   } catch (error) {
//     console.error("Error fetching task:", error);
//     res.status(500).json({ message: error.message || "Internal Server Error" });
//   }
// };

// // ✅ Update a task
// export const updateTask = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const data = req.body;

//     const task = await prisma.task.update({
//       where: { id: toObjectId(id) }, // ✅ convert param
//       data,
//     });

//     res.json(task);
//   } catch (error) {
//     console.error("Error updating task:", error);
//     res.status(500).json({ message: error.message || "Internal Server Error" });
//   }
// };

// // ✅ Delete a task
// export const deleteTask = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const validId = toObjectId(id); // ✅ convert param

//     await prisma.subTask.deleteMany({ where: { taskId: validId } });
//     await prisma.task.delete({ where: { id: validId } });

//     res.json({ message: "Task deleted successfully" });
//   } catch (error) {
//     console.error("Error deleting task:", error);
//     res.status(500).json({ message: error.message || "Internal Server Error" });
//   }
// };

// // ✅ Update task status
// export const updateTaskStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;

//     const task = await prisma.task.update({
//       where: { id: toObjectId(id) }, // ✅ convert param
//       data: { status },
//     });

//     res.json(task);
//   } catch (error) {
//     console.error("Error updating status:", error);
//     res.status(500).json({ message: error.message || "Internal Server Error" });
//   }
// };
import { PrismaClient } from "@prisma/client";
import { ObjectId } from "mongodb";
import { sendNotification } from "../server.js"; // 🔔 Socket.io helper for real-time notifications

const prisma = new PrismaClient();

// ✅ Helper to validate/convert ObjectIds
const toObjectId = (id) => {
  if (!ObjectId.isValid(id)) {
    throw new Error(`Invalid ObjectId: ${id}`);
  }
  return new ObjectId(id).toString(); // Prisma stores ObjectIds as strings
};

// ✅ Create a new task
export const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assigneeId, dueDate, priority, createdBy } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ message: "Title and projectId are required" });
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        projectId: toObjectId(projectId),
        assigneeId: assigneeId ? toObjectId(assigneeId) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        priority,
        createdBy: createdBy ? toObjectId(createdBy) : null,
      },
      include: {
        assignee: { select: { id: true, name: true } },
      },
    });

    // 🔔 Notify project members that a new task was created
    await sendNotification(projectId, {
      type: "task_created",
      title: "New Task Created",
      message: `${task.title} has been added to your project.`,
      task,
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};

// ✅ Get all tasks of a project
export const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const tasks = await prisma.task.findMany({
      where: { projectId: toObjectId(projectId) },
      include: { assignee: true, subtasks: true },
    });

    res.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};

// ✅ Get single task by ID
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id: toObjectId(id) },
      include: { assignee: true, subtasks: true, project: true },
    });

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};

// ✅ Update a task
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const task = await prisma.task.update({
      where: { id: toObjectId(id) },
      data,
    });

    // 🔔 Notify project about task update
    await sendNotification(task.projectId, {
      type: "task_updated",
      title: "Task Updated",
      message: `${task.title} was updated.`,
      task,
    });

    res.json(task);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};

// ✅ Delete a task
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const validId = toObjectId(id);

    const existingTask = await prisma.task.findUnique({
      where: { id: validId },
    });

    if (!existingTask) return res.status(404).json({ message: "Task not found" });

    await prisma.subTask.deleteMany({ where: { taskId: validId } });
    await prisma.task.delete({ where: { id: validId } });

    // 🔔 Notify project about task deletion
    await sendNotification(existingTask.projectId, {
      type: "task_deleted",
      title: "Task Deleted",
      message: `${existingTask.title} has been deleted.`,
    });

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};

// ✅ Update task status
export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const task = await prisma.task.update({
      where: { id: toObjectId(id) },
      data: { status },
    });

    // 🔔 Notify project about status change
    await sendNotification(task.projectId, {
      type: "status_updated",
      title: "Task Status Updated",
      message: `${task.title} is now marked as ${status}.`,
      task,
    });

    res.json(task);
  } catch (error) {
    console.error("Error updating status:", error);
    res.status(500).json({ message: error.message || "Internal Server Error" });
  }
};
