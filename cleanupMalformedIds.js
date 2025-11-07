// cleanupMalformedIds.js
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();
const prisma = new PrismaClient();

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

async function cleanup() {
  console.log("🧹 Starting cleanup of malformed ObjectIds...\n");

  const models = [
    { name: "User", fields: ["id"] },
    { name: "Project", fields: ["id", "ownerId"] },
    { name: "Task", fields: ["id", "projectId", "assigneeId"] },
    { name: "SubTask", fields: ["id", "taskId"] },
    { name: "Message", fields: ["id", "senderId", "receiverId"] },
    { name: "Notification", fields: ["id", "userId"] },
    { name: "ProjectMember", fields: ["id", "projectId", "userId"] },
  ];

  for (const model of models) {
    try {
      const records = await prisma[model.name.toLowerCase()].findMany();
      let invalidCount = 0;

      for (const record of records) {
        for (const field of model.fields) {
          const value = record[field];
          if (typeof value === "string" && !isValidObjectId(value)) {
            invalidCount++;
            await prisma[model.name.toLowerCase()].delete({
              where: { id: record.id },
            });
            console.log(`❌ Deleted invalid ${model.name} with ID: ${record.id}`);
            break;
          }
        }
      }

      console.log(
        `✅ ${model.name}: ${
          invalidCount === 0
            ? "all IDs are valid"
            : `${invalidCount} invalid record(s) removed`
        }`
      );
    } catch (err) {
      console.error(`⚠️ Error checking ${model.name}:`, err.message);
    }
  }

  console.log("\n✨ Cleanup complete!");
  await prisma.$disconnect();
}

cleanup().catch((err) => {
  console.error("Fatal error during cleanup:", err);
  prisma.$disconnect();
});
