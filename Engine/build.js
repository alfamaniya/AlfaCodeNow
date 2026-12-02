const esbuild = require("esbuild");

try {
  esbuild.buildSync({
    entryPoints: ["src/main.js"],
    bundle: true,
    format: "iife",
    globalName: "AlfaCodeNowEditor",
    outfile: "dist/codemirror.js",
    minify: true,
    sourcemap: false
  });

  esbuild.buildSync({
    entryPoints: ["src/main.js"],
    bundle: true,
    format: "cjs",
    outfile: "dist/codemirror.cjs",
    minify: true,
    sourcemap: false
  });

  console.log("AlfaCodeNow Engine built successfully.");
} catch (error) {
  console.error("Build failed:", error);
  process.exit(1);
}
