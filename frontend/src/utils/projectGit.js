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

function githubUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("Use an HTTPS GitHub repository URL."); }
  if (url.protocol !== "https:" || url.host !== "github.com" || url.username || url.password || url.search || url.hash ||
      !/^\/[\w.-]+\/[\w.-]+\/?$/.test(url.pathname)) {
    throw new Error("Use an HTTPS GitHub repository URL.");
  }
  return `https://github.com${url.pathname.replace(/\/$/, "").replace(/\.git$/, "")}.git`;
}

export async function runProjectGit({ args, files, workspaceKey, author, token }) {
  const { git, fs } = await getGitRuntime();
  const { githubGitHttp } = await import("./githubGitHttp");
  const http = githubGitHttp(token);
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

  async function readEditorFiles() {
    const updated = {};
    for (const path of paths) {
      updated[path] = await exists(`${dir}/${path}`) ? await fs.promises.readFile(`${dir}/${path}`, "utf8") : "";
    }
    return updated;
  }

  async function removeTemporaryDirectory(path) {
    if (!(await exists(path))) return;
    const stat = await fs.promises.lstat(path);
    if (stat.isDirectory()) {
      for (const child of await fs.promises.readdir(path)) await removeTemporaryDirectory(`${path}/${child}`);
      await fs.promises.rmdir(path);
    } else {
      await fs.promises.unlink(path);
    }
  }

  if (command === "clone") {
    if (rest.length !== 1) throw new Error("Usage: git clone https://github.com/owner/repo.git");
    const url = githubUrl(rest[0]);
    if (await exists(dir)) throw new Error("This project already has a repository. Open a new project to clone.");
    const temporary = `${dir}-clone-${crypto.randomUUID()}`;
    try {
      await fs.promises.mkdir(temporary);
      await git.clone({ fs, http, dir: temporary, url });
      await fs.promises.rename(temporary, dir);
    } catch (error) {
      await removeTemporaryDirectory(temporary);
      throw error;
    }
    return { lines: [`Cloned ${url}.`], files: await readEditorFiles() };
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
    case "remote": {
      if (!rest.length || (rest.length === 1 && rest[0] === "-v")) {
        const remotes = await git.listRemotes(options);
        return { lines: remotes.length ? remotes.map(({ remote, url }) => `${remote}  ${url}`) : ["No remotes configured."] };
      }
      if (rest.length !== 3 || rest[0] !== "add" || rest[1] !== "origin") {
        throw new Error("Usage: git remote add origin https://github.com/owner/repo.git");
      }
      await git.addRemote({ ...options, remote: "origin", url: githubUrl(rest[2]) });
      return { lines: ["Added remote origin."] };
    }
    case "push":
    case "pull": {
      if (rest.length > 2 || (rest[0] && rest[0] !== "origin")) {
        throw new Error(`Usage: git ${command} [origin] [branch]`);
      }
      const branch = rest[1] || await git.currentBranch({ ...options, fullname: false });
      if (!branch) throw new Error("No current branch.");
      const remote = "origin";
      const remotes = await git.listRemotes(options);
      const origin = remotes.find((item) => item.remote === remote);
      if (!origin) throw new Error("No origin remote. Run git remote add origin <GitHub URL>.");
      githubUrl(origin.url);
      if (command === "push") {
        if (!token) throw new Error("Enter a GitHub token in GitHub connection before pushing.");
        const result = await git.push({ ...options, http, remote, ref: branch, remoteRef: branch });
        if (result.errors?.length) throw new Error(result.errors.join("; "));
        return { lines: [`Pushed ${branch} to origin.`] };
      }
      const matrix = await git.statusMatrix(options);
      if (matrix.some(([, head, work, stage]) => head !== 1 || work !== 1 || stage !== 1)) {
        throw new Error("Commit your changes before pulling.");
      }
      const current = await git.currentBranch({ ...options, fullname: false });
      if (branch !== current) throw new Error("Switch to the target branch before pulling.");
      await git.pull({ ...options, http, remote, ref: branch, singleBranch: true, fastForwardOnly: true, author });
      return { lines: [`Pulled origin/${branch}.`], files: await readEditorFiles() };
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
    case "branch": {
      if (!rest.length) {
        const current = await git.currentBranch({ ...options, fullname: false });
        const branches = await git.listBranches(options);
        return { lines: (branches.length ? branches : current ? [current] : []).map((name) => `${name === current ? "*" : " "} ${name}`) };
      }
      if (rest.length !== 1) throw new Error("Usage: git branch <name>");
      await git.branch({ ...options, ref: rest[0] });
      return { lines: [`Created branch ${rest[0]}.`] };
    }
    case "switch":
    case "checkout": {
      if (rest.length !== 1) throw new Error(`Usage: git ${command} <branch>`);
      const matrix = await git.statusMatrix(options);
      if (matrix.some(([, head, work, stage]) => head !== 1 || work !== 1 || stage !== 1)) {
        throw new Error("Commit your changes before switching branches.");
      }
      const branches = await git.listBranches(options);
      if (!branches.includes(rest[0])) throw new Error(`Branch not found: ${rest[0]}`);
      await git.checkout({ ...options, ref: rest[0] });
      return { lines: [`Switched to branch '${rest[0]}'.`], files: await readEditorFiles() };
    }
    default: throw new Error("Supported Git commands are init, status, add, commit, log, branch, switch, checkout, remote, clone, pull and push.");
  }
}
