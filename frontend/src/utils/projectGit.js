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
    case "status": {
      const branch = await git.currentBranch({ ...options, fullname: false });
      const matrix = await git.statusMatrix(options);
      const staged = matrix.filter(([, head, , stage]) => head !== stage).map(([path]) => path);
      const unstaged = matrix.filter(([, head, work, stage]) => work !== stage || (head === 0 && work === 1 && stage === 0)).map(([path]) => path);
      const lines = [`On branch ${branch || "(detached HEAD)"}`];
      if (staged.length) lines.push("Changes staged for commit:", ...staged.map((path) => `  ${path}`));
      if (unstaged.length) lines.push("Changes not staged:", ...unstaged.map((path) => `  ${path}`));
      if (!staged.length && !unstaged.length) lines.push("Working tree clean.");
      return { lines };
    }
    case "add": {
      if (!rest.length) throw new Error("Usage: git add <file> or git add .");
      const selected = rest.includes(".")
        ? (await git.statusMatrix(options)).map(([path]) => path)
        : rest.map((path) => path.replace(/^\.\//, ""));
      for (const filepath of selected) await git.add({ ...options, filepath });
      return { lines: [`Staged ${selected.join(", ")}.`] };
    }
    case "commit": {
      if (rest[0] !== "-m" || !rest.slice(1).join(" ").trim()) throw new Error('Usage: git commit -m "message"');
      const matrix = await git.statusMatrix(options);
      if (!matrix.some(([, head, , stage]) => head !== stage)) throw new Error("No staged changes. Run git add first.");
      const oid = await git.commit({ ...options, message: rest.slice(1).join(" "), author });
      return { lines: [`[${await git.currentBranch(options)} ${oid.slice(0, 7)}] ${rest.slice(1).join(" ")}`] };
    }
    case "log": {
      const branch = await git.currentBranch(options);
      try {
        const commits = await git.log({ ...options, depth: 20 });
        return { lines: commits.flatMap(({ oid, commit }) => [`commit ${oid}`, `Author: ${commit.author.name}`, `    ${commit.message.trim()}`, ""]) };
      } catch (error) {
        if (error.code === "NotFoundError") return { lines: [`No commits on ${branch} yet.`] };
        throw error;
      }
    }
    default: throw new Error("Unknown Git command.");
  }
}
