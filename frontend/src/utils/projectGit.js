let filesystem;

async function getGitRuntime() {
  const [{ default: git }, { default: LightningFS }] = await Promise.all([
    import("isomorphic-git"),
    import("@isomorphic-git/lightning-fs"),
  ]);
  filesystem ??= new LightningFS("codelens-project-git-v1");
  return { git, fs: filesystem };
}

export function projectGitKey(userId, projectId) {
  const mapping = `codelens-git:${userId}:${projectId}`;
  return localStorage.getItem(mapping) || `user-${userId}-project-${projectId}`;
}

export function rememberProjectGitKey(userId, projectId, key) {
  localStorage.setItem(`codelens-git:${userId}:${projectId}`, key);
}

export async function runProjectGit({ args, files, workspaceKey, author, token }) {
  const { git, fs } = await getGitRuntime();
  const dir = `/workspace-${workspaceKey}`;
  const options = { fs, dir };
  const [command, ...rest] = args;
  const paths = Object.keys(files);

  async function exists(path) {
    try {
      await fs.promises.stat(path);
      return true;
    } catch (error) {
      if (error.code === "ENOENT") return false;
      throw error;
    }
  }

  async function syncFiles(create = false) {
    for (const path of paths) {
      const filepath = `${dir}/${path}`;
      if (create || files[path] || await exists(filepath)) await fs.promises.writeFile(filepath, files[path] ?? "", "utf8");
    }
  }

  if (command === "init") {
    if (rest.length) throw new Error("Usage: git init");
    if (!(await exists(dir))) await fs.promises.mkdir(dir);
    const existing = await exists(`${dir}/.git`);
    if (!existing) await git.init({ ...options, defaultBranch: "main" });
    await syncFiles(true);
    return { lines: [existing ? "Repository already initialized." : "Initialized empty Git repository on main."] };
  }

  if (!(await exists(`${dir}/.git`))) throw new Error("No Git repository. Run git init first.");
  await syncFiles();

  switch (command) {
    default: throw new Error("Unknown Git command.");
  }
}
