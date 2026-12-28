export async function special({ click, check, set, pcm, shot }) {
  for (let i of [1, 2, 4]) await click("channels button:nth-child(" + i + ")");
  await set(0);
  const dry = await pcm(),
    a = await shot();
  await set(8);
  const wet = await pcm();
  const edge = 44 + 24000 * 4;
  check(
    "S1 左右回声的起始采样",
    dry.subarray(44, edge).equals(wet.subarray(44, edge)) &&
      !dry.subarray(edge).equals(wet.subarray(edge)),
  );
  check("S2 光环跟随延迟", a !== (await shot()));
}
