import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import {
  createChallengesTable,
  seedChallenges,
} from "../models/challengeModel.js";
import { createProjectsTables } from "../models/projectModel.js";
import { createSubmissionsTable } from "../models/submissionModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createChallengesTable();
  await createProjectsTables();
  await createSubmissionsTable();
  await seedChallenges();
  await seedAdmin();
}
