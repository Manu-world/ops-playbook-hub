export type DiffOp = "same" | "added" | "removed";

export interface DiffLine {
  op: DiffOp;
  text: string;
}

/**
 * Classic Longest Common Subsequence line diff. Returns a flat list of lines
 * tagged as same/added/removed so the UI can highlight what changed between
 * two versions of a runbook.
 */
export function diffLines(oldText: string, newText: string): DiffLine[] {
  const a = oldText.split("\n");
  const b = newText.split("\n");
  const n = a.length;
  const m = b.length;

  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      result.push({ op: "same", text: a[i] });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      result.push({ op: "removed", text: a[i] });
      i++;
    } else {
      result.push({ op: "added", text: b[j] });
      j++;
    }
  }
  while (i < n) result.push({ op: "removed", text: a[i++] });
  while (j < m) result.push({ op: "added", text: b[j++] });

  return result;
}
