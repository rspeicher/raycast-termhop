import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { discoverFolders } from "./folders";

describe("discoverFolders", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "folders-test-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function makeDir(...segments: string[]): string {
    const dir = path.join(tmpDir, ...segments);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  it("returns subdirectories of a single root", () => {
    const root = makeDir("root1");
    makeDir("root1", "alpha");
    makeDir("root1", "beta");

    const { folders } = discoverFolders([root]);

    expect(folders).toEqual([
      { name: "alpha", fullPath: path.join(root, "alpha"), rootPath: root },
      { name: "beta", fullPath: path.join(root, "beta"), rootPath: root },
    ]);
  });

  it("excludes hidden directories", () => {
    const root = makeDir("root2");
    makeDir("root2", "visible");
    makeDir("root2", ".hidden");

    const { folders } = discoverFolders([root]);

    expect(folders).toEqual([
      { name: "visible", fullPath: path.join(root, "visible"), rootPath: root },
    ]);
  });

  it("excludes files, only returns directories", () => {
    const root = makeDir("root3");
    makeDir("root3", "subdir");
    fs.writeFileSync(path.join(root, "file.txt"), "hello");

    const { folders } = discoverFolders([root]);

    expect(folders).toEqual([
      { name: "subdir", fullPath: path.join(root, "subdir"), rootPath: root },
    ]);
  });

  it("merges and sorts subdirectories from multiple roots alphabetically", () => {
    const root1 = makeDir("rootA");
    const root2 = makeDir("rootB");
    makeDir("rootA", "zebra");
    makeDir("rootB", "apple");

    const { folders } = discoverFolders([root1, root2]);

    expect(folders).toEqual([
      { name: "apple", fullPath: path.join(root2, "apple"), rootPath: root2 },
      { name: "zebra", fullPath: path.join(root1, "zebra"), rootPath: root1 },
    ]);
  });

  it("handles duplicate folder names across roots", () => {
    const root1 = makeDir("rootX");
    const root2 = makeDir("rootY");
    makeDir("rootX", "ghostty");
    makeDir("rootY", "ghostty");

    const { folders } = discoverFolders([root1, root2]);

    expect(folders).toHaveLength(2);
    expect(folders[0].name).toBe("ghostty");
    expect(folders[1].name).toBe("ghostty");
    expect(folders[0].rootPath).not.toBe(folders[1].rootPath);
  });

  it("skips roots that do not exist and reports them", () => {
    const root = makeDir("rootReal");
    makeDir("rootReal", "child");
    const fake = path.join(tmpDir, "nonexistent");

    const { folders, skippedRoots } = discoverFolders([fake, root]);

    expect(folders).toEqual([
      { name: "child", fullPath: path.join(root, "child"), rootPath: root },
    ]);
    expect(skippedRoots).toEqual([fake]);
  });

  it("skips empty roots without reporting them as errors", () => {
    const root = makeDir("emptyRoot");

    const { folders, skippedRoots } = discoverFolders([root]);

    expect(folders).toEqual([]);
    expect(skippedRoots).toEqual([]);
  });

  it("filters out blank/empty root paths", () => {
    const root = makeDir("validRoot");
    makeDir("validRoot", "proj");

    const { folders } = discoverFolders(["", root, "  "]);

    expect(folders).toEqual([
      { name: "proj", fullPath: path.join(root, "proj"), rootPath: root },
    ]);
  });
});
