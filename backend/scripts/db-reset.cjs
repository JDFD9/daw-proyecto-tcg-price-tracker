const { spawnSync } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

require("dotenv").config({
    path: path.join(root, ".env"),
    quiet: true
});

if (
    process.env.NODE_ENV === "production" ||
    process.env.SEED_DEMO !== "true"
) {
    throw new Error("Reset permitido únicamente en desarrollo.");
}

const url = new URL(process.env.DATABASE_URL);

if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    throw new Error("Solo se permite una base de datos local.");
}

url.pathname = "/tcg_price_tracker_reset_test";
url.searchParams.set("schema", "public");

const env = {
    ...process.env,
    DATABASE_URL: url.toString()
};

const prisma = path.join(
    root, "node_modules", "prisma", "build", "index.js"
);

function run(...args) {
    const result = spawnSync(
        process.execPath,
        [prisma, ...args],
        {
            cwd: root,
            env,
            stdio: "inherit"
        }
    );

    if (result.error || result.status !== 0) {
        process.exit(1);
    }
}

console.log("Base de pruebas: tcg_price_tracker_reset_test");
console.log("La base habitual del proyecto no se modificará.");

run("migrate", "reset");
run("generate");
run("db", "seed");

console.log("Base de pruebas reconstruida correctamente.");