// コマンドラインの引数。`--name value` と `--name=value` の両方を受ける。
export function argValue(name) {
  const argv = process.argv;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === name) return argv[i + 1];
    if (a.startsWith(`${name}=`)) return a.slice(name.length + 1);
  }
  return undefined;
}

/** `--only=a,b`(または `--only a,b`)で対象の id を絞る。指定がなければ null(全項目) */
export function onlyIds() {
  const v = argValue("--only");
  if (!v) return null;
  const ids = v.split(",").map((s) => s.trim()).filter(Boolean);
  return ids.length ? new Set(ids) : null;
}
