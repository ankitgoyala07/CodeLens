import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import {
  createChallengesTable,
  seedChallenges,
} from "../models/challengeModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createChallengesTable();
  await seedChallenges();
  await seedAdmin();
}
