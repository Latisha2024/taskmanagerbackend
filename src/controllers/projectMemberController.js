// src/controllers/projectMemberController.js
import prisma from "../prismaClient.js";

// ➕ Add a member to project
export const addMemberToProject = async (req, res) => {
  try {
    const { projectId, userId, role } = req.body;

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) return res.status(404).json({ message: "Project not found" });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ message: "User not found" });

    const existing = await prisma.projectMember.findFirst({
      where: { projectId, userId },
    });
    if (existing)
      return res.status(400).json({ message: "User already part of this project" });

    const member = await prisma.projectMember.create({
      data: {
        projectId,
        userId,
        role: role || "MEMBER",
      },
    });

    res.status(201).json(member);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding member", error: err.message });
  }
};

// 👥 Get all members in a project
export const getProjectMembers = async (req, res) => {
  try {
    const { projectId } = req.params;

    const members = await prisma.projectMember.findMany({
      where: { projectId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    res.json(members);
  } catch (err) {
    res.status(500).json({ message: "Error fetching members", error: err.message });
  }
};

// ❌ Remove a member from project
export const removeMember = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.projectMember.delete({ where: { id } });
    res.json({ message: "Member removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error removing member", error: err.message });
  }
};
