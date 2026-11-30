// After a deploy: waits for the new commit to answer at APP_URL, through the
// BFF, and checks that the app itself is served.
const { APP_URL, COMMIT_SHA } = process.env;
const ATTEMPTS = Number(process.env.SMOKE_ATTEMPTS ?? 24);
const DELAY_MS = Number(process.env.SMOKE_DELAY_MS ?? 5000);

async function read(path) {
  const response = await fetch(`${APP_URL}${path}`, {
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`${path} answered ${response.status}`);
  }
  return response;
}

async function check() {
  const { data } = await (await read("/api/version")).json();
  if (data.commit !== COMMIT_SHA) {
    throw new Error(`answering commit ${data.commit ?? "unknown"}`);
  }

  const page = await (await read("/")).text();
  const script = page.match(/src="(.assets.[^"]+[.]js)"/)?.[1];
  if (!script) {
    throw new Error("the page has no application script");
  }
  await read(script);
  return `version ${data.version}`;
}

for (let attempt = 1; ; attempt += 1) {
  try {
    console.log(`New version is answering: ${await check()}.`);
    break;
  } catch (error) {
    console.log(`Attempt ${attempt}: ${error.message}`);
    if (attempt >= ATTEMPTS) {
      console.error("The new version is not answering as expected.");
      process.exitCode = 1;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  }
}
