// Loads the whole BFF, as the Vercel function does, without listening: fails
// on a wrong import path, a missing export or a syntax error.
try {
  const { default: app } = await import("../server/src/app.js");
  if (typeof app !== "function") {
    throw new Error("server/src/app.js does not export the Express app");
  }
  console.log("BFF loaded.");
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
