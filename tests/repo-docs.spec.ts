import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { parse } from "yaml";

/** Testes dos arquivos do repositório (README e DEVELOPMENT): leem o disco, sem navegador. */
const ROOT = process.cwd();
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");

const readme = read("README.md");
const dev = read("DEVELOPMENT.md");
const pkg = JSON.parse(read("package.json"));
const dockerfile = read("Dockerfile");
const compose = parse(read("docker-compose.yml"));
const workflowText = read(".github/workflows/deploy.yml");
const workflow = parse(workflowText);
const config = read("docusaurus.config.ts");

/** O texto de uma seção `##`, do título até o próximo `##`. */
function section(md: string, title: RegExp): string {
  const parts = md.split(/^(?=## )/m);
  const found = parts.find((p) => title.test(p.split("\n", 1)[0]));
  expect(found, `seção ${title}`).toBeDefined();
  return found!;
}

/** Linhas de comando dos blocos ```bash. */
function commands(md: string): string[] {
  const out: string[] = [];
  for (const m of md.matchAll(/```(?:bash|sh)\n([\s\S]*?)```/g)) {
    out.push(...m[1].split("\n").map((l) => l.trim()).filter(Boolean));
  }
  return out;
}

const version = (range: string) => range.replace(/^[^\d]*/, "");

test("DEV-07 DEVELOPMENT.md cobre pré-requisitos, Docker, npm, build, testes, deploy, fork e contribuição", () => {
  const headings = dev.match(/^## .+$/gm) ?? [];
  for (const title of [
    /Pré-requisitos/i,
    /Docker/i,
    /npm/i,
    /Build/i,
    /Testes/i,
    /Deploy/i,
    /Fork/i,
    /Contribu/i,
  ]) {
    expect(headings.some((h) => title.test(h)), `seção ${title}`).toBe(true);
    expect(section(dev, title).split("\n").filter(Boolean).length, `${title} tem texto`).toBeGreaterThan(1);
  }
});

test("DEV-08 todo comando de DEVELOPMENT.md bate com um script, um serviço do compose ou um passo do workflow", () => {
  const scripts = Object.keys(pkg.scripts);
  const services = Object.keys(compose.services);
  const steps: string[] = Object.values<any>(workflow.jobs).flatMap((j) =>
    (j.steps ?? []).map((s: any) => s.run).filter(Boolean),
  );
  const list = commands(dev);
  expect(list.length).toBeGreaterThan(0);
  for (const cmd of list) {
    let ok = false;
    let m: RegExpMatchArray | null;
    if ((m = cmd.match(/^npm run (\S+)$/))) ok = scripts.includes(m[1]);
    else if ((m = cmd.match(/^npm (start|test)$/))) ok = scripts.includes(m[1]);
    else if (/^npm (install|ci)\b/.test(cmd)) ok = steps.includes(cmd) || dockerfile.includes(`RUN ${cmd}`) || cmd === "npm install";
    else if (cmd.startsWith("npx ")) ok = steps.includes(cmd);
    else if ((m = cmd.match(/^docker compose (?:up|build|exec|run)\b(.*)$/)))
      ok = services.some((s) => new RegExp(`(^|\\s)${s}(\\s|$)`).test(m![1]));
    // Acesso ao repositório: não é script, serviço nem passo, e é o primeiro passo de qualquer guia.
    else if (/^git clone git@github\.com:GabriOliv\/garden\.git$/.test(cmd) || cmd === "cd garden") ok = true;
    expect(ok, `comando sem origem: ${cmd}`).toBe(true);
  }
  // Os scripts citados com `npm run` existem de fato, e a lista não ficou vazia de npm.
  expect(list.some((c) => c.startsWith("npm run "))).toBe(true);
});

test("DEV-09 toda versão do README e do DEVELOPMENT.md bate com package.json, Dockerfile ou deploy.yml", () => {
  const sources = [JSON.stringify(pkg), dockerfile, workflowText].join("\n");
  const nodeMajors = [dockerfile.match(/FROM node:(\d+)/)![1], workflowText.match(/node-version: (\d+)\.x/)![1]];
  const reactMajor = version(pkg.dependencies.react).split(".")[0];
  for (const [name, text] of [["README.md", readme], ["DEVELOPMENT.md", dev]] as const) {
    for (const v of text.match(/\b\d+\.\d+(?:\.\d+)?\b/g) ?? []) {
      expect(sources.includes(v), `${name}: versão ${v} sem origem`).toBe(true);
    }
    for (const m of text.matchAll(/Node(?:\.js)? (\d+)/g)) expect(nodeMajors, `${name}: ${m[0]}`).toContain(m[1]);
    for (const m of text.matchAll(/React (\d+)/g)) expect(m[1], `${name}: ${m[0]}`).toBe(reactMajor);
  }
});

test("DEV-10 o deploy de DEVELOPMENT.md descreve o gatilho e os passos de deploy.yml", () => {
  const text = section(dev, /Deploy/i);
  // Gatilho.
  for (const branch of workflow.on.push.branches) expect(text, `branch ${branch}`).toContain(`\`${branch}\``);
  expect(Object.keys(workflow.on)).toContain("workflow_dispatch");
  expect(text).toContain("workflow_dispatch");
  for (const [id, job] of Object.entries<any>(workflow.jobs)) {
    expect(text, `job ${id}`).toContain(`\`${id}\``);
    for (const step of job.steps) {
      if (step.run) expect(text, `passo ${step.run}`).toContain(step.run);
      if (step.with?.["node-version"]) expect(text, "versão do Node").toContain(step.with["node-version"]);
      if (step.uses?.startsWith("actions/deploy-pages")) expect(text).toContain("actions/deploy-pages");
    }
    for (const need of job.needs ?? []) expect(text, `${id} espera ${need}`).toContain(`\`${need}\``);
    if (job.environment?.name) expect(text, "ambiente").toContain(job.environment.name);
    for (const perm of Object.keys(job.permissions ?? {})) expect(text, `permissão ${perm}`).toContain(perm);
  }
  // O README antigo mandava configurar a branch gh-pages; o workflow publica por artefato.
  expect(text).not.toMatch(/(configur|adicion)\w* .*gh-pages/i);
});

test("DEV-11 o fork de DEVELOPMENT.md lista os campos de docusaurus.config.ts que um fork muda", () => {
  const text = section(dev, /Fork/i);
  for (const field of ["url", "baseUrl", "organizationName", "projectName"]) {
    expect(text, `campo ${field}`).toMatch(new RegExp(`\`${field}\``));
    expect(config, `${field} existe na config`).toMatch(new RegExp(`^\\s+${field}:`, "m"));
  }
  expect(text).toMatch(/link do GitHub na navbar/);
  expect(config).toMatch(/href: "https:\/\/github\.com\/GabriOliv\/garden"/);
  expect(existsSync(join(ROOT, "docs/overview/getting_started.mdx"))).toBe(false);
});
