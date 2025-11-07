import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

/**
 * Create a new project
 */
export const createProject = async (req, res) => {
  try {
    const { title, description } = req.body;

    const project = await prisma.project.create({
      data: {
        title,
        description,
        ownerId: req.user.id, // from auth middleware
        teamMembers: {
          create: {
            userId: req.user.id,
            role: "owner",
          },
        },
      },
      include: { teamMembers: true },
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get all projects owned or joined by current user
 */
export const getUserProjects = async (req, res) => {
  try {
    const userId = req.user.id;

    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { teamMembers: { some: { userId } } },
        ],
      },
      include: { teamMembers: true, tasks: true },
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get project by ID
 */
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        teamMembers: { include: { user: true } },
        tasks: true,
        messages: true,
      },
    });

    if (!project) return res.status(404).json({ message: "Project not found" });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update project details
 */
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const project = await prisma.project.update({
      where: { id },
      data: { title, description, status },
    });

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete project
 */
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.project.delete({ where: { id } });
    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Add member to project
 */
export const addMemberToProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body;

    const existing = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId, projectId } },
    });

    if (existing)
      return res.status(400).json({ message: "User already a member of this project" });

    const newMember = await prisma.projectMember.create({
      data: { userId, projectId, role: role || "member" },
    });

    res.status(201).json(newMember);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Remove member from project
 */
export const removeMemberFromProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { userId } = req.body;

    await prisma.projectMember.delete({
      where: { userId_projectId: { userId, projectId } },
    });

    res.json({ message: "Member removed from project" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
